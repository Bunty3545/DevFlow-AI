import { Request, Response, NextFunction } from 'express';
import { config } from '../config/config';
import { logger, TracedRequest } from '../utils/logger';

export const notFoundHandler = (req: TracedRequest, res: Response): void => {
  res.status(404).json({
    success: false,
    code: 'NOT_FOUND',
    message: `Route ${req.method} ${req.originalUrl} does not exist.`,
    requestId: req.requestId,
  });
};

export const errorHandler = (
  err: any,
  req: TracedRequest,
  res: Response,
  _next: NextFunction
): void => {
  const statusCode = err.statusCode || (res.statusCode && res.statusCode !== 200 ? res.statusCode : 500);

  logger.error(err.message || 'Unhandled server error', {
    category: 'UNHANDLED_ERROR',
    statusCode,
    path: req.originalUrl,
    method: req.method,
    requestId: req.requestId,
    stack: config.isProd ? undefined : err.stack,
  });

  const safeMessage =
    config.isProd && statusCode >= 500
      ? 'An unexpected internal error occurred. Please try again or contact the system administrator.'
      : err.message || 'Internal Server Error';

  res.status(statusCode).json({
    success: false,
    code: err.code || (statusCode >= 500 ? 'INTERNAL_ERROR' : 'REQUEST_ERROR'),
    message: safeMessage,
    requestId: req.requestId,
    ...(config.isProd ? {} : { stack: err.stack }),
  });
};
