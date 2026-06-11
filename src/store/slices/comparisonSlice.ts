import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { FDProduct } from '../../services/mockData';

interface ComparisonState {
  items: FDProduct[];
}

const initialState: ComparisonState = {
  items: [],
};

const comparisonSlice = createSlice({
  name: 'comparison',
  initialState,
  reducers: {
    addToComparison(state, action: PayloadAction<FDProduct>) {
      if (state.items.find(item => item.id === action.payload.id)) {
        return; // Already exists
      }
      if (state.items.length < 4) {
        state.items.push(action.payload);
      }
    },
    removeFromComparison(state, action: PayloadAction<string>) {
      state.items = state.items.filter(item => item.id !== action.payload);
    },
    clearComparison(state) {
      state.items = [];
    }
  },
});

export const { addToComparison, removeFromComparison, clearComparison } = comparisonSlice.actions;
export default comparisonSlice.reducer;
