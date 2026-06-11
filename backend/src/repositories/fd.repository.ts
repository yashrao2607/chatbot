import { db } from '../config/db';
import { cache } from '../config/redis';
import { logger } from '../config/logger';

export interface FDProductDTO {
  id: string;
  name: string;
  min_amount: number;
  max_amount: number;
  type: 'BANK' | 'NBFC';
  rates_range: string;
  tenures_range: string;
  ratings: any[];
  about: string;
  key_points: string[];
  faqs: any[];
  tenure_mappings: any[];
  logo: string;
  senior_citizen_benefit: string;
  premature_withdrawal: string;
  taxability: string;
}

export interface FDSearchFilters {
  bankId?: string;
  type?: 'all' | 'BANK' | 'NBFC';
  depositAmount?: number;
  minRate?: number;
  isSeniorCitizen?: boolean;
}

export class FdRepository {
  private cacheKey = 'blostem:fd_products:all';
  private cacheTTL = 3600; // 1 Hour

  async findById(id: string): Promise<FDProductDTO | null> {
    const cached = await cache.get(`blostem:fd_products:${id}`);
    if (cached) {
      logger.debug(`Cache hit for FD product ID: ${id}`);
      return JSON.parse(cached);
    }

    const result = await db.query(
      `SELECT id, name, min_amount::float as min_amount, max_amount::float as max_amount, 
              type, rates_range, tenures_range, ratings, about, key_points, 
              faqs, tenure_mappings, logo, senior_citizen_benefit, 
              premature_withdrawal, taxability
       FROM fixed_deposits 
       WHERE id = $1`,
      [id]
    );

    const product = result.rows[0] || null;
    if (product) {
      await cache.set(`blostem:fd_products:${id}`, JSON.stringify(product), this.cacheTTL);
    }
    return product;
  }

  async findAll(filters: FDSearchFilters = {}, sortBy = 'rate_desc'): Promise<FDProductDTO[]> {
    let products: FDProductDTO[] = [];
    
    // Attempt Redis cache read
    const cached = await cache.get(this.cacheKey);
    if (cached) {
      logger.debug('Cache hit for all FD products');
      products = JSON.parse(cached);
    } else {
      logger.info('Cache miss for all FD products. Fetching from database.');
      const result = await db.query(
        `SELECT id, name, min_amount::float as min_amount, max_amount::float as max_amount, 
                type, rates_range, tenures_range, ratings, about, key_points, 
                faqs, tenure_mappings, logo, senior_citizen_benefit, 
                premature_withdrawal, taxability
         FROM fixed_deposits`
      );
      products = result.rows;
      await cache.set(this.cacheKey, JSON.stringify(products), this.cacheTTL);
    }

    // Apply filters in-memory (high performance for small lists)
    let filtered = products.filter(prod => {
      // 1. Bank ID
      if (filters.bankId && filters.bankId !== 'all' && prod.id !== filters.bankId) {
        return false;
      }
      // 2. Issuer Type
      if (filters.type && filters.type !== 'all' && prod.type !== filters.type) {
        return false;
      }
      // 3. Amount constraints
      if (filters.depositAmount) {
        if (filters.depositAmount < prod.min_amount || filters.depositAmount > prod.max_amount) {
          return false;
        }
      }
      // 4. Rate Filter
      if (filters.minRate) {
        const rates = prod.rates_range.replace(/%/g, '').split('-').map(Number);
        const maxRate = Math.max(...rates);
        const rateToCheck = filters.isSeniorCitizen ? maxRate + 0.5 : maxRate;
        if (rateToCheck < filters.minRate) {
          return false;
        }
      }
      return true;
    });

    // Apply Sorting
    filtered.sort((a, b) => {
      const aRates = a.rates_range.replace(/%/g, '').split('-').map(Number);
      const bRates = b.rates_range.replace(/%/g, '').split('-').map(Number);
      const aMax = Math.max(...aRates);
      const bMax = Math.max(...bRates);

      const aRate = filters.isSeniorCitizen ? aMax + 0.50 : aMax;
      const bRate = filters.isSeniorCitizen ? bMax + 0.50 : bMax;

      if (sortBy === 'rate_desc') return bRate - aRate;
      if (sortBy === 'rate_asc') return aRate - bRate;
      return 0;
    });

    return filtered;
  }

  async invalidateCache(): Promise<void> {
    await cache.del(this.cacheKey);
    logger.info('FD Products cache invalidated');
  }
}
export const fdRepository = new FdRepository();
