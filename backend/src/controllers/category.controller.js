const { validationResult } = require('express-validator');
const prisma = require('../config/prisma');
const { generateSlug } = require('../utils/helpers');

/**
 * Listar todas as categorias
 */
const getAllCategories = async (req, res) => {
  try {
    const { active } = req.query;
    
    const where = {};
    if (active === 'true') {
      where.isActive = true;
    }
    
    const categories = await prisma.category.findMany({
      where,
      orderBy: { order: 'asc' },
      include: {
        _count: {
          select: { products: true }
        }
      }
    });
    
    res.json({
      success: true,
      data: categories
    });
  } catch (error) {
    console.error('Get all categories error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao buscar categorias'
    });
  }
};

/**
 * Obter categoria por slug
 */
const getCategoryBySlug = async (req, res) => {
  try {
    const { slug } = req.params;
    
    const category = await prisma.category.findUnique({
      where: { slug },
      include: {
        _count: {
          select: { products: true }
        }
      }
    });
    
    if (!category) {
      return res.status(404).json({
        success: false,
        error: 'Categoria não encontrada'
      });
    }
    
    res.json({
      success: true,
      data: category
    });
  } catch (error) {
    console.error('Get category by slug error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao buscar categoria'
    });
  }
};

/**
 * Criar nova categoria
 */
const createCategory = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }
    
    const { name, description, order } = req.body;
    const slug = generateSlug(name);
    
    // Verificar se o slug já existe
    const existingCategory = await prisma.category.findUnique({
      where: { slug }
    });
    
    if (existingCategory) {
      return res.status(400).json({
        success: false,
        error: 'Categoria com este nome já existe'
      });
    }
    
    const icon = req.file ? `/uploads/categories/${req.file.filename}` : null;
    
    const category = await prisma.category.create({
      data: {
        name,
        slug,
        description: description || null,
        icon,
        order: order ? parseInt(order) : 0
      }
    });
    
    res.status(201).json({
      success: true,
      data: category
    });
  } catch (error) {
    console.error('Create category error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao criar categoria'
    });
  }
};

/**
 * Atualizar categoria
 */
const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, isActive, order } = req.body;
    
    const updateData = {};
    
    if (name) {
      updateData.name = name;
      updateData.slug = generateSlug(name);
    }
    if (description !== undefined) updateData.description = description;
    if (isActive !== undefined) updateData.isActive = isActive === 'true';
    if (order !== undefined) updateData.order = parseInt(order);
    if (req.file) updateData.icon = `/uploads/categories/${req.file.filename}`;
    
    const category = await prisma.category.update({
      where: { id },
      data: updateData
    });
    
    res.json({
      success: true,
      data: category
    });
  } catch (error) {
    console.error('Update category error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao atualizar categoria'
    });
  }
};

/**
 * Deletar categoria
 */
const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Verificar se há produtos nesta categoria
    const productsCount = await prisma.product.count({
      where: { categoryId: id }
    });
    
    if (productsCount > 0) {
      return res.status(400).json({
        success: false,
        error: 'Não é possível deletar categoria com produtos associados'
      });
    }
    
    await prisma.category.delete({
      where: { id }
    });
    
    res.json({
      success: true,
      message: 'Categoria deletada com sucesso'
    });
  } catch (error) {
    console.error('Delete category error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao deletar categoria'
    });
  }
};

module.exports = {
  getAllCategories,
  getCategoryBySlug,
  createCategory,
  updateCategory,
  deleteCategory
};

