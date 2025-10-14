const express = require('express');
const router = express.Router();
const messageController = require('../controllers/message.controller');
const { authenticate } = require('../middleware/auth.middleware');

/**
 * @route   GET /api/messages
 * @desc    Listar conversas do usuário
 * @access  Private
 */
router.get('/', authenticate, messageController.getUserConversations);

/**
 * @route   GET /api/messages/:userId
 * @desc    Obter mensagens com um usuário específico
 * @access  Private
 */
router.get('/:userId', authenticate, messageController.getMessagesWithUser);

/**
 * @route   POST /api/messages
 * @desc    Enviar mensagem
 * @access  Private
 */
router.post('/', authenticate, messageController.sendMessage);

/**
 * @route   PUT /api/messages/:id/read
 * @desc    Marcar mensagem como lida
 * @access  Private
 */
router.put('/:id/read', authenticate, messageController.markAsRead);

/**
 * @route   DELETE /api/messages/:id
 * @desc    Deletar mensagem
 * @access  Private
 */
router.delete('/:id', authenticate, messageController.deleteMessage);

module.exports = router;

