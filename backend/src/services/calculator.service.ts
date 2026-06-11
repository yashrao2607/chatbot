export interface CalculationResult {
  principal: number;
  rate: number;
  tenureMonths: number;
  compoundingFrequency: 'SIMPLE' | 'CUMULATIVE' | 'MONTHLY' | 'QUARTERLY';
  interestEarned: number;
  maturityAmount: number;
  payoutSchedule: Array<{
    period: number;
    payoutAmount: number;
    accumulatedInterest: number;
    balance: number;
  }>;
}

export class CalculatorService {
  calculateFdYield(
    principal: number,
    rate: number,
    tenureMonths: number,
    compoundingFrequency: 'SIMPLE' | 'CUMULATIVE' | 'MONTHLY' | 'QUARTERLY'
  ): CalculationResult {
    const timeInYears = tenureMonths / 12;
    let interestEarned = 0;
    let maturityAmount = 0;
    const payoutSchedule: CalculationResult['payoutSchedule'] = [];

    // 1. SIMPLE INTEREST
    if (compoundingFrequency === 'SIMPLE') {
      interestEarned = Math.round(principal * (rate / 100) * timeInYears);
      maturityAmount = principal + interestEarned;
      payoutSchedule.push({
        period: 1,
        payoutAmount: interestEarned,
        accumulatedInterest: interestEarned,
        balance: maturityAmount
      });
    }

    // 2. CUMULATIVE (Compounded Quarterly)
    else if (compoundingFrequency === 'CUMULATIVE') {
      // Compounded quarterly: n = 4 times a year
      const n = 4;
      const compoundTimes = n * timeInYears;
      maturityAmount = Math.round(principal * Math.pow(1 + (rate / (100 * n)), compoundTimes));
      interestEarned = maturityAmount - principal;

      // Build quarterly schedule representation
      const quarters = Math.max(1, Math.round(tenureMonths / 3));
      let currentBalance = principal;
      const ratePerQuarter = rate / (100 * n);
      for (let q = 1; q <= quarters; q++) {
        const qInterest = Math.round(currentBalance * ratePerQuarter);
        currentBalance += qInterest;
        payoutSchedule.push({
          period: q,
          payoutAmount: qInterest,
          accumulatedInterest: currentBalance - principal,
          balance: currentBalance
        });
      }
      // Clean up final rounding variations
      interestEarned = Math.round(interestEarned);
      maturityAmount = Math.round(maturityAmount);
    }

    // 3. NON-CUMULATIVE MONTHLY
    else if (compoundingFrequency === 'MONTHLY') {
      const monthlyRate = rate / (100 * 12);
      const monthlyPayout = Math.round(principal * monthlyRate);
      interestEarned = monthlyPayout * tenureMonths;
      maturityAmount = principal; // Principal is returned at maturity since interest is paid out monthly

      for (let m = 1; m <= tenureMonths; m++) {
        payoutSchedule.push({
          period: m,
          payoutAmount: monthlyPayout,
          accumulatedInterest: monthlyPayout * m,
          balance: principal
        });
      }
    }

    // 4. NON-CUMULATIVE QUARTERLY
    else if (compoundingFrequency === 'QUARTERLY') {
      const quarterlyRate = rate / (100 * 4);
      const quarterlyPayout = Math.round(principal * quarterlyRate);
      const quartersCount = Math.max(1, Math.floor(tenureMonths / 3));
      interestEarned = quarterlyPayout * quartersCount;
      maturityAmount = principal;

      for (let q = 1; q <= quartersCount; q++) {
        payoutSchedule.push({
          period: q,
          payoutAmount: quarterlyPayout,
          accumulatedInterest: quarterlyPayout * q,
          balance: principal
        });
      }
    }

    return {
      principal,
      rate,
      tenureMonths,
      compoundingFrequency,
      interestEarned,
      maturityAmount,
      payoutSchedule
    };
  }
}
export const calculatorService = new CalculatorService();
