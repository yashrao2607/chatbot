import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import { ShieldCheck, Fingerprint, AlertCircle, CheckCircle2, KeyRound } from 'lucide-react';
import { updateKycStatus, loginSuccess } from '../../store/slices/authSlice';
import { addToast } from '../../store/slices/notificationSlice';
import apiClient from '../../services/api';

const VerifyAadhaarScreen: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const redirectUrl = searchParams.get('redirect') || '/dashboard';

  const [aadhaarNumber, setAadhaarNumber] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aadhaarNumber) {
      setError('Please enter your Aadhaar number.');
      return;
    }

    const aadhaarRegex = /^\d{1,20}$/;
    if (!aadhaarRegex.test(aadhaarNumber.trim())) {
      setError('Aadhaar number must contain at least 1 digit.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await apiClient.post('/kyc/initiate-aadhaar-otp', {
        aadhaarNumber: aadhaarNumber.trim()
      });

      if (response.data.success) {
        setOtpSent(true);
        dispatch(addToast({ message: response.data.message || 'OTP sent successfully!', type: 'success' }));
      } else {
        setError(response.data.message || 'Aadhaar verification failed.');
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'Could not initiate Aadhaar validation.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp) {
      setError('Please enter the OTP.');
      return;
    }

    if (otp.length < 1) {
      setError('OTP must be at least 1 digit.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await apiClient.post('/kyc/verify-aadhaar-otp', {
        otp: otp.trim()
      });

      if (response.data.success && response.data.verified) {
        setSuccess(true);
        dispatch(updateKycStatus('VERIFIED'));
        dispatch(addToast({ message: 'E-KYC completed successfully!', type: 'success' }));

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
        setError(response.data.message || 'Incorrect OTP entered.');
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'OTP verification failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = () => {
    // Navigate back to the original checkout or dashboard
    navigate(redirectUrl);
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
            <span className="text-[10px] uppercase tracking-wider text-brand-accent font-bold font-sans">Step 2 of 2</span>
            <h2 className="text-lg font-extrabold text-brand-textPrimary mt-0.5">Aadhaar E-KYC</h2>
          </div>
          <div className="flex space-x-1">
            <span className="w-8 h-1.5 rounded bg-emerald-500" />
            <span className="w-8 h-1.5 rounded bg-brand-accent animate-pulse" />
          </div>
        </div>

        {success ? (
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
                <h3 className="text-base font-bold text-brand-textPrimary">E-KYC Verification Completed!</h3>
                <p className="text-xs text-brand-textSecondary mt-1">Your profile is fully verified for Fixed Deposit bookings.</p>
              </div>
            </div>

            <button
              onClick={handleComplete}
              className="w-full py-3.5 bg-brand-accent text-white font-extrabold text-sm rounded-xl flex items-center justify-center shadow-lg shadow-brand-accent/25 hover:bg-brand-accentHover transition-all cursor-pointer"
            >
              Done & Resume Booking
            </button>
          </motion.div>
        ) : !otpSent ? (
          <form onSubmit={handleSendOtp} className="space-y-6">
            <p className="text-xs text-brand-textSecondary leading-relaxed">
              Verify your identity instantly using Aadhaar. An OTP will be sent to the mobile number registered with your UIDAI account.
            </p>

            {error && (
              <div className="p-3.5 rounded-xl border border-brand-red/25 bg-brand-red/5 flex items-start space-x-2.5">
                <AlertCircle className="text-brand-red flex-shrink-0 mt-0.5" size={16} />
                <p className="text-xs text-brand-textSecondary leading-relaxed">{error}</p>
              </div>
            )}

            <div className="space-y-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-brand-textSecondary">
                Aadhaar Number
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-brand-textSecondary">
                  <Fingerprint size={16} />
                </div>
                <input
                  type="text"
                  maxLength={12}
                  pattern="\d*"
                  placeholder="Enter 12-digit Aadhaar number"
                  value={aadhaarNumber}
                  onChange={(e) => setAadhaarNumber(e.target.value.replace(/\D/g, ''))}
                  className="w-full pl-10 pr-4 py-3 bg-brand-card hover:bg-brand-cardHover border border-brand-border focus:border-brand-accent rounded-xl text-sm focus:outline-none transition-colors duration-150"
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
                <span>Send Verification OTP</span>
              )}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-6">
            <p className="text-xs text-brand-textSecondary leading-relaxed">
              We have sent a 6-digit OTP to your Aadhaar-linked mobile number. Enter the OTP below to complete verification.
            </p>

            {error && (
              <div className="p-3.5 rounded-xl border border-brand-red/25 bg-brand-red/5 flex items-start space-x-2.5">
                <AlertCircle className="text-brand-red flex-shrink-0 mt-0.5" size={16} />
                <p className="text-xs text-brand-textSecondary leading-relaxed">{error}</p>
              </div>
            )}

            <div className="space-y-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-brand-textSecondary">
                One-Time Password (OTP)
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-brand-textSecondary">
                  <KeyRound size={16} />
                </div>
                <input
                  type="text"
                  maxLength={6}
                  pattern="\d*"
                  placeholder="Enter 6-digit OTP (e.g. 123456)"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  className="w-full pl-10 pr-4 py-3 bg-brand-card hover:bg-brand-cardHover border border-brand-border focus:border-brand-accent rounded-xl text-sm focus:outline-none tracking-[0.25em] font-bold transition-colors duration-150"
                  disabled={loading}
                />
              </div>
            </div>

            <div className="flex justify-between items-center text-xs">
              <span className="text-brand-textSecondary">Didn't receive code?</span>
              <button
                type="button"
                onClick={() => setOtpSent(false)}
                className="text-brand-accent font-bold hover:underline cursor-pointer"
              >
                Change Aadhaar Number
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-brand-accent text-white font-extrabold text-sm rounded-xl flex items-center justify-center shadow-lg shadow-brand-accent/25 hover:bg-brand-accentHover transition-all cursor-pointer"
            >
              {loading ? (
                <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <span>Complete Verification</span>
              )}
            </button>
          </form>
        )}
      </motion.div>
    </div>
  );
};

export default VerifyAadhaarScreen;
