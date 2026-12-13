import express from 'express';
import {
  getDispatches,
  getDispatchById,
  createDispatch
} from '../controllers/dispatchController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, getDispatches);
router.get('/:id', protect, getDispatchById);
router.post('/', protect, createDispatch);

export default router;
