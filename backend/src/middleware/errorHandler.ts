import { Request, Response, NextFunction } from 'express';
import { env } from '../config/env';
import { sendError } from '../utils/response';

export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction) {
  if (env.nodeEnv !== 'test') {
    console.error(`[Error] ${err.name}: ${err.message}`);
  }

  if (err.message === 'Not allowed by CORS') {
    return sendError(res, 'CORS policy: Origin not allowed', 403);
  }

  return sendError(
    res,
    env.nodeEnv === 'production' ? 'Internal server error' : err.message || 'Internal server error',
    500
  );
}
