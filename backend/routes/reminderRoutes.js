import express from 'express';
import { getReminders, createReminder, markTaken } from '../controllers/reminderController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', protect, getReminders);
router.post('/', protect, createReminder);
router.put('/:id/take', protect, markTaken);

export default router;
