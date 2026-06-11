import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { motion } from 'framer-motion';
import { ShieldCheck, UserPlus, Phone, CreditCard, AlertCircle } from 'lucide-react';
import { loginSuccess, loginFailure } from '../../store/slices/authSlice';
import { addToast } from '../../store/slices/notificationSlice';
import apiClient from '../../services/api';

// Zod Validation Schema matching Fintech compliance
const loginSchema = z.object({
  mobile: z.string().length(10, { message: 'Mobile number must be exactly 10 digits' }).regex(/^\d+$/, { message: 'Mobile number must contain only numbers' }),
  pan: z.string().length(10, { message: 'PAN must be exactly 10 characters' }).regex(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/i, { message: 'Invalid PAN format (e.g. ABCDE1234F)' }),
});

type LoginInput = z.infer<typeof loginSchema>;

const LoginScreen: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [authError, setAuthError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      mobile: '',
      pan: '',
    }
  });

  const onSubmit = async (data: LoginInput) => {
    setLoading(true);
    setAuthError(null);
    try {
      const response = await apiClient.post('/auth/login', {
        mobile: data.mobile,
        pan: data.pan.toUpperCase(),
      });
      
      if (response.data.success) {
        dispatch(loginSuccess({
          user: response.data.user,
          accessToken: response.data.accessToken,
          refreshToken: response.data.refreshToken,
        }));
        dispatch(addToast({ message: 'Welcome back, ' + response.data.user.name + '!', type: 'success' }));
        navigate('/dashboard');
      }
    } catch (error: any) {
      const status = error?.response?.status;
      const code = error?.code || error?.response?.data?.code;
      if (code === 'USER_NOT_FOUND' || status === 404) {
        // User not found in database: show invitation to onboard via chatbot
        setAuthError('NO_RECORD');
        dispatch(loginFailure());
      } else {
        const msg = error?.response?.data?.message || error?.message || 'An error occurred during verification.';
        setAuthError(msg);
        dispatch(loginFailure());
        dispatch(addToast({ message: 'Verification failed. Try again.', type: 'error' }));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-bg flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background glow effects */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-brand-accent/5 rounded-full blur-[120px] pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md p-8 rounded-2xl border glass-panel shadow-2xl relative z-10"
      >
        {/* Header logo & title */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 rounded-xl bg-brand-accent flex items-center justify-center font-extrabold text-black text-2xl shadow-lg shadow-brand-accent/20 mb-3">
            B
          </div>
          <h2 className="text-2xl font-bold tracking-tight">Access fixed deposits</h2>
          <p className="text-sm text-brand-textSecondary mt-1">Discover, compare and monitor your FDs instantly</p>
        </div>

        {/* Auth Error Banner */}
        {authError === 'NO_RECORD' ? (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-6 p-4 rounded-xl border border-brand-accent/20 bg-brand-accent/5 flex flex-col space-y-3"
          >
            <div className="flex space-x-3">
              <UserPlus className="text-brand-accent flex-shrink-0" size={20} />
              <div>
                <h4 className="text-sm font-semibold text-brand-accent">Account not found</h4>
                <p className="text-xs text-brand-textSecondary mt-1 leading-relaxed">
                  Your PAN & mobile combo does not have a profile. You can register and load your mock portfolio instantly using our chatbot!
                </p>
              </div>
            </div>
            <button
              onClick={() => navigate('/chat', { state: { startOnboarding: true } })}
              className="w-full py-2.5 rounded-lg bg-brand-accent text-black font-semibold text-xs transition-colors duration-150 hover:bg-brand-accentHover text-center shadow-md shadow-brand-accent/10"
            >
              Start Registration Chat
            </button>
          </motion.div>
        ) : authError ? (
          <div className="mb-6 p-4 rounded-xl border border-brand-red/25 bg-brand-red/5 flex items-center space-x-3">
            <AlertCircle className="text-brand-red flex-shrink-0" size={20} />
            <p className="text-xs text-brand-textSecondary">{authError}</p>
          </div>
        ) : null}

        {/* Login Form */}
        {authError !== 'NO_RECORD' && (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-brand-textSecondary mb-2">
                Mobile Number
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-brand-textSecondary">
                  <Phone size={16} />
                </div>
                <input
                  type="tel"
                  maxLength={10}
                  placeholder="Enter 10-digit mobile number"
                  {...register('mobile')}
                  className={`w-full pl-10 pr-4 py-3 bg-brand-card hover:bg-brand-cardHover border ${
                    errors.mobile ? 'border-brand-red' : 'border-brand-border'
                  } focus:border-brand-accent rounded-xl text-sm focus:outline-none transition-colors duration-150`}
                />
              </div>
              {errors.mobile && (
                <span className="text-[11px] text-brand-red mt-1.5 block">{errors.mobile.message}</span>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-brand-textSecondary mb-2">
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
                  {...register('pan')}
                  className={`w-full pl-10 pr-4 py-3 bg-brand-card hover:bg-brand-cardHover border ${
                    errors.pan ? 'border-brand-red' : 'border-brand-border'
                  } focus:border-brand-accent rounded-xl text-sm focus:outline-none uppercase transition-colors duration-150`}
                />
              </div>
              {errors.pan && (
                <span className="text-[11px] text-brand-red mt-1.5 block">{errors.pan.message}</span>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-brand-accent text-black font-semibold text-sm transition-all duration-150 hover:bg-brand-accentHover flex items-center justify-center shadow-lg shadow-brand-accent/25 hover:shadow-brand-accent/35"
            >
              {loading ? (
                <span className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
              ) : (
                <span className="flex items-center space-x-2">
                  <ShieldCheck size={18} />
                  <span>Verify and Login</span>
                </span>
              )}
            </button>
          </form>
        )}

        {/* Footer info */}
        <div className="mt-8 pt-6 border-t border-brand-border text-center">
          <p className="text-[11px] text-brand-textSecondary flex items-center justify-center space-x-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-brand-accent animate-pulse" />
            <span>Regulated by RBI directives & DICGC insurance cover.</span>
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default LoginScreen;
