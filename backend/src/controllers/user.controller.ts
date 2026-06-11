import type { Request, Response, NextFunction } from 'express';
import { portfolioRepository } from '../repositories/portfolio.repository';
import { auditService } from '../services/audit.service';

export class UserController {
  async getProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const user = req.user!;
      
      await auditService.log({
        user_id: user.id,
        action: 'PROFILE_VIEW',
        ip_address: req.ip,
        user_agent: req.headers['user-agent'],
        details: { email: user.email }
      });

      res.status(200).json({
        success: true,
        user
      });
    } catch (error) {
      next(error);
    }
  }

  async getDashboard(req: Request, res: Response, next: NextFunction) {
    try {
      const user = req.user!;
      const summary = await portfolioRepository.getSummaryByUserId(user.id);
      const holdings = await portfolioRepository.findByUserId(user.id);
      
      // Limit to 4 recent holdings for dashboard overview
      const recentHoldings = holdings.slice(0, 4);

      await auditService.log({
        user_id: user.id,
        action: 'DASHBOARD_VIEW',
        ip_address: req.ip,
        user_agent: req.headers['user-agent']
      });

      res.status(200).json({
        success: true,
        summary,
        recentHoldings
      });
    } catch (error) {
      next(error);
    }
  }

  async getPortfolio(req: Request, res: Response, next: NextFunction) {
    try {
      const user = req.user!;
      const holdings = await portfolioRepository.findByUserId(user.id);

      await auditService.log({
        user_id: user.id,
        action: 'PORTFOLIO_VIEW',
        ip_address: req.ip,
        user_agent: req.headers['user-agent']
      });

      res.status(200).json({
        success: true,
        holdings
      });
    } catch (error) {
      next(error);
    }
  }

  async getMaturityAlerts(req: Request, res: Response, next: NextFunction) {
    try {
      const user = req.user!;
      const upcoming = await portfolioRepository.findUpcomingMaturityByUserId(user.id);

      await auditService.log({
        user_id: user.id,
        action: 'MATURITY_VIEW',
        ip_address: req.ip,
        user_agent: req.headers['user-agent'],
        details: { alertCount: upcoming.length }
      });

      res.status(200).json({
        success: true,
        upcoming
      });
    } catch (error) {
      next(error);
    }
  }
}
export const userController = new UserController();
