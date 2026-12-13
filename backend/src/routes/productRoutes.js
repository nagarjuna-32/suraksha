import express from 'express';
import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
} from '../controllers/productController.js';
import { protect, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Public / read routes
router.get('/', getProducts);
router.get('/:id', getProductById);

// Admin-only management routes
router.post('/', protect, requireRole('admin'), createProduct);
router.put('/:id', protect, requireRole('admin'), updateProduct);
router.delete('/:id', protect, requireRole('admin'), deleteProduct);

export default router;
