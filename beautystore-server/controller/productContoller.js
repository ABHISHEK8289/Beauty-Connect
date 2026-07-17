const BeautyProduct = require("../model/productModel");  // Updated path
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { productUploadRoot } = require('../config/uploadPaths');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = productUploadRoot;
    // Create directory if it doesn't exist
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'product-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  // Accept images only
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed!'), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  }
});

// Export upload middleware
exports.uploadProductImage = upload.single('productImage');

/* ================================
   Create a new product
================================ */
exports.createProduct = async (req, res) => {
  try {
    // Extract product data
    const productData = {
      name: req.body.productName,
      brand: req.body.brand,
      category: req.body.category,
      description: req.body.description,
      price: parseFloat(req.body.price),
      stock: parseInt(req.body.stock) || 0,
      image: req.file ? req.file.filename : null,
      // Optional fields
      ingredients: req.body.ingredients || '',
      benefits: req.body.benefits || '',
      usage: req.body.usage || '',
      volume: req.body.volume || '',
      discountPrice: req.body.discountPrice ? parseFloat(req.body.discountPrice) : null
    };

    // Validate required image
    if (!productData.image) {
      return res.status(400).json({
        success: false,
        message: "Product image is required"
      });
    }

    const product = await BeautyProduct.create(productData);
    
    res.status(201).json({
      success: true,
      message: "Product created successfully",
      product
    });
  } catch (error) {
    // Delete uploaded file if product creation fails
    if (req.file) {
      const filePath = path.join(productUploadRoot, req.file.filename);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }
    
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

/* ================================
   Get all products with filters
================================ */
exports.getAllProducts = async (req, res) => {
  try {
    const { category, minPrice, maxPrice, search, sort } = req.query;
    
    // Build query
    let query = { isAvailable: true };
    
    // Category filter
    if (category && category !== 'all') {
      query.category = category;
    }
    
    // Price range filter
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = parseFloat(minPrice);
      if (maxPrice) query.price.$lte = parseFloat(maxPrice);
    }
    
    // Search filter
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { brand: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Build sort
    let sortQuery = {};
    switch (sort) {
      case 'price-low':
        sortQuery = { price: 1 };
        break;
      case 'price-high':
        sortQuery = { price: -1 };
        break;
      case 'rating':
        sortQuery = { rating: -1 };
        break;
      case 'newest':
        sortQuery = { createdAt: -1 };
        break;
      default:
        sortQuery = { rating: -1, createdAt: -1 };
    }
    
    const products = await BeautyProduct.find(query).sort(sortQuery);
    
    res.status(200).json({
      success: true,
      count: products.length,
      products
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/* ================================
   Get single product by ID
================================ */
exports.getProductById = async (req, res) => {
  try {
    const product = await BeautyProduct.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    res.status(200).json({
      success: true,
      product
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Invalid product ID"
    });
  }
};

/* ================================
   Update product
================================ */
exports.updateProduct = async (req, res) => {
  try {
    const product = await BeautyProduct.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    // Update product data
    const updateData = {
      name: req.body.productName || product.name,
      brand: req.body.brand || product.brand,
      category: req.body.category || product.category,
      description: req.body.description || product.description,
      price: req.body.price ? parseFloat(req.body.price) : product.price,
      stock: req.body.stock ? parseInt(req.body.stock) : product.stock,
      ingredients: req.body.ingredients || product.ingredients,
      benefits: req.body.benefits || product.benefits,
      usage: req.body.usage || product.usage,
      volume: req.body.volume || product.volume
    };

    // Update image if new one is uploaded
    if (req.file) {
      // Delete old image
      if (product.image) {
        const oldImagePath = path.join(productUploadRoot, product.image);
        if (fs.existsSync(oldImagePath)) {
          fs.unlinkSync(oldImagePath);
        }
      }
      updateData.image = req.file.filename;
    }

    const updatedProduct = await BeautyProduct.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: "Product updated successfully",
      product: updatedProduct
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

/* ================================
   Delete product
================================ */
exports.deleteProduct = async (req, res) => {
  try {
    const product = await BeautyProduct.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    // Delete product image
    if (product.image) {
      const imagePath = path.join(productUploadRoot, product.image);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }

    await BeautyProduct.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Product deleted successfully"
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};
