const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const productController = require('../controllers/product.controller');
const { authenticate, requireVerifiedSeller } = require('../middleware/auth.middleware');
const { uploadMultiple } = require('../middleware/upload.middleware');

/**
 * @route   GET /api/products
 * @desc    Listar produtos com filtros e paginação
 * @access  Public
 */
router.get('/', productController.getAllProducts);

/**
 * @route   GET /api/products/featured
 * @desc    Obter produtos em destaque
 * @access  Public
 */
router.get('/featured', productController.getFeaturedProducts);

/**
 * @route   GET /api/products/search
 * @desc    Buscar produtos
 * @access  Public
 */
router.get('/search', productController.searchProducts);

/**
 * @route   GET /api/products/:slug
 * @desc    Obter produto por slug
 * @access  Public
 */
router.get('/:slug', productController.getProductBySlug);

/**
 * @route   POST /api/products
 * @desc    Criar novo produto
 * @access  Private/Seller
 */
router.post(
  '/',
  authenticate,
  requireVerifiedSeller,
  uploadMultiple('images', 5),
  [
    body('title').notEmpty().withMessage('Título é obrigatório'),
    body('description').notEmpty().withMessage('Descrição é obrigatória'),
    body('price').isFloat({ min: 0 }).withMessage('Preço deve ser maior que 0'),
    body('stock').isInt({ min: 0 }).withMessage('Estoque deve ser maior ou igual a 0'),
    body('categoryId').notEmpty().withMessage('Categoria é obrigatória')
  ],
  productController.createProduct
);

/**
 * @route   PUT /api/products/:id
 * @desc    Atualizar produto
 * @access  Private/Seller
 */
router.put(
  '/:id',
  authenticate,
  requireVerifiedSeller,
  uploadMultiple('images', 5),
  productController.updateProduct
);

/**
 * @route   DELETE /api/products/:id
 * @desc    Deletar produto
 * @access  Private/Seller
 */
router.delete('/:id', authenticate, requireVerifiedSeller, productController.deleteProduct);

/**
 * @route   GET /api/products/:id/seller
 * @desc    Obter produtos do vendedor
 * @access  Private/Seller
 */
router.get('/seller/my-products', authenticate, requireVerifiedSeller, productController.getSellerProducts);

module.exports = router;

