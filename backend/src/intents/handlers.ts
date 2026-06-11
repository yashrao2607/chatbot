import { fdRepository } from '../repositories/fd.repository';
import { portfolioRepository } from '../repositories/portfolio.repository';
import { calculatorService } from '../services/calculator.service';
import { db } from '../config/db';
import type { ExtractedEntities } from './detector';
import { logger } from '../config/logger';

export interface HandlerResponse {
  message: string;
  widget?: 'FD_LIST' | 'FD_COMPARE' | 'FD_CALCULATOR' | 'PORTFOLIO' | 'KYC_FORM' | 'MATURITY_TIMELINE' | 'HELP';
  data?: any;
}

export class IntentHandlers {
  async handle(intent: string, entities: ExtractedEntities, userId?: string): Promise<HandlerResponse> {
    logger.info(`Routing intent handler for: ${intent}`);
    
    switch (intent) {
      case 'FD_SEARCH':
        return this.handleFdSearch(entities);
      
      case 'FD_COMPARE':
        return this.handleFdCompare(entities);
      
      case 'FD_CALCULATOR':
        return this.handleFdCalculator(entities);
      
      case 'FD_DETAILS':
        return this.handleFdDetails(entities);

      case 'PORTFOLIO_DETAILS':
        return this.handlePortfolioDetails(userId);

      case 'ACTIVE_FDS':
        return this.handleActiveFds(userId);

      case 'MATURED_FDS':
        return this.handleMaturedFds(userId);

      case 'MATURITY_TRACKER':
      case 'UPCOMING_MATURITY':
        return this.handleMaturityTracker(userId);

      case 'TOTAL_INVESTMENT':
        return this.handleTotalInvestment(userId);

      case 'TOTAL_RETURNS':
        return this.handleTotalReturns(userId);

      case 'FD_INTEREST_RATE':
      case 'BANK_INFORMATION':
        return this.handleBankRates(entities);

      case 'FAQ':
        return this.handleFaqLookup(entities);

      case 'HELP':
      default:
        return this.handleHelp();
    }
  }

  private async handleFdSearch(entities: ExtractedEntities): Promise<HandlerResponse> {
    const products = await fdRepository.findAll({
      type: entities.frequency ? 'all' : undefined,
      depositAmount: entities.amount
    });

    const optionsStr = products.slice(0, 3).map(p => `• ${p.name}: ${p.rates_range} (Min: ₹${p.min_amount.toLocaleString()})`).join('\n');
    
    return {
      message: `Here are the top Fixed Deposit rates matching your search:\n\n${optionsStr}\n\nSelect a deposit to view details or proceed to booking.`,
      widget: 'FD_LIST',
      data: { products }
    };
  }

  private async handleFdCompare(entities: ExtractedEntities): Promise<HandlerResponse> {
    const bankIds = entities.banks || [];
    
    if (bankIds.length < 2) {
      // Return default top FDs comparison if not specified
      const all = await fdRepository.findAll();
      const compareIds = all.slice(0, 3).map(p => p.id);
      const compareProducts = all.slice(0, 3);
      return {
        message: `I will compare the top Fixed Deposits (Unity SFB, Suryoday SFB, and IndusInd Bank) side by side for you.`,
        widget: 'FD_COMPARE',
        data: { items: compareProducts }
      };
    }

    const items = await Promise.all(
      bankIds.slice(0, 4).map(id => fdRepository.findById(id))
    );
    const validItems = items.filter(Boolean);

    return {
      message: `Comparing ${validItems.map(p => p!.name).join(' vs ')} details side by side.`,
      widget: 'FD_COMPARE',
      data: { items: validItems }
    };
  }

  private handleFdCalculator(entities: ExtractedEntities): Promise<HandlerResponse> {
    const principal = entities.amount || 100000;
    const rate = entities.rate || 8.0;
    const tenure = entities.tenureMonths || 12;
    const freq = entities.frequency || 'CUMULATIVE';

    const calculation = calculatorService.calculateFdYield(principal, rate, tenure, freq);

    return Promise.resolve({
      message: `For an investment of ₹${principal.toLocaleString()} at ${rate}% interest for ${tenure} months (Compounding: ${freq}), your estimated interest is ₹${calculation.interestEarned.toLocaleString()} yielding a total maturity value of ₹${calculation.maturityAmount.toLocaleString()}.`,
      widget: 'FD_CALCULATOR',
      data: { calculation }
    });
  }

  private async handleFdDetails(entities: ExtractedEntities): Promise<HandlerResponse> {
    const bankId = entities.fdId;
    if (!bankId) {
      return {
        message: "Which bank FD details would you like to see? (e.g., 'Show details for Unity Small Finance Bank')."
      };
    }

    const prod = await fdRepository.findById(bankId);
    if (!prod) {
      return {
        message: `Sorry, I couldn't find details for that bank.`
      };
    }

    return {
      message: `*${prod.name} FD Details*\n\n• **Interest Rates**: ${prod.rates_range}\n• **Safety Rating**: ${prod.ratings.map(r => r.text).join(', ') || 'RBI Regulated'}\n• **Lock-In period**: ${prod.premature_withdrawal}\n• **Key Feature**: ${prod.key_points[0] || 'High Yield'}\n\nWould you like me to calculate returns or open a deposit?`,
      data: { product: prod }
    };
  }

  private async handlePortfolioDetails(userId?: string): Promise<HandlerResponse> {
    if (!userId) {
      return {
        message: "Please log in to view your portfolio details. Enter your Mobile and PAN to log in, or fill in registration details if you are new.",
        widget: 'KYC_FORM'
      };
    }

    const summary = await portfolioRepository.getSummaryByUserId(userId);
    const holdings = await portfolioRepository.findByUserId(userId);

    return {
      message: `Your active portfolio contains ${summary.activeCount} Fixed Deposits. Total Invested Principal is ₹${summary.totalInvestment.toLocaleString()} with average ROI of ${summary.averageInterestRate}%.`,
      widget: 'PORTFOLIO',
      data: { summary, holdings }
    };
  }

  private async handleActiveFds(userId?: string): Promise<HandlerResponse> {
    if (!userId) {
      return { message: "Please log in to view active deposits.", widget: 'KYC_FORM' };
    }
    const holdings = await portfolioRepository.findByUserId(userId);
    const active = holdings.filter(h => h.status === 'ACTIVE' || h.status === 'MATURING_SOON');

    if (active.length === 0) {
      return { message: "You do not have any active Fixed Deposits." };
    }

    const listStr = active.map(h => `• ${h.bank_name} (${h.fd_number}): ₹${h.amount.toLocaleString()} at ${h.roi}% interest (Matures: ${h.maturity_date})`).join('\n');
    return {
      message: `Here are your ongoing active Fixed Deposits:\n\n${listStr}`,
      widget: 'PORTFOLIO',
      data: { holdings: active }
    };
  }

  private async handleMaturedFds(userId?: string): Promise<HandlerResponse> {
    if (!userId) {
      return { message: "Please log in to view matured deposits.", widget: 'KYC_FORM' };
    }
    const holdings = await portfolioRepository.findByUserId(userId);
    const matured = holdings.filter(h => h.status === 'MATURED');

    if (matured.length === 0) {
      return { message: "You do not have any matured Fixed Deposits in your archives." };
    }

    const listStr = matured.map(h => `• ${h.bank_name}: Principal: ₹${h.amount.toLocaleString()} | Total Maturity Payout: ₹${h.maturity_amount.toLocaleString()} (Closed: ${h.maturity_date})`).join('\n');
    return {
      message: `Here are your closed/matured Fixed Deposits:\n\n${listStr}`,
      data: { holdings: matured }
    };
  }

  private async handleMaturityTracker(userId?: string): Promise<HandlerResponse> {
    if (!userId) {
      return { message: "Please log in to track maturity timelines.", widget: 'KYC_FORM' };
    }
    const upcoming = await portfolioRepository.findUpcomingMaturityByUserId(userId);
    const summary = await portfolioRepository.getSummaryByUserId(userId);

    if (upcoming.length === 0) {
      return {
        message: "Great! All your Fixed Deposits are secure. No accounts are reaching maturity within the next 30 days.",
        widget: 'MATURITY_TIMELINE',
        data: { upcoming, summary }
      };
    }

    const alertStr = upcoming.map(h => `• ${h.bank_name} (${h.fd_number}): ₹${h.amount.toLocaleString()} matures on ${h.maturity_date}`).join('\n');
    return {
      message: `⚠️ **Maturity Alerts**:\n\nYou have ${upcoming.length} Fixed Deposits maturing within the next 30 days:\n\n${alertStr}`,
      widget: 'MATURITY_TIMELINE',
      data: { upcoming, summary }
    };
  }

  private async handleTotalInvestment(userId?: string): Promise<HandlerResponse> {
    if (!userId) {
      return { message: "Please log in to see total investment principal.", widget: 'KYC_FORM' };
    }
    const summary = await portfolioRepository.getSummaryByUserId(userId);
    return {
      message: `Your total principal investment in active Fixed Deposits is **₹${summary.totalInvestment.toLocaleString()}**.`
    };
  }

  private async handleTotalReturns(userId?: string): Promise<HandlerResponse> {
    if (!userId) {
      return { message: "Please log in to see total interest yield.", widget: 'KYC_FORM' };
    }
    const summary = await portfolioRepository.getSummaryByUserId(userId);
    return {
      message: `Your estimated total interest returns upon maturity is **₹${summary.totalReturns.toLocaleString()}** at weighted average rate of **${summary.averageInterestRate}%**.`
    };
  }

  private async handleBankRates(entities: ExtractedEntities): Promise<HandlerResponse> {
    const bankId = entities.fdId;
    if (!bankId) {
      return this.handleFdSearch(entities);
    }
    const prod = await fdRepository.findById(bankId);
    if (!prod) return this.handleFdSearch(entities);

    return {
      message: `The current interest rates for **${prod.name}** are **${prod.rates_range}** (Tenure: ${prod.tenures_range}). Senior citizens get an extra **0.50% p.a.** yield.`,
      data: { product: prod }
    };
  }

  private async handleFaqLookup(entities: ExtractedEntities): Promise<HandlerResponse> {
    // Search general platform FAQ tables matching tags
    const searchTerms = entities.banks || [];
    let query = 'SELECT question, answer FROM faqs';
    let params: any[] = [];
    
    if (entities.category === 'onboarding') {
      query += " WHERE category = 'onboarding' ORDER BY id ASC LIMIT 12";
    } else if (searchTerms.length > 0) {
      query += ' WHERE answer ILIKE $1 OR question ILIKE $1 LIMIT 2';
      params = [`%${searchTerms[0]}%`];
    } else {
      query += ' ORDER BY RANDOM() LIMIT 2';
    }

    const res = await db.query(query, params);
    if (res.rows.length === 0) {
      return {
        message: "Fixed Deposits are simple financial instruments. You deposit a sum for a fixed time, earning interest. All bank deposits are insured up to ₹5L by DICGC."
      };
    }

    const faqStr = res.rows.map(row => `*Q: ${row.question}*\n*A:* ${row.answer}`).join('\n\n');
    return {
      message: `Frequently Asked Questions:\n\n${faqStr}`
    };
  }

  private handleHelp(): HandlerResponse {
    return {
      message: `I can help you with the following Fixed Deposit operations:\n\n` +
               `• **Discover FDs**: "Show high yield FDs" or "Find bank FDs"\n` +
               `• **Compare FDs**: "Compare Unity and Bajaj Finance"\n` +
               `• **Calculate Yields**: "Calculate returns for 500000 at 8% for 24 months"\n` +
               `• **Portfolio Metrics**: "Show my portfolio details", "Total invested principal"\n` +
               `• **Maturity Tracking**: "Maturing soon list" or "Track maturities"`,
      widget: 'HELP'
    };
  }
}
export const intentHandlers = new IntentHandlers();
