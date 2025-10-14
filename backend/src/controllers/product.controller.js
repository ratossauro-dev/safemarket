const { validationResult } = require('express-validator');
const prisma = require('../config/prisma');
const { generateSlug } = require('../utils/helpers');

/**
 * Listar produtos com filtros e paginação
 */
const getAllProducts = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      categoryId,
      minPrice,
      maxPrice,
      sortBy = 'createdAt',
      order = 'desc'
    } = req.query;
    
    const where = {
      status: 'ACTIVE'
    };
    
    if (categoryId) where.categoryId = categoryId;
    
    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = parseFloat(minPrice);
      if (maxPrice) where.price.lte = parseFloat(maxPrice);
    }
    
    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        skip: (page - 1) * limit,
        take: parseInt(limit),
        orderBy: { [sortBy]: order },
        include: {
          seller: {
            select: {
              id: true,
              name: true,
              level: true,
              rating: true
            }
          },
          category: {
            select: {
              id: true,
              name: true,
              slug: true
            }
          }
        }
      }),
      prisma.product.count({ where })
    ]);
    
    res.json({
      success: true,
      data: {
        products,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get all products error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao buscar produtos'
    });
  }
};

/**
 * Obter produtos em destaque
 */
const getFeaturedProducts = async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    
    const products = await prisma.product.findMany({
      where: {
        status: 'ACTIVE'
      },
      take: parseInt(limit),
      orderBy: [
        { sales: 'desc' },
        { views: 'desc' }
      ],
      include: {
        seller: {
          select: {
            id: true,
            name: true,
            level: true,
            rating: true
          }
        },
        category: {
          select: {
            id: true,
            name: true,
            slug: true
          }
        }
      }
    });
    
    res.json({
      success: true,
      data: products
    });
  } catch (error) {
    console.error('Get featured products error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao buscar produtos em destaque'
    });
  }
};

/**
 * Buscar produtos
 */
const searchProducts = async (req, res) => {
  try {
    const { q, page = 1, limit = 20 } = req.query;
    
    if (!q) {
      return res.status(400).json({
        success: false,
        error: 'Query de busca é obrigatória'
      });
    }
    
    const where = {
      status: 'ACTIVE',
      OR: [
        { title: { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } }
      ]
    };
    
    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        skip: (page - 1) * limit,
        take: parseInt(limit),
        include: {
          seller: {
            select: {
              id: true,
              name: true,
              level: true,
              rating: true
            }
          },
          category: {
            select: {
              id: true,
              name: true,
              slug: true
            }
          }
        }
      }),
      prisma.product.count({ where })
    ]);
    
    res.json({
      success: true,
      data: {
        products,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Search products error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao buscar produtos'
    });
  }
};

/**
 * Obter produto por slug
 */
const getProductBySlug = async (req, res) => {
  try {
    const { slug } = req.params;
    
    const product = await prisma.product.findUnique({
      where: { slug },
      include: {
        seller: {
          select: {
            id: true,
            name: true,
            level: true,
            rating: true,
            totalSales: true
          }
        },
        category: {
          select: {
            id: true,
            name: true,
            slug: true
          }
        },
        comments: {
          take: 10,
          orderBy: { createdAt: 'desc' },
          include: {
            user: {
              select: {
                id: true,
                name: true,
                level: true
              }
            }
          }
        }
      }
    });
    
    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Produto não encontrado'
      });
    }
    
    // Incrementar visualizações
    await prisma.product.update({
      where: { id: product.id },
      data: { views: { increment: 1 } }
    });
    
    res.json({
      success: true,
      data: product
    });
  } catch (error) {
    console.error('Get product by slug error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao buscar produto'
    });
  }
};

/**
 * Criar novo produto
 */
const createProduct = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }
    
    const {
      title,
      description,
      price,
      stock,
      categoryId,
      isDigital,
      digitalFile
    } = req.body;
    
    // Gerar slug único
    let slug = generateSlug(title);
    let slugExists = await prisma.product.findUnique({ where: { slug } });
    let counter = 1;
    
    while (slugExists) {
      slug = `${generateSlug(title)}-${counter}`;
      slugExists = await prisma.product.findUnique({ where: { slug } });
      counter++;
    }
    
    // Processar imagens
    const images = req.files ? req.files.map(file => `/uploads/products/${file.filename}`) : [];
    
    const product = await prisma.product.create({
      data: {
        title,
        slug,
        description,
        price: parseFloat(price),
        stock: parseInt(stock),
        categoryId,
        sellerId: req.user.id,
        isDigital: isDigital === 'true',
        digitalFile: digitalFile || null,
        images: JSON.stringify(images)
      },
      include: {
        seller: {
          select: {
            id: true,
            name: true,
            level: true
          }
        },
        category: true
      }
    });
    
    res.status(201).json({
      success: true,
      data: product
    });
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao criar produto'
    });
  }
};

/**
 * Atualizar produto
 */
const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Verificar se o produto pertence ao usuário
    const product = await prisma.product.findUnique({
      where: { id }
    });
    
    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Produto não encontrado'
      });
    }
    
    if (product.sellerId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({
        success: false,
        error: 'Você não tem permissão para editar este produto'
      });
    }
    
    const {
      title,
      description,
      price,
      stock,
      categoryId,
      status,
      isDigital,
      digitalFile
    } = req.body;
    
    const updateData = {};
    
    if (title) {
      updateData.title = title;
      updateData.slug = generateSlug(title);
    }
    if (description) updateData.description = description;
    if (price) updateData.price = parseFloat(price);
    if (stock !== undefined) updateData.stock = parseInt(stock);
    if (categoryId) updateData.categoryId = categoryId;
    if (status) updateData.status = status;
    if (isDigital !== undefined) updateData.isDigital = isDigital === 'true';
    if (digitalFile) updateData.digitalFile = digitalFile;
    
    // Processar novas imagens
    if (req.files && req.files.length > 0) {
      const newImages = req.files.map(file => `/uploads/products/${file.filename}`);
      updateData.images = JSON.stringify(newImages);
    }
    
    const updatedProduct = await prisma.product.update({
      where: { id },
      data: updateData,
      include: {
        seller: {
          select: {
            id: true,
            name: true,
            level: true
          }
        },
        category: true
      }
    });
    
    res.json({
      success: true,
      data: updatedProduct
    });
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao atualizar produto'
    });
  }
};

/**
 * Deletar produto
 */
const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Verificar se o produto pertence ao usuário
    const product = await prisma.product.findUnique({
      where: { id }
    });
    
    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Produto não encontrado'
      });
    }
    
    if (product.sellerId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({
        success: false,
        error: 'Você não tem permissão para deletar este produto'
      });
    }
    
    await prisma.product.delete({
      where: { id }
    });
    
    res.json({
      success: true,
      message: 'Produto deletado com sucesso'
    });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao deletar produto'
    });
  }
};

/**
 * Obter produtos do vendedor
 */
const getSellerProducts = async (req, res) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    
    const where = {
      sellerId: req.user.id
    };
    
    if (status) where.status = status;
    
    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        skip: (page - 1) * limit,
        take: parseInt(limit),
        orderBy: { createdAt: 'desc' },
        include: {
          category: true,
          _count: {
            select: {
              transactions: true,
              comments: true
            }
          }
        }
      }),
      prisma.product.count({ where })
    ]);
    
    res.json({
      success: true,
      data: {
        products,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get seller products error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao buscar produtos do vendedor'
    });
  }
};

module.exports = {
  getAllProducts,
  getFeaturedProducts,
  searchProducts,
  getProductBySlug,
  createProduct,
  updateProduct,
  deleteProduct,
  getSellerProducts
};

