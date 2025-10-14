const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/payment.controller');
const { authenticate } = require('../middleware/auth.middleware');

/**
 * @route   POST /api/payments/pix
 * @desc    Gerar pagamento via Pix
 * @access  Private
 */
router.post('/pix', authenticate, paymentController.generatePixPayment);

/**
 * @route   POST /api/payments/crypto
 * @desc    Gerar pagamento via Criptomoeda
 * @access  Private
 */
router.post('/crypto', authenticate, paymentController.generateCryptoPayment);

/**
 * @route   POST /api/payments/mercadopago
 * @desc    Criar pagamento via Mercado Pago
 * @access  Private
 */
router.post('/mercadopago', authenticate, paymentController.createMercadoPagoPayment);

/**
 * @route   POST /api/payments/ghosts-pay
 * @desc    Criar pagamento via Ghosts Pay
 * @access  Private
 */
router.post('/ghosts-pay', authenticate, paymentController.createGhostsPayPayment);

/**
 * @route   POST /api/payments/mongo-pay
 * @desc    Criar pagamento via Mongo Pay
 * @access  Private
 */
router.post('/mongo-pay', authenticate, paymentController.createMongoPayPayment);

/**
 * @route   POST /api/payments/webhook/mercadopago
 * @desc    Webhook do Mercado Pago
 * @access  Public
 */
router.post('/webhook/mercadopago', paymentController.mercadoPagoWebhook);

/**
 * @route   GET /api/payments/methods
 * @desc    Listar métodos de pagamento disponíveis
 * @access  Public
 */
router.get('/methods', paymentController.getPaymentMethods);

module.exports = router;

