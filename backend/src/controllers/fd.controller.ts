import type { Request, Response, NextFunction } from 'express';
import { fdRepository } from '../repositories/fd.repository';
import { calculatorService } from '../services/calculator.service';
import { auditService } from '../services/audit.service';
import { NotFoundError, BadRequestError } from '../utils/errors';

export class FdController {
  async searchFds(req: Request, res: Response, next: NextFunction) {
    try {
      const { bankId, type, depositAmount, minRate, isSeniorCitizen, sortBy } = req.query;
      
      const filters = {
        bankId: bankId ? String(bankId) : undefined,
        type: type ? (String(type) as any) : undefined,
        depositAmount: depositAmount ? parseFloat(String(depositAmount)) : undefined,
        minRate: minRate ? parseFloat(String(minRate)) : undefined,
        isSeniorCitizen: isSeniorCitizen === 'true'
      };

      const products = await fdRepository.findAll(filters, sortBy ? String(sortBy) : undefined);

      await auditService.log({
        user_id: req.user?.id || null,
        action: 'SEARCH',
        ip_address: req.ip,
        user_agent: req.headers['user-agent'],
        details: { filters, resultsCount: products.length }
      });

      res.status(200).json({
        success: true,
        products
      });
    } catch (error) {
      next(error);
    }
  }

  async getFdDetails(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const product = await fdRepository.findById(id);
      
      if (!product) {
        throw new NotFoundError(`FD product with ID ${id} not found`);
      }

      await auditService.log({
        user_id: req.user?.id || null,
        action: 'FD_DETAILS',
        ip_address: req.ip,
        user_agent: req.headers['user-agent'],
        details: { fdId: id }
      });

      res.status(200).json({
        success: true,
        product
      });
    } catch (error) {
      next(error);
    }
  }

  async compareFds(req: Request, res: Response, next: NextFunction) {
    try {
      const { ids } = req.query;
      if (!ids) {
        throw new BadRequestError('Comma-separated FD IDs list is required');
      }

      const idList = String(ids).split(',').map(id => id.trim()).filter(Boolean);
      
      if (idList.length > 4) {
        throw new BadRequestError('You can compare a maximum of 4 FD options at a time');
      }

      const items = await Promise.all(idList.map(id => fdRepository.findById(id)));
      const comparedItems = items.filter(Boolean);

      await auditService.log({
        user_id: req.user?.id || null,
        action: 'COMPARE',
        ip_address: req.ip,
        user_agent: req.headers['user-agent'],
        details: { comparedIds: idList }
      });

      res.status(200).json({
        success: true,
        items: comparedItems
      });
    } catch (error) {
      next(error);
    }
  }

  async calculateYield(req: Request, res: Response, next: NextFunction) {
    try {
      const { amount, rate, tenureMonths, compoundingFrequency } = req.body;
      
      const calculation = calculatorService.calculateFdYield(
        amount,
        rate,
        tenureMonths,
        compoundingFrequency
      );

      await auditService.log({
        user_id: req.user?.id || null,
        action: 'CALCULATE',
        ip_address: req.ip,
        user_agent: req.headers['user-agent'],
        details: { amount, rate, tenureMonths, compoundingFrequency }
      });

      res.status(200).json({
        success: true,
        calculation
      });
    } catch (error) {
      next(error);
    }
  }
}
export const fdController = new FdController();
