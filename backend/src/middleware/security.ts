import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import type { Request, Response, NextFunction } from 'express';
import { BadRequestError } from '../utils/errors';
import { logger } from '../config/logger';

// Rate Limiter: Standard DDoS mitigation
export const globalRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 300, // limit each IP to 300 requests per windowMs
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      message: 'Too many requests from this IP. Please try again after 15 minutes.',
      code: 'RATE_LIMIT_EXCEEDED'
    }
  }
});

// Chat-specific Rate Limiter: Prevent abuse of chatbot engine
export const chatRateLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 30, // limit each IP to 30 chat queries per minute
  message: {
    success: false,
    error: {
      message: 'Too many chat requests. Please pace your inputs.',
      code: 'CHAT_LIMIT_EXCEEDED'
    }
  }
});

// SQL Injection and XSS detection patterns
const SQL_PATTERNS = [
  /(\bselect\b|\binsert\b|\bupdate\b|\bdelete\b|\bdrop\b|\bunion\b|\btruncate\b)\s/i,
  /--/,
  /['"]\s*or\s*['"]?\d+['"]?\s*=\s*['"]?\s*\d+/i,
  /['"]\s*and\s*['"]?\d+['"]?\s*=\s*['"]?\s*\d+/i
];

const XSS_PATTERNS = [
  /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
  /src\s*=\s*['"]?javascript:/gi,
  /onload\s*=/gi,
  /onerror\s*=/gi
];

const sanitizeValue = (value: any): any => {
  if (typeof value === 'string') {
    // Check for SQL injection
    for (const pattern of SQL_PATTERNS) {
      if (pattern.test(value)) {
        logger.security(`Potential SQL Injection blocked: "${value}"`);
        throw new BadRequestError('Potential malicious query detected', 'SECURITY_BLOCK');
      }
    }

    // Check for XSS
    for (const pattern of XSS_PATTERNS) {
      if (pattern.test(value)) {
        logger.security(`Potential XSS payload blocked: "${value}"`);
        throw new BadRequestError('Potential script injection detected', 'SECURITY_BLOCK');
      }
    }

    // Basic XSS cleanup: strip tags
    return value.replace(/<[^>]*>/g, '').trim();
  } else if (typeof value === 'object' && value !== null) {
    // Recursively sanitize objects
    const sanitizedObj: any = Array.isArray(value) ? [] : {};
    for (const key in value) {
      if (Object.prototype.hasOwnProperty.call(value, key)) {
        sanitizedObj[key] = sanitizeValue(value[key]);
      }
    }
    return sanitizedObj;
  }
  return value;
};

// Input Sanitization Middleware
export const sanitizeInput = (req: Request, res: Response, next: NextFunction) => {
  try {
    if (req.body) req.body = sanitizeValue(req.body);
    if (req.query) req.query = sanitizeValue(req.query);
    if (req.params) req.params = sanitizeValue(req.params);
    next();
  } catch (error) {
    next(error);
  }
};

// Expose Helmet for main Express app setup
export const helmetMiddleware = helmet();
