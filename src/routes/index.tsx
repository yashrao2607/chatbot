import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout';
import { PrivateRoute, PublicRoute } from '../components/layout/RouteGuards';

// Import Screens (to be implemented next)
import SplashScreen from '../features/auth/SplashScreen';
import LoginScreen from '../features/auth/LoginScreen';
import DashboardScreen from '../features/dashboard/DashboardScreen';
import FdSearchScreen from '../features/fd-discovery/FdSearchScreen';
import FdComparisonScreen from '../features/fd-comparison/FdComparisonScreen';
import FdCalculatorScreen from '../features/fd-calculator/FdCalculatorScreen';
import PortfolioScreen from '../features/portfolio/PortfolioScreen';
import FdDetailsScreen from '../features/fd-discovery/FdDetailsScreen';
import MaturityTrackingScreen from '../features/portfolio/MaturityTrackingScreen';
import ChatAssistantScreen from '../features/chatbot/ChatAssistantScreen';
import UserProfileScreen from '../features/profile/UserProfileScreen';
import SessionExpiredScreen from '../features/auth/SessionExpiredScreen';
import LockedUserScreen from '../features/auth/LockedUserScreen';
import UnauthorizedScreen from '../features/auth/UnauthorizedScreen';
import NotFoundScreen from '../components/feedback/NotFoundScreen';
import VerifyPanScreen from '../features/auth/VerifyPanScreen';
import VerifyAadhaarScreen from '../features/auth/VerifyAadhaarScreen';

const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Public Routes with Guard (prevent logged-in user from visiting login) */}
      <Route element={<PublicRoute />}>
        <Route path="/" element={<SplashScreen />} />
        <Route path="/login" element={<LoginScreen />} />
      </Route>

      {/* General Public Error & Status Pages */}
      <Route path="/session-expired" element={<SessionExpiredScreen />} />
      <Route path="/locked" element={<LockedUserScreen />} />
      <Route path="/unauthorized" element={<UnauthorizedScreen />} />

      {/* Protected Routes (Require Authentication) */}
      <Route element={<PrivateRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<DashboardScreen />} />
          <Route path="/search" element={<FdSearchScreen />} />
          <Route path="/compare" element={<FdComparisonScreen />} />
          <Route path="/calculator" element={<FdCalculatorScreen />} />
          <Route path="/portfolio" element={<PortfolioScreen />} />
          <Route path="/fd/:id" element={<FdDetailsScreen />} />
          <Route path="/maturity" element={<MaturityTrackingScreen />} />
          <Route path="/profile" element={<UserProfileScreen />} />
          <Route path="/verify-pan" element={<VerifyPanScreen />} />
          <Route path="/verify-aadhaar" element={<VerifyAadhaarScreen />} />
        </Route>
      </Route>

      {/* Routes accessible by guests as well (handles auth state dynamically) */}
      <Route element={<AppLayout />}>
        <Route path="/chat" element={<ChatAssistantScreen />} />
      </Route>

      {/* Fallback 404 Route */}
      <Route path="/404" element={<NotFoundScreen />} />
      <Route path="*" element={<Navigate to="/404" replace />} />
    </Routes>
  );
};

export default AppRoutes;
