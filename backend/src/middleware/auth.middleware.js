const jwt = require('jsonwebtoken');
const prisma = require('../config/prisma');

/**
 * Middleware para verificar JWT token
 */
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: 'No token provided'
      });
    }
    
    const token = authHeader.substring(7);
    
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      // Buscar usuário
      const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          level: true,
          isVerified: true,
          isActive: true,
          kycStatus: true
        }
      });
      
      if (!user) {
        return res.status(401).json({
          success: false,
          error: 'User not found'
        });
      }
      
      if (!user.isActive) {
        return res.status(403).json({
          success: false,
          error: 'Account is inactive'
        });
      }
      
      req.user = user;
      next();
    } catch (jwtError) {
      return res.status(401).json({
        success: false,
        error: 'Invalid or expired token'
      });
    }
  } catch (error) {
    console.error('Auth middleware error:', error);
    return res.status(500).json({
      success: false,
      error: 'Authentication failed'
    });
  }
};

/**
 * Middleware para verificar se o usuário é admin
 */
const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'ADMIN') {
    return res.status(403).json({
      success: false,
      error: 'Admin access required'
    });
  }
  next();
};

/**
 * Middleware para verificar se o usuário é vendedor verificado
 */
const requireVerifiedSeller = (req, res, next) => {
  if (req.user.role !== 'SELLER' && req.user.role !== 'ADMIN') {
    return res.status(403).json({
      success: false,
      error: 'Seller access required'
    });
  }
  
  if (req.user.kycStatus !== 'APPROVED') {
    return res.status(403).json({
      success: false,
      error: 'KYC verification required to sell'
    });
  }
  
  next();
};

/**
 * Middleware para verificar se o usuário completou KYC
 */
const requireKYC = (req, res, next) => {
  if (req.user.kycStatus !== 'APPROVED') {
    return res.status(403).json({
      success: false,
      error: 'KYC verification required'
    });
  }
  next();
};

module.exports = {
  authenticate,
  requireAdmin,
  requireVerifiedSeller,
  requireKYC
};

