import express from 'express';
import { getReportsData, exportReportCSV } from '../controllers/reportController.js';
import { protect, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.get('/overview', protect, getReportsData);
router.get('/export/:reportType', protect, exportReportCSV);

export default router;
