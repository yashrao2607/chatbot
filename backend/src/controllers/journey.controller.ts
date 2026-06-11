import type { Request, Response, NextFunction } from 'express';
import { journeyService } from '../services/journey.service';
import { auditService } from '../services/audit.service';

export class JourneyController {
  async startJourney(req: Request, res: Response, next: NextFunction) {
    try {
      const user = req.user!;
      const { currentPage, journeyState } = req.body;

      const journey = await journeyService.trackTransition(
        user.id,
        currentPage,
        journeyState,
        0,
        false
      );

      await auditService.log({
        user_id: user.id,
        action: 'JOURNEY_START',
        ip_address: req.ip,
        user_agent: req.headers['user-agent'],
        details: { currentPage, journeyState }
      });

      res.status(200).json({
        success: true,
        journey
      });
    } catch (error) {
      next(error);
    }
  }

  async updateJourney(req: Request, res: Response, next: NextFunction) {
    try {
      const user = req.user!;
      const { currentPage, journeyState, timeSpentDelta, completed } = req.body;

      const journey = await journeyService.trackTransition(
        user.id,
        currentPage,
        journeyState,
        timeSpentDelta || 0,
        completed || false
      );

      await auditService.log({
        user_id: user.id,
        action: 'JOURNEY_UPDATE',
        ip_address: req.ip,
        user_agent: req.headers['user-agent'],
        details: { currentPage, journeyState, timeSpentDelta, completed }
      });

      res.status(200).json({
        success: true,
        journey
      });
    } catch (error) {
      next(error);
    }
  }

  async getCurrentJourney(req: Request, res: Response, next: NextFunction) {
    try {
      const user = req.user!;
      const journey = await journeyService.getActiveJourney(user.id);

      res.status(200).json({
        success: true,
        journey
      });
    } catch (error) {
      next(error);
    }
  }
}
export const journeyController = new JourneyController();
