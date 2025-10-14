const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

/**
 * Hash de senha
 */
const hashPassword = async (password) => {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
};

/**
 * Comparar senha
 */
const comparePassword = async (password, hashedPassword) => {
  return bcrypt.compare(password, hashedPassword);
};

/**
 * Gerar JWT token
 */
const generateToken = (userId) => {
  return jwt.sign(
    { userId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '15m' }
  );
};

/**
 * Gerar refresh token
 */
const generateRefreshToken = (userId) => {
  return jwt.sign(
    { userId },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' }
  );
};

/**
 * Verificar refresh token
 */
const verifyRefreshToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_REFRESH_SECRET);
  } catch (error) {
    return null;
  }
};

/**
 * Gerar slug a partir de string
 */
const generateSlug = (text) => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '');
};

/**
 * Calcular taxa da plataforma
 */
const calculatePlatformFee = (amount, feePercentage = 5) => {
  const fee = (amount * feePercentage) / 100;
  const sellerAmount = amount - fee;
  return {
    platformFee: parseFloat(fee.toFixed(2)),
    sellerAmount: parseFloat(sellerAmount.toFixed(2))
  };
};

/**
 * Validar email
 */
const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Gerar código aleatório
 */
const generateRandomCode = (length = 6) => {
  const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let code = '';
  for (let i = 0; i < length; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
};

/**
 * Formatar valor monetário
 */
const formatCurrency = (value, currency = 'BRL') => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: currency
  }).format(value);
};

/**
 * Sanitizar dados do usuário (remover senha, etc)
 */
const sanitizeUser = (user) => {
  const { password, refreshToken, ...sanitized } = user;
  return sanitized;
};

/**
 * Verificar se está em modo sandbox
 */
const isSandboxMode = () => {
  return process.env.SANDBOX_MODE === 'true';
};

/**
 * Calcular nível do usuário baseado em vendas
 */
const calculateUserLevel = (totalSales, rating) => {
  if (totalSales >= 1000 && rating >= 4.8) return 'DIAMOND';
  if (totalSales >= 500 && rating >= 4.5) return 'GOLD';
  if (totalSales >= 100 && rating >= 4.0) return 'SILVER';
  return 'BRONZE';
};

/**
 * Gerar número de transação único
 */
const generateTransactionNumber = () => {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 8);
  return `TXN-${timestamp}-${random}`.toUpperCase();
};

module.exports = {
  hashPassword,
  comparePassword,
  generateToken,
  generateRefreshToken,
  verifyRefreshToken,
  generateSlug,
  calculatePlatformFee,
  isValidEmail,
  generateRandomCode,
  formatCurrency,
  sanitizeUser,
  isSandboxMode,
  calculateUserLevel,
  generateTransactionNumber
};

