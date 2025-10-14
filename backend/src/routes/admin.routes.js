const express = require('express');
const router = express.Router();
const adminController = require('../controllers/admin.controller');
const { authenticate, requireAdmin } = require('../middleware/auth.middleware');

// Aplicar middlewares em todas as rotas
router.use(authenticate);
router.use(requireAdmin);

/**
 * @route   GET /api/admin/dashboard
 * @desc    Obter dados do dashboard
 * @access  Private/Admin
 */
router.get('/dashboard', adminController.getDashboardStats);

/**
 * @route   GET /api/admin/kyc/pending
 * @desc    Listar KYCs pendentes
 * @access  Private/Admin
 */
router.get('/kyc/pending', adminController.getPendingKYC);

/**
 * @route   PUT /api/admin/kyc/:userId/approve
 * @desc    Aprovar KYC
 * @access  Private/Admin
 */
router.put('/kyc/:userId/approve', adminController.approveKYC);

/**
 * @route   PUT /api/admin/kyc/:userId/reject
 * @desc    Rejeitar KYC
 * @access  Private/Admin
 */
router.put('/kyc/:userId/reject', adminController.rejectKYC);

/**
 * @route   GET /api/admin/settings
 * @desc    Obter configurações da plataforma
 * @access  Private/Admin
 */
router.get('/settings', adminController.getSettings);

/**
 * @route   PUT /api/admin/settings
 * @desc    Atualizar configurações da plataforma
 * @access  Private/Admin
 */
router.put('/settings', adminController.updateSettings);

/**
 * @route   GET /api/admin/security-logs
 * @desc    Obter logs de segurança
 * @access  Private/Admin
 */
router.get('/security-logs', adminController.getSecurityLogs);

/**
 * @route   GET /api/admin/reports/sales
 * @desc    Relatório de vendas
 * @access  Private/Admin
 */
router.get('/reports/sales', adminController.getSalesReport);

/**
 * @route   GET /api/admin/reports/users
 * @desc    Relatório de usuários
 * @access  Private/Admin
 */
router.get('/reports/users', adminController.getUsersReport);

/**
 * @route   PUT /api/admin/products/:id/suspend
 * @desc    Suspender produto
 * @access  Private/Admin
 */
router.put('/products/:id/suspend', adminController.suspendProduct);

/**
 * @route   PUT /api/admin/disputes/:id/resolve
 * @desc    Resolver disputa
 * @access  Private/Admin
 */
router.put('/disputes/:id/resolve', adminController.resolveDispute);

module.exports = router;

