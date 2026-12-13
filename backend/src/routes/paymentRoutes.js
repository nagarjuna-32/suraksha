import express from 'express';
import { getPayments, recordPayment } from '../controllers/paymentController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, getPayments);
router.post('/', protect, recordPayment);

export default router;
