import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

const SplashScreen: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate('/login');
    }, 2200);
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="min-h-screen bg-brand-bg flex flex-col items-center justify-center relative overflow-hidden">
      {/* Dynamic background glow shapes */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-accent/5 rounded-full blur-[100px] pointer-events-none animate-pulse-slow" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-brand-blue/5 rounded-full blur-[100px] pointer-events-none animate-pulse-slow" />

      <div className="z-10 flex flex-col items-center space-y-4">
        {/* Animated Icon */}
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: [0.5, 1.1, 1], opacity: 1 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="w-20 h-20 rounded-2xl bg-brand-accent flex items-center justify-center font-extrabold text-black text-4xl shadow-xl shadow-brand-accent/25 cyber-glow"
        >
          B
        </motion.div>

        {/* Animated Brand Name */}
        <motion.h1
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="text-3xl font-extrabold tracking-widest text-brand-textPrimary mt-4"
        >
          BLOSTEM
        </motion.h1>

        {/* Animated Tagline */}
        <motion.p
          initial={{ y: 15, opacity: 0 }}
          animate={{ y: 0, opacity: 0.7 }}
          transition={{ delay: 0.5, duration: 0.6 }}
          className="text-sm tracking-wide text-brand-textSecondary text-center max-w-xs"
        >
          Fixed Deposit Discovery & Portfolio Assistant
        </motion.p>
      </div>

      {/* Modern Loader indicator */}
      <div className="absolute bottom-16 left-0 right-0 flex justify-center">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: 140 }}
          transition={{ duration: 1.8, ease: 'easeInOut' }}
          className="h-1 bg-brand-accent rounded-full shadow-[0_0_10px_rgba(0,184,148,0.5)]"
        />
      </div>
    </div>
  );
};

export default SplashScreen;
