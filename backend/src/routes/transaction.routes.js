const express = require('express');
const router = express.Router();
const transactionController = require('../controllers/transaction.controller');
const { authenticate, requireAdmin } = require('../middleware/auth.middleware');

/**
 * @route   GET /api/transactions
 * @desc    Listar transações do usuário
 * @access  Private
 */
router.get('/', authenticate, transactionController.getUserTransactions);

/**
 * @route   GET /api/transactions/:id
 * @desc    Obter detalhes de uma transação
 * @access  Private
 */
router.get('/:id', authenticate, transactionController.getTransactionById);

/**
 * @route   POST /api/transactions
 * @desc    Criar nova transação (compra)
 * @access  Private
 */
router.post('/', authenticate, transactionController.createTransaction);

/**
 * @route   PUT /api/transactions/:id/release
 * @desc    Liberar pagamento do escrow
 * @access  Private
 */
router.put('/:id/release', authenticate, transactionController.releaseEscrow);

/**
 * @route   PUT /api/transactions/:id/dispute
 * @desc    Abrir disputa
 * @access  Private
 */
router.put('/:id/dispute', authenticate, transactionController.openDispute);

/**
 * @route   PUT /api/transactions/:id/cancel
 * @desc    Cancelar transação
 * @access  Private
 */
router.put('/:id/cancel', authenticate, transactionController.cancelTransaction);

/**
 * @route   GET /api/transactions/admin/all
 * @desc    Listar todas as transações (admin)
 * @access  Private/Admin
 */
router.get('/admin/all', authenticate, requireAdmin, transactionController.getAllTransactions);

module.exports = router;

