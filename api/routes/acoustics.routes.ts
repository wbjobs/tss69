import { Router } from 'express';
import { handleCalculate } from '../controllers/acoustics.controller.js';

const router = Router();

router.post('/calculate', handleCalculate);

export default router;
