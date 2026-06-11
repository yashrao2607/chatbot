import type { Request, Response, NextFunction } from 'express';
import { portfolioRepository } from '../repositories/portfolio.repository';
import { fdRepository } from '../repositories/fd.repository';
import { auditService } from '../services/audit.service';
import { BadRequestError, NotFoundError } from '../utils/errors';

export class PortfolioController {
  async getSummary(req: Request, res: Response, next: NextFunction) {
    try {
      const user = req.user!;
      const summary = await portfolioRepository.getSummaryByUserId(user.id);
      
      res.status(200).json({
        success: true,
        summary
      });
    } catch (error) {
      next(error);
    }
  }

  async getHoldings(req: Request, res: Response, next: NextFunction) {
    try {
      const user = req.user!;
      const holdings = await portfolioRepository.findByUserId(user.id);

      res.status(200).json({
        success: true,
        holdings
      });
    } catch (error) {
      next(error);
    }
  }

  async getUpcomingMaturity(req: Request, res: Response, next: NextFunction) {
    try {
      const user = req.user!;
      const upcoming = await portfolioRepository.findUpcomingMaturityByUserId(user.id);

      res.status(200).json({
        success: true,
        upcoming
      });
    } catch (error) {
      next(error);
    }
  }

  async bookFd(req: Request, res: Response, next: NextFunction) {
    try {
      const user = req.user!;
      const { 
        bankId, amount, tenureDays, payoutType, roi,
        nomineeName, nomineeRelation, nomineeDob, accountNo, ifsc 
      } = req.body;

      // 1. Fetch bank product details
      const bank = await fdRepository.findById(bankId);
      if (!bank) {
        throw new NotFoundError(`FD bank issuer with ID ${bankId} not found`);
      }

      // 2. Compute Yield interest
      const tenureYears = tenureDays / 365;
      const interestEarned = Math.round(amount * (roi / 100) * tenureYears);
      const maturityAmount = amount + interestEarned;
      const tenureMonths = Math.round(tenureDays / 30);

      // 3. Construct holding object
      const prefix = bankId.substring(0, 3).toUpperCase();
      const randNo = Math.floor(1000000 + Math.random() * 9000000);
      const fdNumber = `FD-${prefix}-${randNo}`;
      const holdingId = `fd_${Date.now()}`;

      const startDate = new Date().toISOString().split('T')[0];
      const maturityDate = new Date(Date.now() + tenureDays * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

      const newHolding = await portfolioRepository.createHolding({
        id: holdingId,
        user_id: user.id,
        fd_number: fdNumber,
        bank_id: bankId,
        bank_name: bank.name,
        amount,
        roi,
        start_date: startDate,
        maturity_date: maturityDate,
        status: 'ACTIVE',
        payout_type: payoutType,
        tenure_months: tenureMonths,
        interest_earned: interestEarned,
        maturity_amount: maturityAmount
      });

      // 4. Log booking transaction in Audit Log
      await auditService.log({
        user_id: user.id,
        action: 'BOOK_FD',
        ip_address: req.ip,
        user_agent: req.headers['user-agent'],
        details: {
          holdingId,
          fdNumber,
          bankName: bank.name,
          amount,
          nominee: { nomineeName, nomineeRelation, nomineeDob },
          payment: { accountNo, ifsc }
        }
      });

      res.status(201).json({
        success: true,
        message: 'Fixed deposit booked successfully',
        holding: newHolding
      });
    } catch (error) {
      next(error);
    }
  }
}
export const portfolioController = new PortfolioController();
