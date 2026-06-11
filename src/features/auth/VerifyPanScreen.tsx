import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { ShieldCheck, CreditCard, AlertCircle, CheckCircle2, ArrowRight } from 'lucide-react';
import { updateKycStatus, loginSuccess } from '../../store/slices/authSlice';
import { addToast } from '../../store/slices/notificationSlice';
import apiClient from '../../services/api';
import type { RootState } from '../../store/store';

const VerifyPanScreen: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const redirectUrl = searchParams.get('redirect') || '/dashboard';

  const { user } = useSelector((state: RootState) => state.auth);

  const [panNumber, setPanNumber] = useState(user?.pan || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [verifiedData, setVerifiedData] = useState<any>(null);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!panNumber) {
      setError('Please enter your PAN number.');
      return;
    }

    const panRegex = /^[A-Z0-9]{1,15}$/i;
    if (!panRegex.test(panNumber.trim())) {
      setError('PAN must be at least 1 character (alphanumeric)');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await apiClient.post('/kyc/verify-pan', {
        panNumber: panNumber.trim().toUpperCase()
      });

      if (response.data.success && response.data.verified) {
        setVerifiedData(response.data);
        dispatch(updateKycStatus('PAN_VERIFIED'));
        dispatch(addToast({ message: 'PAN verified successfully!', type: 'success' }));

        // Auto-login guest/tester to seed a session for the checkout journey
        const mockUser = {
          id: "user_sandeep",
          name: "SANDEEP GARG",
          pan: "ABGPG1234H",
          mobile: "9876543210",
          dob: "1985-05-12",
          email: "sandeep.garg@gmail.com",
          accountNo: "50100482937402",
          ifsc: "HDFC0000123"
        };
        dispatch(loginSuccess({
          user: mockUser,
          accessToken: `token_${mockUser.id}`,
          refreshToken: `refresh_${mockUser.id}`
        }));
      } else {
        setError(response.data.message || 'PAN verification failed. Check details.');
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'Verification failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleNext = () => {
    navigate(`/verify-aadhaar?redirect=${encodeURIComponent(redirectUrl)}`);
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-brand-accent/5 rounded-full blur-[120px] pointer-events-none" />
      
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md p-8 rounded-2xl border glass-panel shadow-2xl relative z-10 text-left bg-brand-card"
      >
        {/* Progress Header */}
        <div className="flex items-center justify-between mb-8 border-b border-brand-border/40 pb-4">
          <div className="flex flex-col">
            <span className="text-[10px] uppercase tracking-wider text-brand-accent font-bold font-sans">Step 1 of 2</span>
            <h2 className="text-lg font-extrabold text-brand-textPrimary mt-0.5">Verify Identity (PAN)</h2>
          </div>
          <div className="flex space-x-1">
            <span className="w-8 h-1.5 rounded bg-brand-accent" />
            <span className="w-8 h-1.5 rounded bg-brand-border" />
          </div>
        </div>

        {!verifiedData ? (
          <form onSubmit={handleVerify} className="space-y-6">
            <div className="text-center md:text-left">
              <p className="text-xs text-brand-textSecondary leading-relaxed">
                As per regulatory requirements (RBI guidelines), PAN verification is required to discover and purchase Fixed Deposits.
              </p>
            </div>

            {error && (
              <div className="p-3.5 rounded-xl border border-brand-red/25 bg-brand-red/5 flex items-start space-x-2.5">
                <AlertCircle className="text-brand-red flex-shrink-0 mt-0.5" size={16} />
                <p className="text-xs text-brand-textSecondary leading-relaxed">{error}</p>
              </div>
            )}

            <div className="space-y-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-brand-textSecondary">
                PAN Number
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-brand-textSecondary">
                  <CreditCard size={16} />
                </div>
                <input
                  type="text"
                  maxLength={10}
                  autoCapitalize="characters"
                  placeholder="Enter 10-digit PAN (e.g. ABCDE1234F)"
                  value={panNumber}
                  onChange={(e) => setPanNumber(e.target.value.toUpperCase())}
                  className="w-full pl-10 pr-4 py-3 bg-brand-card hover:bg-brand-cardHover border border-brand-border focus:border-brand-accent rounded-xl text-sm focus:outline-none uppercase font-semibold transition-colors duration-150"
                  disabled={loading}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-brand-accent text-white font-extrabold text-sm rounded-xl flex items-center justify-center shadow-lg shadow-brand-accent/25 hover:bg-brand-accentHover transition-all cursor-pointer"
            >
              {loading ? (
                <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <span className="flex items-center space-x-2">
                  <ShieldCheck size={18} />
                  <span>Verify PAN Details</span>
                </span>
              )}
            </button>
          </form>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-6"
          >
            <div className="py-4 flex flex-col items-center justify-center text-center space-y-4">
              <div className="w-14 h-14 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 shadow-md">
                <CheckCircle2 size={32} />
              </div>
              <div>
                <h3 className="text-base font-bold text-brand-textPrimary">PAN Verification Successful!</h3>
                <p className="text-xs text-brand-textSecondary mt-1">Details verified from Income Tax database</p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-brand-bg border border-brand-border/40 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-brand-textSecondary">Name on Card</span>
                <span className="font-bold text-brand-textPrimary">{verifiedData.nameOnPan}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-brand-textSecondary">PAN Status</span>
                <span className="font-bold text-emerald-600 uppercase">Active / Verified</span>
              </div>
              <div className="flex justify-between">
                <span className="text-brand-textSecondary">Type</span>
                <span className="font-bold text-brand-textPrimary capitalize">{verifiedData.panType}</span>
              </div>
            </div>

            <button
              onClick={handleNext}
              className="w-full py-3.5 bg-brand-accent text-white font-extrabold text-sm rounded-xl flex items-center justify-center space-x-2 shadow-lg shadow-brand-accent/25 hover:bg-brand-accentHover transition-all cursor-pointer"
            >
              <span>Proceed to Aadhaar KYC</span>
              <ArrowRight size={16} />
            </button>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
};

export default VerifyPanScreen;
