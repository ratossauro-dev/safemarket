const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');

// Criar diretórios se não existirem
const uploadDirs = {
  products: './uploads/products',
  kyc: './uploads/kyc',
  categories: './uploads/categories',
  temp: './uploads/temp'
};

Object.values(uploadDirs).forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

/**
 * Configuração de armazenamento do Multer
 */
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let uploadPath = uploadDirs.temp;
    
    if (req.baseUrl.includes('/products')) {
      uploadPath = uploadDirs.products;
    } else if (req.baseUrl.includes('/kyc') || req.baseUrl.includes('/users')) {
      uploadPath = uploadDirs.kyc;
    } else if (req.baseUrl.includes('/categories')) {
      uploadPath = uploadDirs.categories;
    }
    
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${uuidv4()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

/**
 * Filtro de tipos de arquivo
 */
const fileFilter = (req, file, cb) => {
  const allowedImageTypes = /jpeg|jpg|png|gif|webp/;
  const allowedDocTypes = /pdf|doc|docx/;
  
  const extname = allowedImageTypes.test(path.extname(file.originalname).toLowerCase()) ||
                  allowedDocTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = file.mimetype.startsWith('image/') || 
                   file.mimetype === 'application/pdf' ||
                   file.mimetype.includes('document');
  
  if (extname && mimetype) {
    return cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only images and documents are allowed.'));
  }
};

/**
 * Configuração do Multer
 */
const upload = multer({
  storage: storage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024 // 10MB padrão
  },
  fileFilter: fileFilter
});

/**
 * Middleware para upload de imagem única
 */
const uploadSingle = (fieldName) => upload.single(fieldName);

/**
 * Middleware para upload de múltiplas imagens
 */
const uploadMultiple = (fieldName, maxCount = 5) => upload.array(fieldName, maxCount);

/**
 * Middleware para upload de múltiplos campos
 */
const uploadFields = (fields) => upload.fields(fields);

module.exports = {
  uploadSingle,
  uploadMultiple,
  uploadFields,
  uploadDirs
};

