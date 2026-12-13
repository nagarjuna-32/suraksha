import express from 'express';
import {
  getInvoices,
  getInvoiceById,
  createInvoice,
  recordInvoicePayment
} from '../controllers/invoiceController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, getInvoices);
router.get('/:id', protect, getInvoiceById);
router.post('/', protect, createInvoice);
router.post('/:id/payments', protect, recordInvoicePayment);

export default router;
