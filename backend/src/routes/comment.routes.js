const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const commentController = require('../controllers/comment.controller');
const { authenticate, requireAdmin } = require('../middleware/auth.middleware');

/**
 * @route   GET /api/comments/product/:productId
 * @desc    Listar comentários de um produto
 * @access  Public
 */
router.get('/product/:productId', commentController.getProductComments);

/**
 * @route   POST /api/comments
 * @desc    Criar comentário
 * @access  Private
 */
router.post(
  '/',
  authenticate,
  [
    body('productId').notEmpty().withMessage('ProductId é obrigatório'),
    body('content').notEmpty().withMessage('Conteúdo é obrigatório'),
    body('rating').optional().isInt({ min: 1, max: 5 })
  ],
  commentController.createComment
);

/**
 * @route   PUT /api/comments/:id
 * @desc    Atualizar comentário
 * @access  Private
 */
router.put('/:id', authenticate, commentController.updateComment);

/**
 * @route   DELETE /api/comments/:id
 * @desc    Deletar comentário
 * @access  Private
 */
router.delete('/:id', authenticate, commentController.deleteComment);

module.exports = router;

