import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';

export const PrivateRoute: React.FC = () => {
  const { isAuthenticated, isLocked } = useSelector((state: RootState) => state.auth);

  if (isLocked) {
    return <Navigate to="/locked" replace />;
  }

  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
};

export const PublicRoute: React.FC = () => {
  const { isAuthenticated, isLocked } = useSelector((state: RootState) => state.auth);

  if (isLocked) {
    return <Navigate to="/locked" replace />;
  }

  return isAuthenticated ? <Navigate to="/dashboard" replace /> : <Outlet />;
};
export default PrivateRoute;
