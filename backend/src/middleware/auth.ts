import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { UnauthorizedError } from '../utils/errors';
import { db } from '../config/db';
import { logger } from '../config/logger';

interface JWTPayload {
  userId: string;
  isGuest?: boolean;
}

export const requireAuth = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedError('Authentication token is missing');
    }

    const token = authHeader.split(' ')[1];
    let payload: JWTPayload;
    
    try {
      if (token.startsWith('token_')) {
        // Support development seed tokens
        const userId = token.replace('token_', '');
        payload = { userId };
      } else {
        payload = jwt.verify(
          token,
          process.env.JWT_SECRET || 'blostem_default_super_secure_jwt_token_secret_2026'
        ) as JWTPayload;
      }
    } catch (err) {
      logger.security('JWT verification failed', { token });
      throw new UnauthorizedError('Authentication token is invalid or expired');
    }

    // Query user details from PostgreSQL database
    const userResult = await db.query(
      'SELECT id, name, pan, mobile, dob, email FROM user_details WHERE id = $1',
      [payload.userId]
    );

    if (userResult.rows.length === 0) {
      throw new UnauthorizedError('User account not found');
    }

    const dbUser = userResult.rows[0];

    req.user = {
      id: dbUser.id,
      name: dbUser.name,
      pan: dbUser.pan,
      mobile: dbUser.mobile,
      dob: dbUser.dob,
      email: dbUser.email,
      isGuest: !!payload.isGuest
    };

    next();
  } catch (error) {
    next(error);
  }
};

export const optionalAuth = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next(); // Continue anonymously
    }

    const token = authHeader.split(' ')[1];
    let payload: JWTPayload;
    
    try {
      if (token.startsWith('token_')) {
        const userId = token.replace('token_', '');
        payload = { userId };
      } else {
        payload = jwt.verify(
          token,
          process.env.JWT_SECRET || 'blostem_default_super_secure_jwt_token_secret_2026'
        ) as JWTPayload;
      }
      
      const userResult = await db.query(
        'SELECT id, name, pan, mobile, dob, email FROM user_details WHERE id = $1',
        [payload.userId]
      );

      if (userResult.rows.length > 0) {
        const dbUser = userResult.rows[0];
        req.user = {
          id: dbUser.id,
          name: dbUser.name,
          pan: dbUser.pan,
          mobile: dbUser.mobile,
          dob: dbUser.dob,
          email: dbUser.email,
          isGuest: !!payload.isGuest
        };
      }
    } catch (err) {
      logger.debug('Optional JWT authentication bypass', { message: (err as Error).message });
    }

    next();
  } catch (error) {
    next(error);
  }
};
