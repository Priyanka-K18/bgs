import express from 'express';
import { submitAssessment, getAssessments } from '../controllers/assessmentController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, submitAssessment);
router.get('/', protect, getAssessments);

export default router;
