import { Router } from 'express';
import { prisma } from '../db/prisma';
import { sendSuccess, sendError } from '../utils/response';

const router = Router();

/**
 * @openapi
 * /api/v1/health:
 *   get:
 *     summary: Service and database health check
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: Service is healthy
 */
router.get('/', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return sendSuccess(res, {
      status: 'healthy',
      database: 'connected',
      timestamp: new Date().toISOString(),
    });
  } catch {
    return sendError(res, 'Database connectivity check failed', 503);
  }
});

export default router;
