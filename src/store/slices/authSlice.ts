import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { MockUser } from '../../services/mockData';
import { setTokens } from '../../services/api';

interface AuthState {
  isAuthenticated: boolean;
  user: MockUser | null;
  accessToken: string | null;
  isLocked: boolean;
  isSessionExpired: boolean;
  failedAttempts: number;
  kycStatus: 'PENDING' | 'PAN_VERIFIED' | 'VERIFIED';
}

const initialState: AuthState = {
  isAuthenticated: !!localStorage.getItem('access_token'),
  user: localStorage.getItem('user_details') ? JSON.parse(localStorage.getItem('user_details')!) : null,
  accessToken: localStorage.getItem('access_token'),
  isLocked: false,
  isSessionExpired: false,
  failedAttempts: 0,
  kycStatus: (localStorage.getItem('blostem_kyc_status') as any) || 'PENDING',
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginSuccess(state, action: PayloadAction<{ user: MockUser; accessToken: string; refreshToken: string }>) {
      state.isAuthenticated = true;
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
      state.isSessionExpired = false;
      state.failedAttempts = 0;
      setTokens(action.payload.accessToken, action.payload.refreshToken);
      localStorage.setItem('user_details', JSON.stringify(action.payload.user));
      // Prefill kyc status if it was verified or keep pending
      const storedKyc = localStorage.getItem('blostem_kyc_status');
      state.kycStatus = (storedKyc as any) || 'PENDING';
    },
    loginFailure(state) {
      state.failedAttempts += 1;
      if (state.failedAttempts >= 3) {
        state.isLocked = true;
      }
    },
    logout(state) {
      state.isAuthenticated = false;
      state.user = null;
      state.accessToken = null;
      state.isSessionExpired = false;
      state.failedAttempts = 0;
      state.kycStatus = 'PENDING';
      setTokens(null, null);
      localStorage.removeItem('user_details');
      localStorage.removeItem('blostem_kyc_status');
    },
    sessionExpired(state) {
      state.isAuthenticated = false;
      state.user = null;
      state.accessToken = null;
      state.isSessionExpired = true;
      state.kycStatus = 'PENDING';
      setTokens(null, null);
      localStorage.removeItem('user_details');
      localStorage.removeItem('blostem_kyc_status');
    },
    unlockUser(state) {
      state.isLocked = false;
      state.failedAttempts = 0;
    },
    updateKycStatus(state, action: PayloadAction<'PENDING' | 'PAN_VERIFIED' | 'VERIFIED'>) {
      state.kycStatus = action.payload;
      localStorage.setItem('blostem_kyc_status', action.payload);
    }
  },
});

export const { loginSuccess, loginFailure, logout, sessionExpired, unlockUser, updateKycStatus } = authSlice.actions;
export default authSlice.reducer;
