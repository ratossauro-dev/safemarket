const { validationResult } = require('express-validator');
const prisma = require('../config/prisma');
const {
  hashPassword,
  comparePassword,
  generateToken,
  generateRefreshToken,
  verifyRefreshToken,
  sanitizeUser,
  generateRandomCode
} = require('../utils/helpers');
const { sendWelcomeEmail, sendPasswordResetEmail } = require('../services/email.service');

/**
 * Registrar novo usuário
 */
const register = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }
    
    const { email, password, name } = req.body;
    
    // Verificar se o email já existe
    const existingUser = await prisma.user.findUnique({
      where: { email }
    });
    
    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: 'Email já cadastrado'
      });
    }
    
    // Hash da senha
    const hashedPassword = await hashPassword(password);
    
    // Criar usuário
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name: name || null
      }
    });
    
    // Enviar email de boas-vindas
    await sendWelcomeEmail(user);
    
    // Gerar tokens
    const accessToken = generateToken(user.id);
    const refreshToken = generateRefreshToken(user.id);
    
    // Salvar refresh token
    await prisma.user.update({
      where: { id: user.id },
      data: { refreshToken }
    });
    
    // Log de segurança
    await prisma.securityLog.create({
      data: {
        userId: user.id,
        action: 'REGISTER',
        ip: req.ip,
        userAgent: req.get('user-agent')
      }
    });
    
    res.status(201).json({
      success: true,
      data: {
        user: sanitizeUser(user),
        accessToken,
        refreshToken
      }
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao registrar usuário'
    });
  }
};

/**
 * Login de usuário
 */
const login = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }
    
    const { email, password } = req.body;
    
    // Buscar usuário
    const user = await prisma.user.findUnique({
      where: { email }
    });
    
    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Email ou senha incorretos'
      });
    }
    
    // Verificar senha
    const isPasswordValid = await comparePassword(password, user.password);
    
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        error: 'Email ou senha incorretos'
      });
    }
    
    // Verificar se a conta está ativa
    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        error: 'Conta inativa'
      });
    }
    
    // Gerar tokens
    const accessToken = generateToken(user.id);
    const refreshToken = generateRefreshToken(user.id);
    
    // Atualizar refresh token e last login
    await prisma.user.update({
      where: { id: user.id },
      data: {
        refreshToken,
        lastLoginAt: new Date(),
        lastLoginIp: req.ip
      }
    });
    
    // Log de segurança
    await prisma.securityLog.create({
      data: {
        userId: user.id,
        action: 'LOGIN',
        ip: req.ip,
        userAgent: req.get('user-agent')
      }
    });
    
    res.json({
      success: true,
      data: {
        user: sanitizeUser(user),
        accessToken,
        refreshToken
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao fazer login'
    });
  }
};

/**
 * Renovar access token
 */
const refreshToken = async (req, res) => {
  try {
    const { refreshToken } = req.body;
    
    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        error: 'Refresh token não fornecido'
      });
    }
    
    // Verificar refresh token
    const decoded = verifyRefreshToken(refreshToken);
    
    if (!decoded) {
      return res.status(401).json({
        success: false,
        error: 'Refresh token inválido ou expirado'
      });
    }
    
    // Buscar usuário
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId }
    });
    
    if (!user || user.refreshToken !== refreshToken) {
      return res.status(401).json({
        success: false,
        error: 'Refresh token inválido'
      });
    }
    
    // Gerar novo access token
    const newAccessToken = generateToken(user.id);
    
    res.json({
      success: true,
      data: {
        accessToken: newAccessToken
      }
    });
  } catch (error) {
    console.error('Refresh token error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao renovar token'
    });
  }
};

/**
 * Logout
 */
const logout = async (req, res) => {
  try {
    // Remover refresh token
    await prisma.user.update({
      where: { id: req.user.id },
      data: { refreshToken: null }
    });
    
    // Log de segurança
    await prisma.securityLog.create({
      data: {
        userId: req.user.id,
        action: 'LOGOUT',
        ip: req.ip,
        userAgent: req.get('user-agent')
      }
    });
    
    res.json({
      success: true,
      message: 'Logout realizado com sucesso'
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao fazer logout'
    });
  }
};

/**
 * Solicitar recuperação de senha
 */
const forgotPassword = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }
    
    const { email } = req.body;
    
    const user = await prisma.user.findUnique({
      where: { email }
    });
    
    // Sempre retornar sucesso por segurança (não revelar se o email existe)
    if (!user) {
      return res.json({
        success: true,
        message: 'Se o email existir, um link de recuperação será enviado'
      });
    }
    
    // Gerar token de recuperação (válido por 1 hora)
    const resetToken = generateRandomCode(32);
    const resetTokenExpiry = new Date(Date.now() + 3600000); // 1 hora
    
    // Salvar token no banco (você pode criar um campo resetToken no modelo User)
    // Por simplicidade, vamos usar o refreshToken temporariamente
    await prisma.user.update({
      where: { id: user.id },
      data: {
        refreshToken: `RESET_${resetToken}_${resetTokenExpiry.getTime()}`
      }
    });
    
    // Enviar email
    await sendPasswordResetEmail(user, resetToken);
    
    res.json({
      success: true,
      message: 'Se o email existir, um link de recuperação será enviado'
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao solicitar recuperação de senha'
    });
  }
};

/**
 * Redefinir senha
 */
const resetPassword = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }
    
    const { token, password } = req.body;
    
    // Buscar usuário com o token
    const users = await prisma.user.findMany({
      where: {
        refreshToken: {
          startsWith: `RESET_${token}_`
        }
      }
    });
    
    if (users.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Token inválido ou expirado'
      });
    }
    
    const user = users[0];
    
    // Verificar expiração
    const tokenParts = user.refreshToken.split('_');
    const expiry = parseInt(tokenParts[tokenParts.length - 1]);
    
    if (Date.now() > expiry) {
      return res.status(400).json({
        success: false,
        error: 'Token expirado'
      });
    }
    
    // Hash da nova senha
    const hashedPassword = await hashPassword(password);
    
    // Atualizar senha e remover token
    await prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
        refreshToken: null
      }
    });
    
    // Log de segurança
    await prisma.securityLog.create({
      data: {
        userId: user.id,
        action: 'PASSWORD_RESET',
        ip: req.ip,
        userAgent: req.get('user-agent')
      }
    });
    
    res.json({
      success: true,
      message: 'Senha redefinida com sucesso'
    });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao redefinir senha'
    });
  }
};

/**
 * Obter dados do usuário autenticado
 */
const getMe = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: {
        _count: {
          select: {
            products: true,
            purchases: true,
            sales: true
          }
        }
      }
    });
    
    res.json({
      success: true,
      data: sanitizeUser(user)
    });
  } catch (error) {
    console.error('Get me error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao buscar dados do usuário'
    });
  }
};

module.exports = {
  register,
  login,
  refreshToken,
  logout,
  forgotPassword,
  resetPassword,
  getMe
};

