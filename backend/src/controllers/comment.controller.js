const { validationResult } = require('express-validator');
const prisma = require('../config/prisma');

/**
 * Listar comentários de um produto
 */
const getProductComments = async (req, res) => {
  try {
    const { productId } = req.params;
    const { page = 1, limit = 20 } = req.query;
    
    const where = { productId };
    
    const [comments, total] = await Promise.all([
      prisma.comment.findMany({
        where,
        skip: (page - 1) * limit,
        take: parseInt(limit),
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              level: true,
              rating: true
            }
          }
        }
      }),
      prisma.comment.count({ where })
    ]);
    
    // Calcular média de rating
    const avgRating = await prisma.comment.aggregate({
      where: { productId, rating: { not: null } },
      _avg: { rating: true },
      _count: { rating: true }
    });
    
    res.json({
      success: true,
      data: {
        comments,
        averageRating: avgRating._avg.rating || 0,
        totalRatings: avgRating._count.rating || 0,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get product comments error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao buscar comentários'
    });
  }
};

/**
 * Criar comentário
 */
const createComment = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }
    
    const { productId, content, rating } = req.body;
    
    // Verificar se o produto existe
    const product = await prisma.product.findUnique({
      where: { id: productId }
    });
    
    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Produto não encontrado'
      });
    }
    
    // Verificar se o usuário já comentou neste produto
    const existingComment = await prisma.comment.findFirst({
      where: {
        userId: req.user.id,
        productId
      }
    });
    
    if (existingComment) {
      return res.status(400).json({
        success: false,
        error: 'Você já comentou neste produto'
      });
    }
    
    // Criar comentário
    const comment = await prisma.comment.create({
      data: {
        content,
        rating: rating ? parseInt(rating) : null,
        userId: req.user.id,
        productId
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            level: true
          }
        }
      }
    });
    
    // Atualizar rating do vendedor se houver avaliação
    if (rating) {
      const allRatings = await prisma.comment.findMany({
        where: {
          product: {
            sellerId: product.sellerId
          },
          rating: { not: null }
        },
        select: { rating: true }
      });
      
      const avgRating = allRatings.reduce((sum, c) => sum + c.rating, 0) / allRatings.length;
      
      await prisma.user.update({
        where: { id: product.sellerId },
        data: { rating: avgRating }
      });
    }
    
    res.status(201).json({
      success: true,
      data: comment
    });
  } catch (error) {
    console.error('Create comment error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao criar comentário'
    });
  }
};

/**
 * Atualizar comentário
 */
const updateComment = async (req, res) => {
  try {
    const { id } = req.params;
    const { content, rating } = req.body;
    
    const comment = await prisma.comment.findUnique({
      where: { id }
    });
    
    if (!comment) {
      return res.status(404).json({
        success: false,
        error: 'Comentário não encontrado'
      });
    }
    
    if (comment.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Você não tem permissão para editar este comentário'
      });
    }
    
    const updateData = {};
    if (content) updateData.content = content;
    if (rating) updateData.rating = parseInt(rating);
    
    const updatedComment = await prisma.comment.update({
      where: { id },
      data: updateData,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            level: true
          }
        }
      }
    });
    
    res.json({
      success: true,
      data: updatedComment
    });
  } catch (error) {
    console.error('Update comment error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao atualizar comentário'
    });
  }
};

/**
 * Deletar comentário
 */
const deleteComment = async (req, res) => {
  try {
    const { id } = req.params;
    
    const comment = await prisma.comment.findUnique({
      where: { id }
    });
    
    if (!comment) {
      return res.status(404).json({
        success: false,
        error: 'Comentário não encontrado'
      });
    }
    
    if (comment.userId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({
        success: false,
        error: 'Você não tem permissão para deletar este comentário'
      });
    }
    
    await prisma.comment.delete({
      where: { id }
    });
    
    res.json({
      success: true,
      message: 'Comentário deletado com sucesso'
    });
  } catch (error) {
    console.error('Delete comment error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao deletar comentário'
    });
  }
};

module.exports = {
  getProductComments,
  createComment,
  updateComment,
  deleteComment
};

