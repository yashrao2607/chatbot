import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { MockUser } from '../../services/mockData';

export interface KYCState {
  panVerified: boolean;
  aadhaarVerified: boolean;
  vkycStatus: 'NOT_STARTED' | 'PENDING' | 'COMPLETED' | 'FAILED';
  kycStep: 'PAN_INPUT' | 'AADHAAR_INPUT' | 'OTP_INPUT' | 'VKYC_SCHEDULE' | 'DONE';
}

interface BankAccount {
  accountNumber: string;
  ifsc: string;
  bankName: string;
  verified: boolean;
}

interface Nominee {
  name: string;
  relationship: string;
  dob?: string;
  guardianName?: string;
}

interface UserState {
  profile: MockUser | null;
  kyc: KYCState;
  bankAccount: BankAccount | null;
  nominee: Nominee | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: UserState = {
  profile: null,
  kyc: {
    panVerified: false,
    aadhaarVerified: false,
    vkycStatus: 'NOT_STARTED',
    kycStep: 'PAN_INPUT',
  },
  bankAccount: null,
  nominee: null,
  isLoading: false,
  error: null,
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setProfile(state, action: PayloadAction<MockUser>) {
      state.profile = action.payload;
    },
    updateKycStep(state, action: PayloadAction<KYCState['kycStep']>) {
      state.kyc.kycStep = action.payload;
    },
    verifyPanSuccess(state) {
      state.kyc.panVerified = true;
      state.kyc.kycStep = 'AADHAAR_INPUT';
    },
    verifyAadhaarSuccess(state) {
      state.kyc.aadhaarVerified = true;
      state.kyc.kycStep = 'VKYC_SCHEDULE';
    },
    scheduleVkycSuccess(state, action: PayloadAction<{ status: KYCState['vkycStatus'] }>) {
      state.kyc.vkycStatus = action.payload.status;
      state.kyc.kycStep = 'DONE';
    },
    setBankAccount(state, action: PayloadAction<BankAccount>) {
      state.bankAccount = action.payload;
    },
    setNominee(state, action: PayloadAction<Nominee>) {
      state.nominee = action.payload;
    },
    clearUserData() {
      return initialState;
    }
  },
});

export const {
  setProfile,
  updateKycStep,
  verifyPanSuccess,
  verifyAadhaarSuccess,
  scheduleVkycSuccess,
  setBankAccount,
  setNominee,
  clearUserData
} = userSlice.actions;

export default userSlice.reducer;
