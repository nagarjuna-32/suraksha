import express from 'express';
import {
  getInventorySummary,
  getStockTransactions,
  recordStockIn
} from '../controllers/inventoryController.js';
import { protect, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.get('/summary', protect, getInventorySummary);
router.get('/transactions', protect, getStockTransactions);
// Admin & staff can record stock in
router.post('/stock-in', protect, recordStockIn);

export default router;
