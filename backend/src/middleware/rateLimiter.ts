import rateLimit from 'express-rate-limit';
import { Request, Response } from 'express';
import { logger } from '../utils/logger';

const shouldSkip = () =>
  process.env.NODE_ENV === 'test' && process.env.ENABLE_RATE_LIMIT_TEST !== 'true';

const createHandler = (category: string, message: string) => {
  return (req: Request, res: Response) => {
    logger.warn(message, {
      category,
      ip: req.ip,
      path: req.originalUrl,
      requestId: (req as any).requestId,
    });
    res.status(429).json({
      success: false,
      code: 'RATE_LIMIT_EXCEEDED',
      message,
    });
  };
};

export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 500,
  standardHeaders: true,
  legacyHeaders: false,
  skip: shouldSkip,
  handler: createHandler('API_RATE_LIMIT', 'Too many requests from this IP, please try again after 15 minutes.'),
});

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: Number(process.env.AUTH_RATE_LIMIT_MAX || 25),
  standardHeaders: true,
  legacyHeaders: false,
  skip: shouldSkip,
  handler: createHandler('AUTH_RATE_LIMIT', 'Too many authentication attempts. Please wait 15 minutes before retrying.'),
});

export const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  skip: shouldSkip,
  handler: createHandler('AI_RATE_LIMIT', 'AI Copilot query quota exceeded for this window. Please wait a few minutes.'),
});

export const writeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  skip: shouldSkip,
  handler: createHandler('WRITE_RATE_LIMIT', 'Too many write operations submitted. Please slow down and try again.'),
});
