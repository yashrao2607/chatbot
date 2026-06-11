import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, KeyRound, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { unlockUser } from '../../store/slices/authSlice';
import { addToast } from '../../store/slices/notificationSlice';

const LockedUserScreen: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [unlocking, setUnlocking] = useState(false);

  const handleUnlock = () => {
    setUnlocking(true);
    // Simulate unlock sequence (e.g. simulated verification check)
    setTimeout(() => {
      setUnlocking(false);
      dispatch(unlockUser());
      dispatch(addToast({ message: 'Account unlocked successfully.', type: 'success' }));
      navigate('/login');
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-brand-bg flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[400px] h-[400px] bg-brand-red/5 rounded-full blur-[100px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md p-8 rounded-2xl border border-brand-red/20 bg-brand-card/50 glass-panel text-center space-y-6 relative z-10"
      >
        <div className="w-16 h-16 rounded-full bg-brand-red/10 border border-brand-red/25 text-brand-red flex items-center justify-center mx-auto animate-pulse">
          <ShieldAlert size={28} />
        </div>

        <div className="space-y-2">
          <h2 className="text-xl font-bold text-brand-textPrimary">Account Suspended</h2>
          <p className="text-xs text-brand-textSecondary leading-relaxed">
            Your profile has been locked out after 3 consecutive failed verification attempts. Please unlock using security credentials.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <button
            onClick={handleUnlock}
            disabled={unlocking}
            className="w-full py-3 bg-brand-accent hover:bg-brand-accentHover text-black font-bold text-xs rounded-xl flex items-center justify-center space-x-2"
          >
            {unlocking ? (
              <span className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <KeyRound size={14} />
                <span>Verify and Unlock Account</span>
              </>
            )}
          </button>
          
          <button
            onClick={() => navigate('/login')}
            className="w-full py-3 border border-brand-border hover:bg-brand-cardHover text-brand-textPrimary font-semibold text-xs rounded-xl"
          >
            Back to login
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default LockedUserScreen;
