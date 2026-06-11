import { db } from '../config/db';
import { cache } from '../config/redis';
import { logger } from '../config/logger';

export interface UserHoldingDTO {
  id: string;
  user_id: string;
  fd_number: string;
  bank_id: string;
  bank_name: string;
  amount: number;
  roi: number;
  start_date: string;
  maturity_date: string;
  status: 'ACTIVE' | 'MATURED' | 'MATURING_SOON';
  payout_type: 'MONTHLY' | 'QUARTERLY' | 'CUMULATIVE';
  tenure_months: number;
  interest_earned: number;
  maturity_amount: number;
}

export interface PortfolioSummary {
  totalInvestment: number;
  activeCount: number;
  maturingSoonCount: number;
  totalReturns: number;
  averageInterestRate: number;
  highestYieldFd: UserHoldingDTO | null;
}

export class PortfolioRepository {
  private getCacheKey(userId: string) {
    return `blostem:portfolio:${userId}`;
  }

  async findByUserId(userId: string): Promise<UserHoldingDTO[]> {
    const cached = await cache.get(this.getCacheKey(userId));
    if (cached) {
      logger.debug(`Cache hit for portfolio of user: ${userId}`);
      return JSON.parse(cached);
    }

    const result = await db.query(
      `SELECT id, user_id, fd_number, bank_id, bank_name, 
              amount::float as amount, roi::float as roi, 
              to_char(start_date, 'YYYY-MM-DD') as start_date, 
              to_char(maturity_date, 'YYYY-MM-DD') as maturity_date, 
              status, payout_type, tenure_months, 
              interest_earned::float as interest_earned, 
              maturity_amount::float as maturity_amount
       FROM user_holdings 
       WHERE user_id = $1
       ORDER BY maturity_date ASC`,
      [userId]
    );

    const holdings = result.rows;
    await cache.set(this.getCacheKey(userId), JSON.stringify(holdings), 300); // Cache for 5 mins
    return holdings;
  }

  async createHolding(holding: UserHoldingDTO): Promise<UserHoldingDTO> {
    await db.query(
      `INSERT INTO user_holdings (
        id, user_id, fd_number, bank_id, bank_name, amount, roi, 
        start_date, maturity_date, status, payout_type, tenure_months, 
        interest_earned, maturity_amount
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`,
      [
        holding.id, holding.user_id, holding.fd_number, holding.bank_id, holding.bank_name,
        holding.amount, holding.roi, holding.start_date, holding.maturity_date, holding.status,
        holding.payout_type, holding.tenure_months, holding.interest_earned, holding.maturity_amount
      ]
    );

    // Invalidate user portfolio caches
    await cache.del(this.getCacheKey(holding.user_id));
    return holding;
  }

  async getSummaryByUserId(userId: string): Promise<PortfolioSummary> {
    const holdings = await this.findByUserId(userId);
    
    if (holdings.length === 0) {
      return {
        totalInvestment: 0,
        activeCount: 0,
        maturingSoonCount: 0,
        totalReturns: 0,
        averageInterestRate: 0,
        highestYieldFd: null
      };
    }

    const activeHoldings = holdings.filter(h => h.status !== 'MATURED');
    
    const totalInvestment = activeHoldings.reduce((sum, h) => sum + h.amount, 0);
    const totalReturns = activeHoldings.reduce((sum, h) => sum + h.interest_earned, 0);
    const activeCount = activeHoldings.length;
    
    // Maturing soon: status is MATURING_SOON or matures within 30 days
    const maturingSoonCount = activeHoldings.filter(h => {
      if (h.status === 'MATURING_SOON') return true;
      const daysToMaturity = Math.ceil((new Date(h.maturity_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
      return daysToMaturity > 0 && daysToMaturity <= 30;
    }).length;

    // Weighted average interest rate: SUM(amount * roi) / SUM(amount)
    let averageInterestRate = 0;
    if (totalInvestment > 0) {
      const sumProduct = activeHoldings.reduce((sum, h) => sum + (h.amount * h.roi), 0);
      averageInterestRate = Number((sumProduct / totalInvestment).toFixed(2));
    }

    // Find highest yield active FD
    let highestYieldFd: UserHoldingDTO | null = null;
    if (activeHoldings.length > 0) {
      highestYieldFd = activeHoldings.reduce((prev, current) => {
        return (prev.roi > current.roi) ? prev : current;
      });
    }

    return {
      totalInvestment,
      activeCount,
      maturingSoonCount,
      totalReturns,
      averageInterestRate,
      highestYieldFd
    };
  }

  async findUpcomingMaturityByUserId(userId: string): Promise<UserHoldingDTO[]> {
    const holdings = await this.findByUserId(userId);
    return holdings.filter(h => {
      if (h.status === 'MATURED') return false;
      const daysToMaturity = Math.ceil((new Date(h.maturity_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
      return daysToMaturity >= 0 && daysToMaturity <= 30;
    });
  }
}
export const portfolioRepository = new PortfolioRepository();
