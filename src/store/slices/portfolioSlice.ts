import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { UserHolding } from '../../services/mockData';

interface PortfolioState {
  holdings: UserHolding[];
  totalInvestment: number;
  activeCount: number;
  maturingSoonCount: number;
  totalReturns: number;
  averageInterestRate: number;
  highestYieldFd: UserHolding | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: PortfolioState = {
  holdings: [],
  totalInvestment: 0,
  activeCount: 0,
  maturingSoonCount: 0,
  totalReturns: 0,
  averageInterestRate: 0,
  highestYieldFd: null,
  isLoading: false,
  error: null,
};

const calculateMetrics = (holdings: UserHolding[]) => {
  const activeFds = holdings.filter(h => h.status === 'ACTIVE' || h.status === 'MATURING_SOON');
  const maturingSoon = holdings.filter(h => h.status === 'MATURING_SOON');
  
  const totalInv = activeFds.reduce((acc, h) => acc + h.amount, 0);
  const totalRet = activeFds.reduce((acc, h) => acc + h.interestEarned, 0);
  
  let avgRoi = 0;
  if (totalInv > 0) {
    // Weighted average interest rate based on deposit size
    const totalWeightedRoi = activeFds.reduce((acc, h) => acc + (h.roi * h.amount), 0);
    avgRoi = Number((totalWeightedRoi / totalInv).toFixed(2));
  }
  
  let highestYield: UserHolding | null = null;
  if (activeFds.length > 0) {
    highestYield = activeFds.reduce((prev, current) => (prev.roi > current.roi) ? prev : current);
  }

  return {
    totalInvestment: totalInv,
    activeCount: activeFds.length,
    maturingSoonCount: maturingSoon.length,
    totalReturns: totalRet,
    averageInterestRate: avgRoi,
    highestYieldFd: highestYield,
  };
};

const portfolioSlice = createSlice({
  name: 'portfolio',
  initialState,
  reducers: {
    fetchHoldingsStart(state) {
      state.isLoading = true;
      state.error = null;
    },
    fetchHoldingsSuccess(state, action: PayloadAction<UserHolding[]>) {
      state.isLoading = false;
      state.holdings = action.payload;
      
      const metrics = calculateMetrics(action.payload);
      state.totalInvestment = metrics.totalInvestment;
      state.activeCount = metrics.activeCount;
      state.maturingSoonCount = metrics.maturingSoonCount;
      state.totalReturns = metrics.totalReturns;
      state.averageInterestRate = metrics.averageInterestRate;
      state.highestYieldFd = metrics.highestYieldFd;
    },
    fetchHoldingsFailure(state, action: PayloadAction<string>) {
      state.isLoading = false;
      state.error = action.payload;
    },
    addBookingSuccess(state, action: PayloadAction<UserHolding>) {
      state.holdings.push(action.payload);
      const metrics = calculateMetrics(state.holdings);
      state.totalInvestment = metrics.totalInvestment;
      state.activeCount = metrics.activeCount;
      state.maturingSoonCount = metrics.maturingSoonCount;
      state.totalReturns = metrics.totalReturns;
      state.averageInterestRate = metrics.averageInterestRate;
      state.highestYieldFd = metrics.highestYieldFd;
    },
  },
});

export const {
  fetchHoldingsStart,
  fetchHoldingsSuccess,
  fetchHoldingsFailure,
  addBookingSuccess
} = portfolioSlice.actions;

export default portfolioSlice.reducer;
