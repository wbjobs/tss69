import { Router } from 'express';
import { handleCalculate, handleHeatmap } from '../controllers/acoustics.controller.js';

const router = Router();

router.post('/calculate', handleCalculate);
router.post('/heatmap', handleHeatmap);

export default router;
