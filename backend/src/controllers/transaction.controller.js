const prisma = require('../config/prisma');
const { calculatePlatformFee, isSandboxMode } = require('../utils/helpers');
const { sendNewSaleEmail, sendNewPurchaseEmail } = require('../services/email.service');

/**
 * Listar transações do usuário
 */
const getUserTransactions = async (req, res) => {
  try {
    const { page = 1, limit = 20, type, status } = req.query;
    
    const where = {
      OR: [
        { buyerId: req.user.id },
        { sellerId: req.user.id }
      ]
    };
    
    if (status) where.status = status;
    
    const [transactions, total] = await Promise.all([
      prisma.transaction.findMany({
        where,
        skip: (page - 1) * limit,
        take: parseInt(limit),
        orderBy: { createdAt: 'desc' },
        include: {
          buyer: {
            select: {
              id: true,
              name: true,
              email: true
            }
          },
          seller: {
            select: {
              id: true,
              name: true,
              email: true
            }
          },
          product: {
            select: {
              id: true,
              title: true,
              slug: true,
              images: true
            }
          }
        }
      }),
      prisma.transaction.count({ where })
    ]);
    
    res.json({
      success: true,
      data: {
        transactions,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get user transactions error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao buscar transações'
    });
  }
};

/**
 * Obter detalhes de uma transação
 */
const getTransactionById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const transaction = await prisma.transaction.findUnique({
      where: { id },
      include: {
        buyer: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        seller: {
          select: {
            id: true,
            name: true,
            email: true,
            level: true
          }
        },
        product: {
          select: {
            id: true,
            title: true,
            slug: true,
            images: true,
            isDigital: true,
            digitalFile: true
          }
        }
      }
    });
    
    if (!transaction) {
      return res.status(404).json({
        success: false,
        error: 'Transação não encontrada'
      });
    }
    
    // Verificar se o usuário tem permissão para ver esta transação
    if (
      transaction.buyerId !== req.user.id &&
      transaction.sellerId !== req.user.id &&
      req.user.role !== 'ADMIN'
    ) {
      return res.status(403).json({
        success: false,
        error: 'Você não tem permissão para ver esta transação'
      });
    }
    
    res.json({
      success: true,
      data: transaction
    });
  } catch (error) {
    console.error('Get transaction by id error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao buscar transação'
    });
  }
};

/**
 * Criar nova transação (compra)
 */
const createTransaction = async (req, res) => {
  try {
    const { productId, paymentMethod } = req.body;
    
    if (!productId || !paymentMethod) {
      return res.status(400).json({
        success: false,
        error: 'ProductId e paymentMethod são obrigatórios'
      });
    }
    
    // Buscar produto
    const product = await prisma.product.findUnique({
      where: { id: productId },
      include: {
        seller: true
      }
    });
    
    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Produto não encontrado'
      });
    }
    
    if (product.status !== 'ACTIVE') {
      return res.status(400).json({
        success: false,
        error: 'Produto não está disponível'
      });
    }
    
    if (product.stock < 1) {
      return res.status(400).json({
        success: false,
        error: 'Produto sem estoque'
      });
    }
    
    if (product.sellerId === req.user.id) {
      return res.status(400).json({
        success: false,
        error: 'Você não pode comprar seu próprio produto'
      });
    }
    
    // Calcular taxas
    const platformFeePercentage = parseFloat(process.env.PLATFORM_FEE_PERCENTAGE) || 5;
    const { platformFee, sellerAmount } = calculatePlatformFee(product.price, platformFeePercentage);
    
    // Criar transação
    const transaction = await prisma.transaction.create({
      data: {
        amount: product.price,
        platformFee,
        sellerAmount,
        paymentMethod,
        status: isSandboxMode() ? 'PAID' : 'PENDING',
        isEscrow: process.env.ESCROW_MODE !== 'false',
        buyerId: req.user.id,
        sellerId: product.sellerId,
        productId: product.id
      },
      include: {
        buyer: true,
        seller: true,
        product: true
      }
    });
    
    // Atualizar estoque
    await prisma.product.update({
      where: { id: product.id },
      data: {
        stock: { decrement: 1 },
        sales: { increment: 1 }
      }
    });
    
    // Enviar emails
    await sendNewPurchaseEmail(transaction.buyer, transaction, product);
    await sendNewSaleEmail(transaction.seller, transaction, product);
    
    // Criar notificações
    await prisma.notification.createMany({
      data: [
        {
          userId: transaction.buyerId,
          title: 'Compra realizada',
          message: `Você comprou ${product.title}`,
          type: 'purchase'
        },
        {
          userId: transaction.sellerId,
          title: 'Nova venda',
          message: `Você vendeu ${product.title}`,
          type: 'sale'
        }
      ]
    });
    
    res.status(201).json({
      success: true,
      data: transaction
    });
  } catch (error) {
    console.error('Create transaction error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao criar transação'
    });
  }
};

/**
 * Liberar pagamento do escrow
 */
const releaseEscrow = async (req, res) => {
  try {
    const { id } = req.params;
    
    const transaction = await prisma.transaction.findUnique({
      where: { id },
      include: {
        seller: true,
        buyer: true
      }
    });
    
    if (!transaction) {
      return res.status(404).json({
        success: false,
        error: 'Transação não encontrada'
      });
    }
    
    // Apenas o comprador ou admin pode liberar o escrow
    if (transaction.buyerId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({
        success: false,
        error: 'Você não tem permissão para liberar este pagamento'
      });
    }
    
    if (transaction.status !== 'PAID') {
      return res.status(400).json({
        success: false,
        error: 'Transação não está paga'
      });
    }
    
    // Liberar escrow
    const updatedTransaction = await prisma.transaction.update({
      where: { id },
      data: {
        status: 'RELEASED',
        escrowReleasedAt: new Date()
      }
    });
    
    // Atualizar estatísticas do vendedor
    await prisma.user.update({
      where: { id: transaction.sellerId },
      data: {
        totalSales: { increment: 1 }
      }
    });
    
    // Criar notificação
    await prisma.notification.create({
      data: {
        userId: transaction.sellerId,
        title: 'Pagamento liberado',
        message: 'O pagamento foi liberado do escrow',
        type: 'sale'
      }
    });
    
    res.json({
      success: true,
      message: 'Pagamento liberado com sucesso',
      data: updatedTransaction
    });
  } catch (error) {
    console.error('Release escrow error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao liberar pagamento'
    });
  }
};

/**
 * Abrir disputa
 */
const openDispute = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    
    if (!reason) {
      return res.status(400).json({
        success: false,
        error: 'Motivo da disputa é obrigatório'
      });
    }
    
    const transaction = await prisma.transaction.findUnique({
      where: { id }
    });
    
    if (!transaction) {
      return res.status(404).json({
        success: false,
        error: 'Transação não encontrada'
      });
    }
    
    // Apenas comprador ou vendedor podem abrir disputa
    if (
      transaction.buyerId !== req.user.id &&
      transaction.sellerId !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        error: 'Você não tem permissão para abrir disputa nesta transação'
      });
    }
    
    const updatedTransaction = await prisma.transaction.update({
      where: { id },
      data: {
        status: 'DISPUTE',
        disputeReason: reason
      }
    });
    
    // Criar notificações para ambas as partes e admin
    await prisma.notification.createMany({
      data: [
        {
          userId: transaction.buyerId,
          title: 'Disputa aberta',
          message: 'Uma disputa foi aberta para sua transação',
          type: 'dispute'
        },
        {
          userId: transaction.sellerId,
          title: 'Disputa aberta',
          message: 'Uma disputa foi aberta para sua transação',
          type: 'dispute'
        }
      ]
    });
    
    res.json({
      success: true,
      message: 'Disputa aberta com sucesso',
      data: updatedTransaction
    });
  } catch (error) {
    console.error('Open dispute error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao abrir disputa'
    });
  }
};

/**
 * Cancelar transação
 */
const cancelTransaction = async (req, res) => {
  try {
    const { id } = req.params;
    
    const transaction = await prisma.transaction.findUnique({
      where: { id },
      include: {
        product: true
      }
    });
    
    if (!transaction) {
      return res.status(404).json({
        success: false,
        error: 'Transação não encontrada'
      });
    }
    
    // Apenas comprador ou admin podem cancelar
    if (transaction.buyerId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({
        success: false,
        error: 'Você não tem permissão para cancelar esta transação'
      });
    }
    
    if (transaction.status === 'RELEASED') {
      return res.status(400).json({
        success: false,
        error: 'Transação já foi liberada e não pode ser cancelada'
      });
    }
    
    // Cancelar transação
    const updatedTransaction = await prisma.transaction.update({
      where: { id },
      data: { status: 'CANCELLED' }
    });
    
    // Devolver estoque
    await prisma.product.update({
      where: { id: transaction.productId },
      data: {
        stock: { increment: 1 },
        sales: { decrement: 1 }
      }
    });
    
    res.json({
      success: true,
      message: 'Transação cancelada com sucesso',
      data: updatedTransaction
    });
  } catch (error) {
    console.error('Cancel transaction error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao cancelar transação'
    });
  }
};

/**
 * Listar todas as transações (admin)
 */
const getAllTransactions = async (req, res) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    
    const where = {};
    if (status) where.status = status;
    
    const [transactions, total] = await Promise.all([
      prisma.transaction.findMany({
        where,
        skip: (page - 1) * limit,
        take: parseInt(limit),
        orderBy: { createdAt: 'desc' },
        include: {
          buyer: {
            select: {
              id: true,
              name: true,
              email: true
            }
          },
          seller: {
            select: {
              id: true,
              name: true,
              email: true
            }
          },
          product: {
            select: {
              id: true,
              title: true,
              slug: true
            }
          }
        }
      }),
      prisma.transaction.count({ where })
    ]);
    
    res.json({
      success: true,
      data: {
        transactions,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get all transactions error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao buscar transações'
    });
  }
};

module.exports = {
  getUserTransactions,
  getTransactionById,
  createTransaction,
  releaseEscrow,
  openDispute,
  cancelTransaction,
  getAllTransactions
};

