const { validationResult } = require('express-validator');
const prisma = require('../config/prisma');

/**
 * Listar tickets do usuário
 */
const getUserTickets = async (req, res) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    
    const where = { userId: req.user.id };
    if (status) where.status = status;
    
    const [tickets, total] = await Promise.all([
      prisma.ticket.findMany({
        where,
        skip: (page - 1) * limit,
        take: parseInt(limit),
        orderBy: { createdAt: 'desc' }
      }),
      prisma.ticket.count({ where })
    ]);
    
    res.json({
      success: true,
      data: {
        tickets,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get user tickets error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao buscar tickets'
    });
  }
};

/**
 * Obter detalhes de um ticket
 */
const getTicketById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const ticket = await prisma.ticket.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });
    
    if (!ticket) {
      return res.status(404).json({
        success: false,
        error: 'Ticket não encontrado'
      });
    }
    
    // Verificar permissão
    if (ticket.userId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({
        success: false,
        error: 'Você não tem permissão para ver este ticket'
      });
    }
    
    res.json({
      success: true,
      data: ticket
    });
  } catch (error) {
    console.error('Get ticket by id error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao buscar ticket'
    });
  }
};

/**
 * Criar novo ticket
 */
const createTicket = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }
    
    const { subject, message } = req.body;
    
    const ticket = await prisma.ticket.create({
      data: {
        subject,
        message,
        userId: req.user.id
      }
    });
    
    res.status(201).json({
      success: true,
      data: ticket
    });
  } catch (error) {
    console.error('Create ticket error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao criar ticket'
    });
  }
};

/**
 * Responder ticket (admin)
 */
const respondTicket = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }
    
    const { id } = req.params;
    const { response } = req.body;
    
    const ticket = await prisma.ticket.findUnique({
      where: { id },
      include: { user: true }
    });
    
    if (!ticket) {
      return res.status(404).json({
        success: false,
        error: 'Ticket não encontrado'
      });
    }
    
    const updatedTicket = await prisma.ticket.update({
      where: { id },
      data: {
        adminResponse: response,
        respondedAt: new Date(),
        status: 'IN_PROGRESS'
      }
    });
    
    // Criar notificação
    await prisma.notification.create({
      data: {
        userId: ticket.userId,
        title: 'Resposta no ticket',
        message: `Seu ticket "${ticket.subject}" recebeu uma resposta`,
        type: 'support'
      }
    });
    
    res.json({
      success: true,
      data: updatedTicket
    });
  } catch (error) {
    console.error('Respond ticket error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao responder ticket'
    });
  }
};

/**
 * Fechar ticket
 */
const closeTicket = async (req, res) => {
  try {
    const { id } = req.params;
    
    const ticket = await prisma.ticket.findUnique({
      where: { id }
    });
    
    if (!ticket) {
      return res.status(404).json({
        success: false,
        error: 'Ticket não encontrado'
      });
    }
    
    // Verificar permissão
    if (ticket.userId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({
        success: false,
        error: 'Você não tem permissão para fechar este ticket'
      });
    }
    
    const updatedTicket = await prisma.ticket.update({
      where: { id },
      data: { status: 'CLOSED' }
    });
    
    res.json({
      success: true,
      data: updatedTicket
    });
  } catch (error) {
    console.error('Close ticket error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao fechar ticket'
    });
  }
};

/**
 * Listar todos os tickets (admin)
 */
const getAllTickets = async (req, res) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    
    const where = {};
    if (status) where.status = status;
    
    const [tickets, total] = await Promise.all([
      prisma.ticket.findMany({
        where,
        skip: (page - 1) * limit,
        take: parseInt(limit),
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true
            }
          }
        }
      }),
      prisma.ticket.count({ where })
    ]);
    
    res.json({
      success: true,
      data: {
        tickets,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get all tickets error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao buscar tickets'
    });
  }
};

module.exports = {
  getUserTickets,
  getTicketById,
  createTicket,
  respondTicket,
  closeTicket,
  getAllTickets
};

