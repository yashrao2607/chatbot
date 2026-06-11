import type { Request, Response, NextFunction } from 'express';
import { userRepository } from '../repositories/user.repository';
import { portfolioRepository } from '../repositories/portfolio.repository';
import { auditService } from '../services/audit.service';
import { NotFoundError, BadRequestError } from '../utils/errors';
import jwt from 'jsonwebtoken';
import { logger } from '../config/logger';

export class AuthController {
  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const { mobile, pan } = req.body;

      const user = await userRepository.findByMobileAndPan(mobile, pan);
      if (!user) {
        // Log failed attempt in security logs
        await auditService.log({
          user_id: null,
          action: 'LOGIN_FAILED',
          ip_address: req.ip,
          user_agent: req.headers['user-agent'],
          details: { mobile, pan: pan.substring(0, 4) + '******' }
        });
        throw new NotFoundError('User details not found. Initiating guest registration.', 'USER_NOT_FOUND');
      }

      // Generate frontend-compatible tokens (format: token_[userId])
      const accessToken = `token_${user.id}`;
      const refreshToken = `refresh_${user.id}`;

      await auditService.log({
        user_id: user.id,
        action: 'LOGIN',
        ip_address: req.ip,
        user_agent: req.headers['user-agent']
      });

      res.status(200).json({
        success: true,
        user,
        accessToken,
        refreshToken
      });
    } catch (error) {
      next(error);
    }
  }

  async register(req: Request, res: Response, next: NextFunction) {
    try {
      const { name, pan, mobile, dob, email } = req.body;

      let user = await userRepository.findByMobileAndPan(mobile, pan);
      
      if (user) {
        const accessToken = `token_${user.id}`;
        const refreshToken = `refresh_${user.id}`;
        return res.status(200).json({
          success: true,
          user,
          accessToken,
          refreshToken
        });
      }

      // Create new user details
      const userId = `user_${Date.now()}`;
      user = await userRepository.create({
        id: userId,
        name: name.toUpperCase(),
        pan: pan.toUpperCase(),
        mobile,
        dob,
        email
      });

      // Generate tokens
      const accessToken = `token_${user.id}`;
      const refreshToken = `refresh_${user.id}`;

      await auditService.log({
        user_id: user.id,
        action: 'REGISTER',
        ip_address: req.ip,
        user_agent: req.headers['user-agent'],
        details: { email }
      });

      res.status(201).json({
        success: true,
        user,
        accessToken,
        refreshToken
      });
    } catch (error) {
      next(error);
    }
  }

  async refreshToken(req: Request, res: Response, next: NextFunction) {
    try {
      const { refresh } = req.body;
      if (!refresh || !refresh.startsWith('refresh_')) {
        throw new BadRequestError('Invalid refresh token format');
      }

      const userId = refresh.replace('refresh_', '');
      const user = await userRepository.findById(userId);
      
      if (!user) {
        throw new NotFoundError('User not found');
      }

      res.status(200).json({
        success: true,
        accessToken: `token_${userId}`,
        refreshToken: refresh
      });
    } catch (error) {
      next(error);
    }
  }
}
export const authController = new AuthController();
