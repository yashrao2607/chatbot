import winston from 'winston';
import path from 'path';
import fs from 'fs';

const logDir = path.join(process.cwd(), 'logs');

// Ensure log directory exists
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir);
}

const { combine, timestamp, printf, colorize } = winston.format;

const logFormat = printf(({ level, message, timestamp, ...metadata }) => {
  let msg = `${timestamp} [${level}]: ${message}`;
  if (Object.keys(metadata).length > 0) {
    msg += ` ${JSON.stringify(metadata)}`;
  }
  return msg;
});

// Create separate log files for different concerns
const loggers = {
  application: winston.createLogger({
    level: 'info',
    format: combine(timestamp({ format: 'YYYY-MM-DD HH:mm:ss.SSS' }), logFormat),
    transports: [
      new winston.transports.File({ filename: path.join(logDir, 'application.log') })
    ]
  }),
  error: winston.createLogger({
    level: 'error',
    format: combine(timestamp({ format: 'YYYY-MM-DD HH:mm:ss.SSS' }), logFormat),
    transports: [
      new winston.transports.File({ filename: path.join(logDir, 'error.log'), level: 'error' })
    ]
  }),
  security: winston.createLogger({
    level: 'warn',
    format: combine(timestamp({ format: 'YYYY-MM-DD HH:mm:ss.SSS' }), logFormat),
    transports: [
      new winston.transports.File({ filename: path.join(logDir, 'security.log') })
    ]
  }),
  audit: winston.createLogger({
    level: 'info',
    format: combine(timestamp({ format: 'YYYY-MM-DD HH:mm:ss.SSS' }), logFormat),
    transports: [
      new winston.transports.File({ filename: path.join(logDir, 'audit.log') })
    ]
  })
};

// Console logger for development
if (process.env.NODE_ENV !== 'production') {
  const devFormat = combine(
    colorize(),
    timestamp({ format: 'YYYY-MM-DD HH:mm:ss.SSS' }),
    logFormat
  );
  
  Object.values(loggers).forEach(logger => {
    logger.add(new winston.transports.Console({
      format: devFormat
    }));
  });
}

// Wrapper services for easy access
export const logger = {
  info: (message: string, meta?: any) => loggers.application.info(message, meta),
  warn: (message: string, meta?: any) => loggers.application.warn(message, meta),
  debug: (message: string, meta?: any) => loggers.application.debug(message, meta),
  error: (message: string, error?: any) => {
    const meta = error instanceof Error ? { stack: error.stack, message: error.message } : error;
    loggers.error.error(message, meta);
    loggers.application.error(message, meta);
  },
  security: (message: string, meta?: any) => {
    loggers.security.warn(message, meta);
    loggers.application.info(`[SECURITY] ${message}`, meta);
  },
  audit: (message: string, meta?: any) => {
    loggers.audit.info(message, meta);
    loggers.application.info(`[AUDIT] ${message}`, meta);
  }
};
