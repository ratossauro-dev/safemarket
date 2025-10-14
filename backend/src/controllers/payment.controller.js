const prisma = require('../config/prisma');
const { isSandboxMode } = require('../utils/helpers');

/**
 * Gerar pagamento via Pix
 */
const generatePixPayment = async (req, res) => {
  try {
    const { transactionId } = req.body;
    
    if (!transactionId) {
      return res.status(400).json({
        success: false,
        error: 'TransactionId é obrigatório'
      });
    }
    
    const transaction = await prisma.transaction.findUnique({
      where: { id: transactionId }
    });
    
    if (!transaction) {
      return res.status(404).json({
        success: false,
        error: 'Transação não encontrada'
      });
    }
    
    // Em modo sandbox, simular pagamento
    if (isSandboxMode()) {
      await prisma.transaction.update({
        where: { id: transactionId },
        data: {
          status: 'PAID',
          paymentDetails: JSON.stringify({
            method: 'PIX',
            sandbox: true,
            paidAt: new Date()
          })
        }
      });
      
      return res.json({
        success: true,
        message: 'Pagamento simulado (modo sandbox)',
        data: {
          pixKey: process.env.PIX_KEY || 'sandbox@safemarket.com',
          pixKeyType: process.env.PIX_KEY_TYPE || 'email',
          amount: transaction.amount,
          qrCode: 'SANDBOX_QR_CODE',
          sandbox: true
        }
      });
    }
    
    // Implementação real do Pix
    // Aqui você integraria com uma API de pagamento Pix real
    const pixData = {
      pixKey: process.env.PIX_KEY,
      pixKeyType: process.env.PIX_KEY_TYPE || 'email',
      amount: transaction.amount,
      transactionId: transaction.id,
      // Em produção, gerar QR Code real
      qrCode: `PIX_QR_CODE_${transaction.id}`
    };
    
    // Salvar detalhes do pagamento
    await prisma.transaction.update({
      where: { id: transactionId },
      data: {
        paymentDetails: JSON.stringify(pixData)
      }
    });
    
    res.json({
      success: true,
      data: pixData
    });
  } catch (error) {
    console.error('Generate Pix payment error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao gerar pagamento Pix'
    });
  }
};

/**
 * Gerar pagamento via Criptomoeda
 */
const generateCryptoPayment = async (req, res) => {
  try {
    const { transactionId, cryptoType } = req.body;
    
    if (!transactionId || !cryptoType) {
      return res.status(400).json({
        success: false,
        error: 'TransactionId e cryptoType são obrigatórios'
      });
    }
    
    const transaction = await prisma.transaction.findUnique({
      where: { id: transactionId }
    });
    
    if (!transaction) {
      return res.status(404).json({
        success: false,
        error: 'Transação não encontrada'
      });
    }
    
    // Endereços de carteiras
    const wallets = {
      BTC: process.env.CRYPTO_BTC_ADDRESS || 'SANDBOX_BTC_ADDRESS',
      ETH: process.env.CRYPTO_ETH_ADDRESS || 'SANDBOX_ETH_ADDRESS',
      USDT: process.env.CRYPTO_USDT_ADDRESS || 'SANDBOX_USDT_ADDRESS'
    };
    
    if (!wallets[cryptoType]) {
      return res.status(400).json({
        success: false,
        error: 'Tipo de criptomoeda inválido'
      });
    }
    
    // Em modo sandbox, simular pagamento
    if (isSandboxMode()) {
      await prisma.transaction.update({
        where: { id: transactionId },
        data: {
          status: 'PAID',
          paymentDetails: JSON.stringify({
            method: `CRYPTO_${cryptoType}`,
            sandbox: true,
            paidAt: new Date()
          })
        }
      });
    }
    
    const cryptoData = {
      cryptoType,
      walletAddress: wallets[cryptoType],
      amount: transaction.amount,
      transactionId: transaction.id,
      sandbox: isSandboxMode()
    };
    
    // Salvar detalhes do pagamento
    await prisma.transaction.update({
      where: { id: transactionId },
      data: {
        paymentDetails: JSON.stringify(cryptoData)
      }
    });
    
    res.json({
      success: true,
      data: cryptoData
    });
  } catch (error) {
    console.error('Generate crypto payment error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao gerar pagamento cripto'
    });
  }
};

/**
 * Criar pagamento via Mercado Pago
 */
const createMercadoPagoPayment = async (req, res) => {
  try {
    const { transactionId } = req.body;
    
    if (!transactionId) {
      return res.status(400).json({
        success: false,
        error: 'TransactionId é obrigatório'
      });
    }
    
    const transaction = await prisma.transaction.findUnique({
      where: { id: transactionId },
      include: {
        product: true,
        buyer: true
      }
    });
    
    if (!transaction) {
      return res.status(404).json({
        success: false,
        error: 'Transação não encontrada'
      });
    }
    
    // Em modo sandbox, simular
    if (isSandboxMode()) {
      await prisma.transaction.update({
        where: { id: transactionId },
        data: {
          status: 'PAID',
          paymentDetails: JSON.stringify({
            method: 'MERCADO_PAGO',
            sandbox: true,
            paidAt: new Date()
          })
        }
      });
      
      return res.json({
        success: true,
        message: 'Pagamento simulado (modo sandbox)',
        data: {
          paymentUrl: `${process.env.FRONTEND_URL}/payment/success`,
          sandbox: true
        }
      });
    }
    
    // Implementação real do Mercado Pago
    // Aqui você integraria com a API do Mercado Pago
    const paymentData = {
      transactionId: transaction.id,
      amount: transaction.amount,
      description: transaction.product.title,
      paymentUrl: `${process.env.FRONTEND_URL}/payment/mercadopago/${transaction.id}`
    };
    
    res.json({
      success: true,
      data: paymentData
    });
  } catch (error) {
    console.error('Create Mercado Pago payment error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao criar pagamento Mercado Pago'
    });
  }
};

/**
 * Criar pagamento via Ghosts Pay
 */
const createGhostsPayPayment = async (req, res) => {
  try {
    const { transactionId } = req.body;
    
    if (!transactionId) {
      return res.status(400).json({
        success: false,
        error: 'TransactionId é obrigatório'
      });
    }
    
    const transaction = await prisma.transaction.findUnique({
      where: { id: transactionId }
    });
    
    if (!transaction) {
      return res.status(404).json({
        success: false,
        error: 'Transação não encontrada'
      });
    }
    
    // Em modo sandbox, simular
    if (isSandboxMode()) {
      await prisma.transaction.update({
        where: { id: transactionId },
        data: {
          status: 'PAID',
          paymentDetails: JSON.stringify({
            method: 'GHOSTS_PAY',
            sandbox: true,
            paidAt: new Date()
          })
        }
      });
      
      return res.json({
        success: true,
        message: 'Pagamento simulado (modo sandbox)',
        data: {
          paymentUrl: `${process.env.FRONTEND_URL}/payment/success`,
          sandbox: true
        }
      });
    }
    
    // Implementação real do Ghosts Pay
    const paymentData = {
      transactionId: transaction.id,
      amount: transaction.amount,
      apiUrl: process.env.GHOSTS_PAY_API_URL,
      paymentUrl: `${process.env.FRONTEND_URL}/payment/ghosts-pay/${transaction.id}`
    };
    
    res.json({
      success: true,
      data: paymentData
    });
  } catch (error) {
    console.error('Create Ghosts Pay payment error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao criar pagamento Ghosts Pay'
    });
  }
};

/**
 * Criar pagamento via Mongo Pay
 */
const createMongoPayPayment = async (req, res) => {
  try {
    const { transactionId } = req.body;
    
    if (!transactionId) {
      return res.status(400).json({
        success: false,
        error: 'TransactionId é obrigatório'
      });
    }
    
    const transaction = await prisma.transaction.findUnique({
      where: { id: transactionId }
    });
    
    if (!transaction) {
      return res.status(404).json({
        success: false,
        error: 'Transação não encontrada'
      });
    }
    
    // Em modo sandbox, simular
    if (isSandboxMode()) {
      await prisma.transaction.update({
        where: { id: transactionId },
        data: {
          status: 'PAID',
          paymentDetails: JSON.stringify({
            method: 'MONGO_PAY',
            sandbox: true,
            paidAt: new Date()
          })
        }
      });
      
      return res.json({
        success: true,
        message: 'Pagamento simulado (modo sandbox)',
        data: {
          paymentUrl: `${process.env.FRONTEND_URL}/payment/success`,
          sandbox: true
        }
      });
    }
    
    // Implementação real do Mongo Pay
    const paymentData = {
      transactionId: transaction.id,
      amount: transaction.amount,
      apiUrl: process.env.MONGO_PAY_API_URL,
      paymentUrl: `${process.env.FRONTEND_URL}/payment/mongo-pay/${transaction.id}`
    };
    
    res.json({
      success: true,
      data: paymentData
    });
  } catch (error) {
    console.error('Create Mongo Pay payment error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao criar pagamento Mongo Pay'
    });
  }
};

/**
 * Webhook do Mercado Pago
 */
const mercadoPagoWebhook = async (req, res) => {
  try {
    // Implementar lógica de webhook do Mercado Pago
    const { type, data } = req.body;
    
    console.log('Mercado Pago webhook:', { type, data });
    
    // Processar notificação de pagamento
    if (type === 'payment') {
      // Atualizar status da transação
      // Implementar lógica específica do Mercado Pago
    }
    
    res.status(200).json({ success: true });
  } catch (error) {
    console.error('Mercado Pago webhook error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao processar webhook'
    });
  }
};

/**
 * Listar métodos de pagamento disponíveis
 */
const getPaymentMethods = async (req, res) => {
  try {
    const methods = [
      {
        id: 'PIX',
        name: 'Pix',
        enabled: !!process.env.PIX_KEY,
        icon: '🇧🇷'
      },
      {
        id: 'CRYPTO_BTC',
        name: 'Bitcoin',
        enabled: !!process.env.CRYPTO_BTC_ADDRESS,
        icon: '₿'
      },
      {
        id: 'CRYPTO_ETH',
        name: 'Ethereum',
        enabled: !!process.env.CRYPTO_ETH_ADDRESS,
        icon: 'Ξ'
      },
      {
        id: 'CRYPTO_USDT',
        name: 'USDT',
        enabled: !!process.env.CRYPTO_USDT_ADDRESS,
        icon: '₮'
      },
      {
        id: 'MERCADO_PAGO',
        name: 'Mercado Pago',
        enabled: !!process.env.MERCADO_PAGO_ACCESS_TOKEN,
        icon: '💳'
      },
      {
        id: 'GHOSTS_PAY',
        name: 'Ghosts Pay',
        enabled: !!process.env.GHOSTS_PAY_API_KEY,
        icon: '👻'
      },
      {
        id: 'MONGO_PAY',
        name: 'Mongo Pay',
        enabled: !!process.env.MONGO_PAY_API_KEY,
        icon: '🍃'
      }
    ];
    
    // Em modo sandbox, habilitar todos
    if (isSandboxMode()) {
      methods.forEach(method => {
        method.enabled = true;
        method.sandbox = true;
      });
    }
    
    res.json({
      success: true,
      data: {
        methods: methods.filter(m => m.enabled),
        sandboxMode: isSandboxMode()
      }
    });
  } catch (error) {
    console.error('Get payment methods error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao buscar métodos de pagamento'
    });
  }
};

module.exports = {
  generatePixPayment,
  generateCryptoPayment,
  createMercadoPagoPayment,
  createGhostsPayPayment,
  createMongoPayPayment,
  mercadoPagoWebhook,
  getPaymentMethods
};

