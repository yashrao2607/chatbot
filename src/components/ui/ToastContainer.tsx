import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { X, CheckCircle, AlertTriangle, AlertCircle, Info } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import type { RootState } from '../../store/store';
import { removeToast } from '../../store/slices/notificationSlice';

const ToastContainer: React.FC = () => {
  const dispatch = useDispatch();
  const { toasts } = useSelector((state: RootState) => state.notification);

  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col space-y-2 w-full max-w-sm pointer-events-none">
      <AnimatePresence>
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onClose={() => dispatch(removeToast(toast.id))} />
        ))}
      </AnimatePresence>
    </div>
  );
};

interface ToastItemProps {
  toast: {
    id: string;
    message: string;
    type: 'success' | 'error' | 'info' | 'warning';
    duration?: number;
  };
  onClose: () => void;
}

const ToastItem: React.FC<ToastItemProps> = ({ toast, onClose }) => {
  const duration = toast.duration || 4000;

  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, duration);
    return () => clearTimeout(timer);
  }, [duration, onClose]);

  const icons = {
    success: <CheckCircle className="text-[#00b894] flex-shrink-0" size={18} />,
    error: <AlertCircle className="text-[#ef4444] flex-shrink-0" size={18} />,
    warning: <AlertTriangle className="text-[#f59e0b] flex-shrink-0" size={18} />,
    info: <Info className="text-[#3b82f6] flex-shrink-0" size={18} />,
  };

  const borders = {
    success: 'border-[#00b894]/30 bg-[#080c14]/90',
    error: 'border-[#ef4444]/30 bg-[#080c14]/90',
    warning: 'border-[#f59e0b]/30 bg-[#080c14]/90',
    info: 'border-[#3b82f6]/30 bg-[#080c14]/90',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9, y: -10 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className={`pointer-events-auto flex items-center justify-between p-4 rounded-xl border glass-panel ${borders[toast.type]} shadow-lg`}
    >
      <div className="flex items-center space-x-3 pr-2">
        {icons[toast.type]}
        <p className="text-sm font-medium text-brand-textPrimary">{toast.message}</p>
      </div>
      <button 
        onClick={onClose}
        className="text-brand-textSecondary hover:text-brand-textPrimary transition-colors duration-150 p-1 hover:bg-brand-cardHover rounded-lg"
      >
        <X size={14} />
      </button>
    </motion.div>
  );
};

export default ToastContainer;
