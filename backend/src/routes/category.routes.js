const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const categoryController = require('../controllers/category.controller');
const { authenticate, requireAdmin } = require('../middleware/auth.middleware');
const { uploadSingle } = require('../middleware/upload.middleware');

/**
 * @route   GET /api/categories
 * @desc    Listar todas as categorias
 * @access  Public
 */
router.get('/', categoryController.getAllCategories);

/**
 * @route   GET /api/categories/:slug
 * @desc    Obter categoria por slug
 * @access  Public
 */
router.get('/:slug', categoryController.getCategoryBySlug);

/**
 * @route   POST /api/categories
 * @desc    Criar nova categoria (admin)
 * @access  Private/Admin
 */
router.post(
  '/',
  authenticate,
  requireAdmin,
  uploadSingle('icon'),
  [
    body('name').notEmpty().withMessage('Nome é obrigatório'),
    body('description').optional().trim()
  ],
  categoryController.createCategory
);

/**
 * @route   PUT /api/categories/:id
 * @desc    Atualizar categoria (admin)
 * @access  Private/Admin
 */
router.put(
  '/:id',
  authenticate,
  requireAdmin,
  uploadSingle('icon'),
  categoryController.updateCategory
);

/**
 * @route   DELETE /api/categories/:id
 * @desc    Deletar categoria (admin)
 * @access  Private/Admin
 */
router.delete('/:id', authenticate, requireAdmin, categoryController.deleteCategory);

module.exports = router;

