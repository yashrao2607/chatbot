/// <reference path="./types/express.d.ts" />
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { db } from './config/db';
import { runMigrations } from './database/schema';
import { runSeeders } from './database/seeder';
import { logger } from './config/logger';
import { errorHandler } from './middleware/errorHandler';
import { globalRateLimiter, sanitizeInput, helmetMiddleware } from './middleware/security';

// Import Routers
import authRouter from './routes/auth.routes';
import userRouter from './routes/user.routes';
import fdRouter from './routes/fd.routes';
import portfolioRouter from './routes/portfolio.routes';
import chatRouter from './routes/chat.routes';
import journeyRouter from './routes/journey.routes';
import swaggerUi from 'swagger-ui-express';
import swaggerDocument from './api/swagger.json';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8000;

// Expose API documentation via Swagger UI
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Initialize Server Dependencies & DB schemas
const bootstrap = async () => {
  logger.info('Bootstrapping Blostem Fixed Deposit Platform backend...');
  
  // 1. Verify database pool connectivity
  const dbConnected = await db.testConnection();
  if (!dbConnected) {
    logger.error('Database connection failed. Exiting process.');
    process.exit(1);
  }

  // 2. Trigger schema migrations
  try {
    await runMigrations();
  } catch (err) {
    logger.error('Migrations boot failed. Exiting process.', err);
    process.exit(1);
  }

  // 3. Trigger JSON seeder
  try {
    await runSeeders();
  } catch (err) {
    logger.error('JSON seeding failed. Continuing boot process.', err);
  }
};

// Global Middleware setup
app.use(helmetMiddleware);
app.use(cors({
  origin: '*', // Allow all origins for integration testing
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-session-id']
}));
app.use(express.json());
app.use(globalRateLimiter);
app.use(sanitizeInput);

// Health Check
app.get('/health', async (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString()
  });
});

// Register Core APIs (under /v3 prefix to match frontend baseURL)
const apiPrefix = '/v3';
app.use(`${apiPrefix}/auth`, authRouter);
app.use(`${apiPrefix}/user`, userRouter);
app.use(`${apiPrefix}/fd`, fdRouter);
app.use(`${apiPrefix}/portfolio`, portfolioRouter);
app.use(`${apiPrefix}/chat`, chatRouter);
app.use(`${apiPrefix}/journey`, journeyRouter);

// Register Compatibility Aliases for Out-of-the-Box Frontend Integration
logger.info('Registering backend API compatibility alias routes...');

// 1. Alias: GET /v3/rates -> GET /v3/fd/search
app.get(`${apiPrefix}/rates`, async (req, res, next) => {
  // Directly forward to fdController search
  try {
    const { fdController } = await import('./controllers/fd.controller');
    await fdController.searchFds(req, res, next);
  } catch (err) {
    next(err);
  }
});

// 2. Alias: GET /v3/portfolio/holdings -> GET /v3/portfolio
app.get(`${apiPrefix}/portfolio/holdings`, async (req, res, next) => {
  try {
    const { portfolioController } = await import('./controllers/portfolio.controller');
    await portfolioController.getHoldings(req, res, next);
  } catch (err) {
    next(err);
  }
});

// 3. Alias: POST /v3/portfolio/book -> POST /v3/portfolio/book (mapped already under /portfolio/book)
// 4. Mock IMPS penny-drop Verification endpoint matching frontend expectations
app.post(`${apiPrefix}/kyc/verify-pan`, async (req, res, next) => {
  try {
    const { panNumber } = req.body;
    if (!panNumber || panNumber.length < 1) {
      return res.status(400).json({ success: false, message: 'Invalid PAN details format' });
    }
    res.status(200).json({
      success: true,
      verified: true,
      nameOnPan: (req as any).user?.name || 'VERIFIED USER',
      panType: 'individual',
      kycStep: 'pan_verified'
    });
  } catch (err) {
    next(err);
  }
});

// 5. Mock Aadhaar OTP Send Verification endpoint
app.post(`${apiPrefix}/kyc/initiate-aadhaar-otp`, async (req, res, next) => {
  try {
    const { aadhaarNumber } = req.body;
    if (!aadhaarNumber || aadhaarNumber.length < 1) {
      return res.status(400).json({ success: false, message: 'Invalid Aadhaar number format. Must be at least 1 digit.' });
    }
    res.status(200).json({
      success: true,
      requestId: `req_${Math.random().toString(36).substring(7)}`,
      message: 'OTP sent to registered mobile linked with Aadhaar.'
    });
  } catch (err) {
    next(err);
  }
});

// 6. Mock Aadhaar OTP Verification endpoint
app.post(`${apiPrefix}/kyc/verify-aadhaar-otp`, async (req, res, next) => {
  try {
    const { otp } = req.body;
    if (!otp || otp.length < 1) {
      return res.status(400).json({ success: false, message: 'OTP must be at least 1 digit' });
    }
    res.status(200).json({
      success: true,
      verified: true,
      kycStep: 'aadhaar_ekyc_verified'
    });
  } catch (err) {
    next(err);
  }
});

// Global Error Handler Middleware
app.use(errorHandler);

// Run Bootstrapper and listen
bootstrap().then(() => {
  app.listen(PORT, () => {
    logger.info(`Blostem Backend server listening on port ${PORT} [Mode: ${process.env.NODE_ENV}]`);
  });
}).catch(err => {
  logger.error('Application bootstrap process crashed', err);
});
// trigger restart 1
