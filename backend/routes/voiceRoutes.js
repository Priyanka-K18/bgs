import express from 'express';
import { saveVoiceMessage } from '../controllers/voiceController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, saveVoiceMessage);

export default router;
