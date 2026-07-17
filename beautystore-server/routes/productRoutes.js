const express = require("express");
const router = express.Router();

const {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  uploadProductImage
} = require("../controller/productContoller");  // Updated path

// Middleware for admin authentication (you should have this in your project)
// const { requireAdmin } = require('../middleware/auth');

// Create product (with image upload) - Admin only
router.post("/products", uploadProductImage, createProduct);

// Get all products (Public access)
router.get("/products", getAllProducts);

// Get single product (Public access)
router.get("/products/:id", getProductById);

// Update product (with optional image upload) - Admin only
router.put("/products/:id", uploadProductImage, updateProduct);

// Delete product - Admin only
router.delete("/products/:id", deleteProduct);

module.exports = router;