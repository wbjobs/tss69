import type { Request, Response } from 'express';
import { calculateAcoustics } from '../services/acoustics.service.js';
import type { AcousticsRequest } from '../../shared/types.js';

export function handleCalculate(req: Request, res: Response): void {
  try {
    const body = req.body as AcousticsRequest;

    if (!body.source || !body.listener || !body.roomSize) {
      res.status(400).json({
        success: false,
        error: 'Missing required fields: source, listener, roomSize',
      });
      return;
    }

    if (!Array.isArray(body.walls)) {
      body.walls = [];
    }

    const result = calculateAcoustics(body);

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error('Acoustics calculation error:', error);
    res.status(500).json({
      success: false,
      error: 'Calculation failed',
    });
  }
}
