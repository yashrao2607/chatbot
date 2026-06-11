import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, Home, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';

const UnauthorizedScreen: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-brand-bg flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[400px] h-[400px] bg-brand-accent/5 rounded-full blur-[100px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md p-8 rounded-2xl border border-brand-border bg-brand-card/50 glass-panel text-center space-y-6 relative z-10"
      >
        <div className="w-16 h-16 rounded-full bg-brand-red/10 border border-brand-red/25 text-brand-red flex items-center justify-center mx-auto">
          <ShieldAlert size={28} />
        </div>

        <div className="space-y-2">
          <h2 className="text-xl font-bold text-brand-textPrimary">Access Denied</h2>
          <p className="text-xs text-brand-textSecondary leading-relaxed">
            You do not have the required permissions to access this screen.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <button
            onClick={() => navigate('/dashboard')}
            className="w-full py-3 bg-brand-accent hover:bg-brand-accentHover text-black font-bold text-xs rounded-xl flex items-center justify-center space-x-2"
          >
            <Home size={14} />
            <span>Go to dashboard</span>
          </button>
          
          <button
            onClick={() => navigate(-1)}
            className="w-full py-3 border border-brand-border hover:bg-brand-cardHover text-brand-textPrimary font-semibold text-xs rounded-xl flex items-center justify-center space-x-2"
          >
            <ArrowLeft size={14} />
            <span>Go Back</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default UnauthorizedScreen;
