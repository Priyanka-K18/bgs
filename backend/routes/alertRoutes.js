import express from 'express';
import { triggerAlert, getAlerts, triggerEmergency } from '../controllers/alertController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, triggerAlert);
router.get('/', protect, getAlerts);
router.post('/emergency', protect, triggerEmergency);

export default router;
