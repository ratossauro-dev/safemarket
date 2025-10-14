const prisma = require('../config/prisma');
const { sendNewMessageEmail } = require('../services/email.service');

/**
 * Listar conversas do usuário
 */
const getUserConversations = async (req, res) => {
  try {
    // Buscar todas as mensagens enviadas e recebidas
    const messages = await prisma.message.findMany({
      where: {
        OR: [
          { senderId: req.user.id },
          { receiverId: req.user.id }
        ]
      },
      include: {
        sender: {
          select: {
            id: true,
            name: true,
            level: true
          }
        },
        receiver: {
          select: {
            id: true,
            name: true,
            level: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    
    // Agrupar por conversas (usuários únicos)
    const conversationsMap = new Map();
    
    messages.forEach(message => {
      const otherUserId = message.senderId === req.user.id ? message.receiverId : message.senderId;
      const otherUser = message.senderId === req.user.id ? message.receiver : message.sender;
      
      if (!conversationsMap.has(otherUserId)) {
        conversationsMap.set(otherUserId, {
          user: otherUser,
          lastMessage: message,
          unreadCount: 0
        });
      }
      
      // Contar mensagens não lidas
      if (message.receiverId === req.user.id && !message.isRead) {
        conversationsMap.get(otherUserId).unreadCount++;
      }
    });
    
    const conversations = Array.from(conversationsMap.values());
    
    res.json({
      success: true,
      data: conversations
    });
  } catch (error) {
    console.error('Get user conversations error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao buscar conversas'
    });
  }
};

/**
 * Obter mensagens com um usuário específico
 */
const getMessagesWithUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const { page = 1, limit = 50 } = req.query;
    
    const where = {
      OR: [
        { senderId: req.user.id, receiverId: userId },
        { senderId: userId, receiverId: req.user.id }
      ]
    };
    
    const [messages, total] = await Promise.all([
      prisma.message.findMany({
        where,
        skip: (page - 1) * limit,
        take: parseInt(limit),
        orderBy: { createdAt: 'asc' },
        include: {
          sender: {
            select: {
              id: true,
              name: true,
              level: true
            }
          },
          receiver: {
            select: {
              id: true,
              name: true,
              level: true
            }
          }
        }
      }),
      prisma.message.count({ where })
    ]);
    
    // Marcar mensagens como lidas
    await prisma.message.updateMany({
      where: {
        senderId: userId,
        receiverId: req.user.id,
        isRead: false
      },
      data: { isRead: true }
    });
    
    res.json({
      success: true,
      data: {
        messages,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get messages with user error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao buscar mensagens'
    });
  }
};

/**
 * Enviar mensagem
 */
const sendMessage = async (req, res) => {
  try {
    const { receiverId, content } = req.body;
    
    if (!receiverId || !content) {
      return res.status(400).json({
        success: false,
        error: 'ReceiverId e content são obrigatórios'
      });
    }
    
    // Verificar se o destinatário existe
    const receiver = await prisma.user.findUnique({
      where: { id: receiverId }
    });
    
    if (!receiver) {
      return res.status(404).json({
        success: false,
        error: 'Destinatário não encontrado'
      });
    }
    
    // Criar mensagem
    const message = await prisma.message.create({
      data: {
        content,
        senderId: req.user.id,
        receiverId
      },
      include: {
        sender: {
          select: {
            id: true,
            name: true,
            level: true
          }
        },
        receiver: {
          select: {
            id: true,
            name: true,
            level: true
          }
        }
      }
    });
    
    // Criar notificação
    await prisma.notification.create({
      data: {
        userId: receiverId,
        title: 'Nova mensagem',
        message: `Você recebeu uma mensagem de ${req.user.name || req.user.email}`,
        type: 'message'
      }
    });
    
    // Enviar email (opcional)
    await sendNewMessageEmail(receiver, req.user);
    
    res.status(201).json({
      success: true,
      data: message
    });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao enviar mensagem'
    });
  }
};

/**
 * Marcar mensagem como lida
 */
const markAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    
    const message = await prisma.message.findUnique({
      where: { id }
    });
    
    if (!message) {
      return res.status(404).json({
        success: false,
        error: 'Mensagem não encontrada'
      });
    }
    
    if (message.receiverId !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Você não tem permissão para marcar esta mensagem'
      });
    }
    
    const updatedMessage = await prisma.message.update({
      where: { id },
      data: { isRead: true }
    });
    
    res.json({
      success: true,
      data: updatedMessage
    });
  } catch (error) {
    console.error('Mark as read error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao marcar mensagem como lida'
    });
  }
};

/**
 * Deletar mensagem
 */
const deleteMessage = async (req, res) => {
  try {
    const { id } = req.params;
    
    const message = await prisma.message.findUnique({
      where: { id }
    });
    
    if (!message) {
      return res.status(404).json({
        success: false,
        error: 'Mensagem não encontrada'
      });
    }
    
    if (message.senderId !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Você não tem permissão para deletar esta mensagem'
      });
    }
    
    await prisma.message.delete({
      where: { id }
    });
    
    res.json({
      success: true,
      message: 'Mensagem deletada com sucesso'
    });
  } catch (error) {
    console.error('Delete message error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao deletar mensagem'
    });
  }
};

module.exports = {
  getUserConversations,
  getMessagesWithUser,
  sendMessage,
  markAsRead,
  deleteMessage
};

