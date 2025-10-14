const prisma = require('../config/prisma');
const { sendKYCApprovedEmail, sendKYCRejectedEmail } = require('../services/email.service');
const { calculateUserLevel } = require('../utils/helpers');

/**
 * Obter dados do dashboard
 */
const getDashboardStats = async (req, res) => {
  try {
    // Estatísticas gerais
    const [
      totalUsers,
      totalProducts,
      totalTransactions,
      pendingKYC,
      activeDisputes,
      openTickets
    ] = await Promise.all([
      prisma.user.count(),
      prisma.product.count(),
      prisma.transaction.count(),
      prisma.user.count({ where: { kycStatus: 'PENDING' } }),
      prisma.transaction.count({ where: { status: 'DISPUTE' } }),
      prisma.ticket.count({ where: { status: { in: ['OPEN', 'IN_PROGRESS'] } } })
    ]);
    
    // Vendas totais
    const salesStats = await prisma.transaction.aggregate({
      where: { status: { in: ['PAID', 'RELEASED'] } },
      _sum: {
        amount: true,
        platformFee: true
      },
      _count: true
    });
    
    // Vendas por mês (últimos 6 meses)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    
    const salesByMonth = await prisma.$queryRaw`
      SELECT 
        DATE_TRUNC('month', "createdAt") as month,
        COUNT(*) as count,
        SUM(amount) as total
      FROM "Transaction"
      WHERE "createdAt" >= ${sixMonthsAgo}
      AND status IN ('PAID', 'RELEASED')
      GROUP BY month
      ORDER BY month DESC
    `;
    
    // Novos usuários por mês
    const newUsersByMonth = await prisma.$queryRaw`
      SELECT 
        DATE_TRUNC('month', "createdAt") as month,
        COUNT(*) as count
      FROM "User"
      WHERE "createdAt" >= ${sixMonthsAgo}
      GROUP BY month
      ORDER BY month DESC
    `;
    
    // Top vendedores
    const topSellers = await prisma.user.findMany({
      where: { role: 'SELLER' },
      orderBy: { totalSales: 'desc' },
      take: 10,
      select: {
        id: true,
        name: true,
        email: true,
        totalSales: true,
        rating: true,
        level: true
      }
    });
    
    // Produtos mais vendidos
    const topProducts = await prisma.product.findMany({
      orderBy: { sales: 'desc' },
      take: 10,
      select: {
        id: true,
        title: true,
        slug: true,
        price: true,
        sales: true,
        seller: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });
    
    res.json({
      success: true,
      data: {
        overview: {
          totalUsers,
          totalProducts,
          totalTransactions: salesStats._count || 0,
          totalRevenue: salesStats._sum.amount || 0,
          platformRevenue: salesStats._sum.platformFee || 0,
          pendingKYC,
          activeDisputes,
          openTickets
        },
        charts: {
          salesByMonth,
          newUsersByMonth
        },
        topSellers,
        topProducts
      }
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao buscar estatísticas do dashboard'
    });
  }
};

/**
 * Listar KYCs pendentes
 */
const getPendingKYC = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    
    const where = { kycStatus: 'PENDING' };
    
    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip: (page - 1) * limit,
        take: parseInt(limit),
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          email: true,
          name: true,
          kycDocument: true,
          kycSelfie: true,
          kycStatus: true,
          createdAt: true
        }
      }),
      prisma.user.count({ where })
    ]);
    
    res.json({
      success: true,
      data: {
        users,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get pending KYC error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao buscar KYCs pendentes'
    });
  }
};

/**
 * Aprovar KYC
 */
const approveKYC = async (req, res) => {
  try {
    const { userId } = req.params;
    
    const user = await prisma.user.findUnique({
      where: { id: userId }
    });
    
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'Usuário não encontrado'
      });
    }
    
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        kycStatus: 'APPROVED',
        isVerified: true,
        kycRejectionReason: null
      }
    });
    
    // Enviar email
    await sendKYCApprovedEmail(updatedUser);
    
    // Criar notificação
    await prisma.notification.create({
      data: {
        userId,
        title: 'KYC Aprovado',
        message: 'Sua verificação KYC foi aprovada! Agora você pode vender produtos.',
        type: 'kyc'
      }
    });
    
    // Log de segurança
    await prisma.securityLog.create({
      data: {
        userId,
        action: 'KYC_APPROVED',
        details: JSON.stringify({ approvedBy: req.user.id })
      }
    });
    
    res.json({
      success: true,
      message: 'KYC aprovado com sucesso',
      data: updatedUser
    });
  } catch (error) {
    console.error('Approve KYC error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao aprovar KYC'
    });
  }
};

/**
 * Rejeitar KYC
 */
const rejectKYC = async (req, res) => {
  try {
    const { userId } = req.params;
    const { reason } = req.body;
    
    if (!reason) {
      return res.status(400).json({
        success: false,
        error: 'Motivo da rejeição é obrigatório'
      });
    }
    
    const user = await prisma.user.findUnique({
      where: { id: userId }
    });
    
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'Usuário não encontrado'
      });
    }
    
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        kycStatus: 'REJECTED',
        kycRejectionReason: reason
      }
    });
    
    // Enviar email
    await sendKYCRejectedEmail(updatedUser, reason);
    
    // Criar notificação
    await prisma.notification.create({
      data: {
        userId,
        title: 'KYC Rejeitado',
        message: `Sua verificação KYC foi rejeitada. Motivo: ${reason}`,
        type: 'kyc'
      }
    });
    
    // Log de segurança
    await prisma.securityLog.create({
      data: {
        userId,
        action: 'KYC_REJECTED',
        details: JSON.stringify({ rejectedBy: req.user.id, reason })
      }
    });
    
    res.json({
      success: true,
      message: 'KYC rejeitado',
      data: updatedUser
    });
  } catch (error) {
    console.error('Reject KYC error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao rejeitar KYC'
    });
  }
};

/**
 * Obter configurações da plataforma
 */
const getSettings = async (req, res) => {
  try {
    const settings = await prisma.settings.findMany();
    
    // Converter array para objeto
    const settingsObj = {};
    settings.forEach(setting => {
      settingsObj[setting.key] = {
        value: setting.value,
        description: setting.description
      };
    });
    
    res.json({
      success: true,
      data: settingsObj
    });
  } catch (error) {
    console.error('Get settings error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao buscar configurações'
    });
  }
};

/**
 * Atualizar configurações da plataforma
 */
const updateSettings = async (req, res) => {
  try {
    const { key, value, description } = req.body;
    
    if (!key || !value) {
      return res.status(400).json({
        success: false,
        error: 'Key e value são obrigatórios'
      });
    }
    
    const setting = await prisma.settings.upsert({
      where: { key },
      update: { value, description },
      create: { key, value, description }
    });
    
    res.json({
      success: true,
      data: setting
    });
  } catch (error) {
    console.error('Update settings error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao atualizar configurações'
    });
  }
};

/**
 * Obter logs de segurança
 */
const getSecurityLogs = async (req, res) => {
  try {
    const { page = 1, limit = 50, userId, action } = req.query;
    
    const where = {};
    if (userId) where.userId = userId;
    if (action) where.action = action;
    
    const [logs, total] = await Promise.all([
      prisma.securityLog.findMany({
        where,
        skip: (page - 1) * limit,
        take: parseInt(limit),
        orderBy: { createdAt: 'desc' }
      }),
      prisma.securityLog.count({ where })
    ]);
    
    res.json({
      success: true,
      data: {
        logs,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get security logs error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao buscar logs de segurança'
    });
  }
};

/**
 * Relatório de vendas
 */
const getSalesReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    const where = {
      status: { in: ['PAID', 'RELEASED'] }
    };
    
    if (startDate) where.createdAt = { gte: new Date(startDate) };
    if (endDate) where.createdAt = { ...where.createdAt, lte: new Date(endDate) };
    
    const salesData = await prisma.transaction.aggregate({
      where,
      _sum: {
        amount: true,
        platformFee: true,
        sellerAmount: true
      },
      _count: true,
      _avg: {
        amount: true
      }
    });
    
    // Vendas por método de pagamento
    const salesByMethod = await prisma.transaction.groupBy({
      by: ['paymentMethod'],
      where,
      _count: true,
      _sum: {
        amount: true
      }
    });
    
    res.json({
      success: true,
      data: {
        summary: {
          totalSales: salesData._count || 0,
          totalRevenue: salesData._sum.amount || 0,
          platformRevenue: salesData._sum.platformFee || 0,
          sellersRevenue: salesData._sum.sellerAmount || 0,
          averageOrderValue: salesData._avg.amount || 0
        },
        byPaymentMethod: salesByMethod
      }
    });
  } catch (error) {
    console.error('Get sales report error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao gerar relatório de vendas'
    });
  }
};

/**
 * Relatório de usuários
 */
const getUsersReport = async (req, res) => {
  try {
    const totalUsers = await prisma.user.count();
    
    const usersByRole = await prisma.user.groupBy({
      by: ['role'],
      _count: true
    });
    
    const usersByLevel = await prisma.user.groupBy({
      by: ['level'],
      _count: true
    });
    
    const usersByKYC = await prisma.user.groupBy({
      by: ['kycStatus'],
      _count: true
    });
    
    res.json({
      success: true,
      data: {
        totalUsers,
        byRole: usersByRole,
        byLevel: usersByLevel,
        byKYCStatus: usersByKYC
      }
    });
  } catch (error) {
    console.error('Get users report error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao gerar relatório de usuários'
    });
  }
};

/**
 * Suspender produto
 */
const suspendProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    
    const product = await prisma.product.update({
      where: { id },
      data: { status: 'SUSPENDED' }
    });
    
    // Notificar vendedor
    await prisma.notification.create({
      data: {
        userId: product.sellerId,
        title: 'Produto suspenso',
        message: `Seu produto "${product.title}" foi suspenso. Motivo: ${reason || 'Não especificado'}`,
        type: 'product'
      }
    });
    
    res.json({
      success: true,
      message: 'Produto suspenso com sucesso',
      data: product
    });
  } catch (error) {
    console.error('Suspend product error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao suspender produto'
    });
  }
};

/**
 * Resolver disputa
 */
const resolveDispute = async (req, res) => {
  try {
    const { id } = req.params;
    const { resolution, refundBuyer } = req.body;
    
    if (!resolution) {
      return res.status(400).json({
        success: false,
        error: 'Resolução é obrigatória'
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
    
    // Atualizar transação
    const newStatus = refundBuyer === 'true' ? 'CANCELLED' : 'RELEASED';
    
    const updatedTransaction = await prisma.transaction.update({
      where: { id },
      data: {
        status: newStatus,
        disputeResolvedAt: new Date(),
        disputeReason: `${transaction.disputeReason}\n\nResolução: ${resolution}`
      }
    });
    
    // Notificar ambas as partes
    await prisma.notification.createMany({
      data: [
        {
          userId: transaction.buyerId,
          title: 'Disputa resolvida',
          message: `A disputa foi resolvida. ${resolution}`,
          type: 'dispute'
        },
        {
          userId: transaction.sellerId,
          title: 'Disputa resolvida',
          message: `A disputa foi resolvida. ${resolution}`,
          type: 'dispute'
        }
      ]
    });
    
    res.json({
      success: true,
      message: 'Disputa resolvida com sucesso',
      data: updatedTransaction
    });
  } catch (error) {
    console.error('Resolve dispute error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao resolver disputa'
    });
  }
};

module.exports = {
  getDashboardStats,
  getPendingKYC,
  approveKYC,
  rejectKYC,
  getSettings,
  updateSettings,
  getSecurityLogs,
  getSalesReport,
  getUsersReport,
  suspendProduct,
  resolveDispute
};

