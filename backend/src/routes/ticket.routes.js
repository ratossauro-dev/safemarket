const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const ticketController = require('../controllers/ticket.controller');
const { authenticate, requireAdmin } = require('../middleware/auth.middleware');

/**
 * @route   GET /api/tickets
 * @desc    Listar tickets do usuário
 * @access  Private
 */
router.get('/', authenticate, ticketController.getUserTickets);

/**
 * @route   GET /api/tickets/:id
 * @desc    Obter detalhes de um ticket
 * @access  Private
 */
router.get('/:id', authenticate, ticketController.getTicketById);

/**
 * @route   POST /api/tickets
 * @desc    Criar novo ticket
 * @access  Private
 */
router.post(
  '/',
  authenticate,
  [
    body('subject').notEmpty().withMessage('Assunto é obrigatório'),
    body('message').notEmpty().withMessage('Mensagem é obrigatória')
  ],
  ticketController.createTicket
);

/**
 * @route   PUT /api/tickets/:id/respond
 * @desc    Responder ticket (admin)
 * @access  Private/Admin
 */
router.put(
  '/:id/respond',
  authenticate,
  requireAdmin,
  [body('response').notEmpty().withMessage('Resposta é obrigatória')],
  ticketController.respondTicket
);

/**
 * @route   PUT /api/tickets/:id/close
 * @desc    Fechar ticket
 * @access  Private
 */
router.put('/:id/close', authenticate, ticketController.closeTicket);

/**
 * @route   GET /api/tickets/admin/all
 * @desc    Listar todos os tickets (admin)
 * @access  Private/Admin
 */
router.get('/admin/all', authenticate, requireAdmin, ticketController.getAllTickets);

module.exports = router;

