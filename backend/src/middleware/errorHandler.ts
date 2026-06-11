import type { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/errors';
import { logger } from '../config/logger';

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const isProduction = process.env.NODE_ENV === 'production';

  if (err instanceof AppError) {
    logger.error(`AppError: ${err.message}`, {
      statusCode: err.statusCode,
      errorCode: err.errorCode,
      url: req.originalUrl,
      method: req.method,
      stack: isProduction ? undefined : err.stack
    });

    return res.status(err.statusCode).json({
      success: false,
      error: {
        message: err.message,
        code: err.errorCode || 'INTERNAL_ERROR',
        details: (err as any).details || undefined
      }
    });
  }

  // Handle system or unexpected errors
  logger.error(`Unhandled Exception: ${err.message}`, {
    url: req.originalUrl,
    method: req.method,
    stack: err.stack
  });

  res.status(500).json({
    success: false,
    error: {
      message: isProduction ? 'An unexpected server error occurred' : err.message,
      code: 'INTERNAL_SERVER_ERROR'
    }
  });
};
