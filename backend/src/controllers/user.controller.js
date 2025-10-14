const { validationResult } = require('express-validator');
const prisma = require('../config/prisma');
const { sanitizeUser, calculateUserLevel } = require('../utils/helpers');

/**
 * Obter perfil público de usuário
 */
const getUserProfile = async (req, res) => {
  try {
    const { id } = req.params;
    
    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        level: true,
        rating: true,
        totalSales: true,
        isVerified: true,
        createdAt: true,
        _count: {
          select: {
            products: true,
            sales: true
          }
        }
      }
    });
    
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'Usuário não encontrado'
      });
    }
    
    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error('Get user profile error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao buscar perfil'
    });
  }
};

/**
 * Atualizar perfil do usuário
 */
const updateProfile = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }
    
    const { name, email } = req.body;
    const updateData = {};
    
    if (name) updateData.name = name;
    if (email) {
      // Verificar se o email já existe
      const existingUser = await prisma.user.findUnique({
        where: { email }
      });
      
      if (existingUser && existingUser.id !== req.user.id) {
        return res.status(400).json({
          success: false,
          error: 'Email já está em uso'
        });
      }
      
      updateData.email = email;
    }
    
    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: updateData
    });
    
    res.json({
      success: true,
      data: sanitizeUser(user)
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao atualizar perfil'
    });
  }
};

/**
 * Enviar documentos KYC
 */
const submitKYC = async (req, res) => {
  try {
    if (!req.files || !req.files.document || !req.files.selfie) {
      return res.status(400).json({
        success: false,
        error: 'Documento e selfie são obrigatórios'
      });
    }
    
    const documentPath = `/uploads/kyc/${req.files.document[0].filename}`;
    const selfiePath = `/uploads/kyc/${req.files.selfie[0].filename}`;
    
    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        kycDocument: documentPath,
        kycSelfie: selfiePath,
        kycStatus: 'PENDING',
        kycRejectionReason: null
      }
    });
    
    res.json({
      success: true,
      message: 'Documentos enviados para análise',
      data: {
        kycStatus: user.kycStatus
      }
    });
  } catch (error) {
    console.error('Submit KYC error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao enviar documentos'
    });
  }
};

/**
 * Verificar status do KYC
 */
const getKYCStatus = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        kycStatus: true,
        kycRejectionReason: true
      }
    });
    
    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error('Get KYC status error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao buscar status do KYC'
    });
  }
};

/**
 * Solicitar upgrade para vendedor
 */
const upgradeToSeller = async (req, res) => {
  try {
    if (req.user.role === 'SELLER' || req.user.role === 'ADMIN') {
      return res.status(400).json({
        success: false,
        error: 'Você já é um vendedor'
      });
    }
    
    if (req.user.kycStatus !== 'APPROVED') {
      return res.status(403).json({
        success: false,
        error: 'KYC deve ser aprovado antes de se tornar vendedor'
      });
    }
    
    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: { role: 'SELLER' }
    });
    
    res.json({
      success: true,
      message: 'Você agora é um vendedor!',
      data: sanitizeUser(user)
    });
  } catch (error) {
    console.error('Upgrade to seller error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao atualizar para vendedor'
    });
  }
};

/**
 * Obter estatísticas do usuário
 */
const getUserStats = async (req, res) => {
  try {
    const stats = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        totalSales: true,
        totalPurchases: true,
        rating: true,
        level: true,
        _count: {
          select: {
            products: true,
            sales: true,
            purchases: true
          }
        }
      }
    });
    
    // Calcular total de vendas em dinheiro
    const salesAmount = await prisma.transaction.aggregate({
      where: {
        sellerId: req.user.id,
        status: 'RELEASED'
      },
      _sum: {
        sellerAmount: true
      }
    });
    
    // Calcular total de compras em dinheiro
    const purchasesAmount = await prisma.transaction.aggregate({
      where: {
        buyerId: req.user.id,
        status: {
          in: ['PAID', 'RELEASED']
        }
      },
      _sum: {
        amount: true
      }
    });
    
    res.json({
      success: true,
      data: {
        ...stats,
        salesAmount: salesAmount._sum.sellerAmount || 0,
        purchasesAmount: purchasesAmount._sum.amount || 0
      }
    });
  } catch (error) {
    console.error('Get user stats error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao buscar estatísticas'
    });
  }
};

/**
 * Listar todos os usuários (admin)
 */
const getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20, search, role, kycStatus } = req.query;
    
    const where = {};
    
    if (search) {
      where.OR = [
        { email: { contains: search, mode: 'insensitive' } },
        { name: { contains: search, mode: 'insensitive' } }
      ];
    }
    
    if (role) where.role = role;
    if (kycStatus) where.kycStatus = kycStatus;
    
    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip: (page - 1) * limit,
        take: parseInt(limit),
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          level: true,
          kycStatus: true,
          isActive: true,
          totalSales: true,
          rating: true,
          createdAt: true
        }
      }),
      prisma.user.count({ where })
    ]);
    
    res.json({
      success: true,
      data: {
        users,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao buscar usuários'
    });
  }
};

/**
 * Ativar/desativar usuário (admin)
 */
const toggleUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    
    const user = await prisma.user.findUnique({
      where: { id }
    });
    
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'Usuário não encontrado'
      });
    }
    
    const updatedUser = await prisma.user.update({
      where: { id },
      data: { isActive: !user.isActive }
    });
    
    res.json({
      success: true,
      message: `Usuário ${updatedUser.isActive ? 'ativado' : 'desativado'} com sucesso`,
      data: sanitizeUser(updatedUser)
    });
  } catch (error) {
    console.error('Toggle user status error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao alterar status do usuário'
    });
  }
};

module.exports = {
  getUserProfile,
  updateProfile,
  submitKYC,
  getKYCStatus,
  upgradeToSeller,
  getUserStats,
  getAllUsers,
  toggleUserStatus
};

