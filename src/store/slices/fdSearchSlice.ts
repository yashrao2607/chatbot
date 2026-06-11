import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { FDProduct } from '../../services/mockData';

interface SearchFilters {
  bankId: string;
  minRate: number;
  tenureRange: string; // 'all' | 'short' (<12m) | 'medium' (12-36m) | 'long' (>36m)
  depositAmount: number;
  isSeniorCitizen: boolean;
  payoutType: 'all' | 'CUMULATIVE' | 'MONTHLY' | 'QUARTERLY';
  type: 'all' | 'BANK' | 'NBFC';
}

interface SearchState {
  filters: SearchFilters;
  sortBy: 'rate_desc' | 'rate_asc' | 'tenure_desc' | 'tenure_asc';
  searchResults: FDProduct[];
  isLoading: boolean;
  error: string | null;
}

const initialState: SearchState = {
  filters: {
    bankId: 'all',
    minRate: 0,
    tenureRange: 'all',
    depositAmount: 100000,
    isSeniorCitizen: false,
    payoutType: 'all',
    type: 'all',
  },
  sortBy: 'rate_desc',
  searchResults: [],
  isLoading: false,
  error: null,
};

const fdSearchSlice = createSlice({
  name: 'fdSearch',
  initialState,
  reducers: {
    updateFilters(state, action: PayloadAction<Partial<SearchFilters>>) {
      state.filters = { ...state.filters, ...action.payload };
    },
    resetFilters(state) {
      state.filters = initialState.filters;
    },
    setSortBy(state, action: PayloadAction<SearchState['sortBy']>) {
      state.sortBy = action.payload;
    },
    setSearchResults(state, action: PayloadAction<FDProduct[]>) {
      state.searchResults = action.payload;
    },
    setSearchLoading(state, action: PayloadAction<boolean>) {
      state.isLoading = action.payload;
    }
  },
});

export const { updateFilters, resetFilters, setSortBy, setSearchResults, setSearchLoading } = fdSearchSlice.actions;
export default fdSearchSlice.reducer;
