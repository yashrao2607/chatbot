import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, ShieldAlert, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

const SessionExpiredScreen: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-brand-bg flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[400px] h-[400px] bg-brand-accent/5 rounded-full blur-[100px] pointer-events-none animate-pulse" />

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md p-8 rounded-2xl border border-brand-border bg-brand-card/50 glass-panel text-center space-y-6 relative z-10"
      >
        <div className="w-16 h-16 rounded-full bg-brand-red/10 border border-brand-red/25 text-brand-red flex items-center justify-center mx-auto">
          <Clock size={28} />
        </div>

        <div className="space-y-2">
          <h2 className="text-xl font-bold text-brand-textPrimary">Session Expired</h2>
          <p className="text-xs text-brand-textSecondary leading-relaxed">
            Your login session expired due to 5 minutes of inactivity for security reasons.
          </p>
        </div>

        <button
          onClick={() => navigate('/login')}
          className="w-full py-3 bg-brand-accent hover:bg-brand-accentHover text-black font-bold text-xs rounded-xl flex items-center justify-center space-x-2"
        >
          <span>Log back in</span>
          <ArrowRight size={14} />
        </button>
      </motion.div>
    </div>
  );
};

export default SessionExpiredScreen;
