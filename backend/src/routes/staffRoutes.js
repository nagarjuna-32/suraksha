import express from 'express';
import {
  getStaffList,
  createStaff,
  toggleStaffStatus
} from '../controllers/staffController.js';
import { protect, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Staff management restricted to Admin only
router.get('/', protect, requireRole('admin'), getStaffList);
router.post('/', protect, requireRole('admin'), createStaff);
router.patch('/:id/toggle-status', protect, requireRole('admin'), toggleStaffStatus);

export default router;
