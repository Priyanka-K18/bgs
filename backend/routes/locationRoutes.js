import express from 'express';
import { updateLocation } from '../controllers/locationController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, updateLocation);

export default router;
