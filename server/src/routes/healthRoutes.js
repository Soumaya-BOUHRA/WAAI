
import { Router } from 'express';
import { connectDB, getDbStatus } from '../config/db.js';

const router = Router();

router.get('/', async (_req, res) => {
  try {
    await connectDB();

    return res.status(200).json({
      success: true,
      data: {
        status: 'ok',
        service: 'waai-api',
        db: getDbStatus(),
        uptime: Math.round(process.uptime()),
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('[WAAI] Health check MongoDB failed:', error.message);

    return res.status(503).json({
      success: false,
      data: {
        status: 'degraded',
        service: 'waai-api',
        db: getDbStatus(),
        timestamp: new Date().toISOString(),
      },
    });
  }
});

export default router;
