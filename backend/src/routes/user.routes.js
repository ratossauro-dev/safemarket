const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const userController = require('../controllers/user.controller');
const { authenticate, requireAdmin } = require('../middleware/auth.middleware');
const { uploadFields } = require('../middleware/upload.middleware');

/**
 * @route   GET /api/users/profile/:id
 * @desc    Obter perfil público de usuário
 * @access  Public
 */
router.get('/profile/:id', userController.getUserProfile);

/**
 * @route   PUT /api/users/profile
 * @desc    Atualizar perfil do usuário
 * @access  Private
 */
router.put(
  '/profile',
  authenticate,
  [
    body('name').optional().trim(),
    body('email').optional().isEmail()
  ],
  userController.updateProfile
);

/**
 * @route   POST /api/users/kyc
 * @desc    Enviar documentos KYC
 * @access  Private
 */
router.post(
  '/kyc',
  authenticate,
  uploadFields([
    { name: 'document', maxCount: 1 },
    { name: 'selfie', maxCount: 1 }
  ]),
  userController.submitKYC
);

/**
 * @route   GET /api/users/kyc/status
 * @desc    Verificar status do KYC
 * @access  Private
 */
router.get('/kyc/status', authenticate, userController.getKYCStatus);

/**
 * @route   PUT /api/users/upgrade-to-seller
 * @desc    Solicitar upgrade para vendedor
 * @access  Private
 */
router.put('/upgrade-to-seller', authenticate, userController.upgradeToSeller);

/**
 * @route   GET /api/users/stats
 * @desc    Obter estatísticas do usuário
 * @access  Private
 */
router.get('/stats', authenticate, userController.getUserStats);

/**
 * @route   GET /api/users
 * @desc    Listar todos os usuários (admin)
 * @access  Private/Admin
 */
router.get('/', authenticate, requireAdmin, userController.getAllUsers);

/**
 * @route   PUT /api/users/:id/status
 * @desc    Ativar/desativar usuário (admin)
 * @access  Private/Admin
 */
router.put('/:id/status', authenticate, requireAdmin, userController.toggleUserStatus);

module.exports = router;

