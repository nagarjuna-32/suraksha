import express from 'express';
import { getSettings, updateSettings, getDashboardSummary } from '../controllers/settingsController.js';
import { protect, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Dashboard summary
router.get('/dashboard', protect, getDashboardSummary);

// Public/authenticated settings view
router.get('/', getSettings);

// Settings update restricted to Admin only
router.put('/', protect, requireRole('admin'), updateSettings);

export default router;
