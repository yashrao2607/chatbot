import { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import type { RootState } from '../store/store';
import { sessionExpired } from '../store/slices/authSlice';
import { addToast } from '../store/slices/notificationSlice';

const TIMEOUT_DURATION = 5 * 60 * 1000; // 5 minutes inactivity in production, customizable

export const useSessionTimeout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated } = useSelector((state: RootState) => state.auth);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const resetTimer = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    if (!isAuthenticated) return;

    timerRef.current = setTimeout(() => {
      // Trigger session expired
      dispatch(sessionExpired());
      dispatch(addToast({
        message: 'Your session expired due to inactivity. Please log in again.',
        type: 'warning'
      }));
      navigate('/session-expired');
    }, TIMEOUT_DURATION);
  };

  useEffect(() => {
    if (!isAuthenticated) {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      return;
    }

    const events = ['mousemove', 'mousedown', 'click', 'scroll', 'keypress', 'touchstart'];
    
    // Set initial timer
    resetTimer();

    const handleActivity = () => {
      resetTimer();
    };

    events.forEach(event => {
      window.addEventListener(event, handleActivity);
    });

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      events.forEach(event => {
        window.removeEventListener(event, handleActivity);
      });
    };
  }, [isAuthenticated]);
};
export default useSessionTimeout;
