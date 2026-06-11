import React, { useEffect } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { Home, Search, Briefcase, MessageSquare, User, LogOut, ArrowLeftRight } from 'lucide-react';
import type { RootState } from '../../store/store';
import { logout } from '../../store/slices/authSlice';
import { useSessionTimeout } from '../../hooks/useSessionTimeout';
import { fetchHoldingsStart, fetchHoldingsSuccess, fetchHoldingsFailure } from '../../store/slices/portfolioSlice';
import apiClient, { getApiMode, setApiMode } from '../../services/api';
import FloatingChatbot from '../feedback/FloatingChatbot';

const AppLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  
  // Monitor session timeout
  useSessionTimeout();

  const { user, isAuthenticated } = useSelector((state: RootState) => state.auth);

  // Auto-fetch portfolio details upon login
  useEffect(() => {
    if (isAuthenticated && user) {
      dispatch(fetchHoldingsStart());
      apiClient.get('/portfolio/holdings')
        .then((res) => {
          dispatch(fetchHoldingsSuccess(res.data.holdings));
        })
        .catch((err) => {
          dispatch(fetchHoldingsFailure(err?.response?.data?.message || err?.message || 'Failed to fetch holdings'));
        });
    }
  }, [isAuthenticated, user, dispatch]);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const navItems = [
    { label: 'Home', path: '/dashboard', icon: Home },
    { label: 'Discover', path: '/search', icon: Search },
    { label: 'Compare', path: '/compare', icon: ArrowLeftRight },
    { label: 'Portfolio', path: '/portfolio', icon: Briefcase },
    { label: 'Assistant', path: '/chat', icon: MessageSquare },
    { label: 'Profile', path: '/profile', icon: User },
  ];

  return (
    <div className="min-h-screen bg-brand-bg text-brand-textPrimary flex flex-col md:flex-row pb-16 md:pb-0">
      {/* Sidebar for Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-brand-card border-r border-brand-border h-screen sticky top-0">
        <div className="p-6 border-b border-brand-border flex items-center justify-between">
          <div className="flex items-center space-x-2 cursor-pointer" onClick={() => navigate('/dashboard')}>
            <div className="w-8 h-8 rounded-lg bg-brand-accent flex items-center justify-center font-bold text-white shadow-md cyber-glow">
              B
            </div>
            <span className="text-xl font-bold tracking-wider text-brand-textPrimary">BLOSTEM</span>
          </div>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 text-sm font-medium ${
                  isActive
                    ? 'bg-brand-accent text-white font-semibold shadow-lg shadow-brand-accent/20'
                    : 'text-brand-textSecondary hover:text-brand-textPrimary hover:bg-brand-cardHover'
                }`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-brand-border space-y-4">
          {/* API Mode Switcher */}
          <div className="p-3 bg-brand-bg rounded-xl border border-brand-border flex items-center justify-between text-xs">
            <span className="font-semibold text-brand-textSecondary">API Mode:</span>
            <button
              onClick={() => setApiMode(getApiMode() === 'mock' ? 'live' : 'mock')}
              className={`px-2 py-1 rounded text-[10px] font-bold uppercase transition-all cursor-pointer ${
                getApiMode() === 'live'
                  ? 'bg-brand-accent text-white'
                  : 'bg-emerald-600/15 text-emerald-600 border border-emerald-600/30'
              }`}
            >
              {getApiMode() === 'live' ? '⚡ Live' : '⚙️ Mock'}
            </button>
          </div>

          {user && (
            <div className="flex items-center space-x-3 p-2 rounded-xl bg-brand-cardHover/50">
              <div className="w-10 h-10 rounded-full bg-brand-border flex items-center justify-center font-semibold text-brand-accent">
                {user.name.substring(0, 2)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate">{user.name}</p>
                <p className="text-xs text-brand-textSecondary truncate">{user.email}</p>
              </div>
            </div>
          )}
          
          <button
            onClick={handleLogout}
            className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-brand-red hover:bg-brand-red/10 transition-colors duration-200 text-sm font-medium cursor-pointer"
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header for Mobile */}
        <header className="md:hidden flex items-center justify-between p-4 bg-brand-card border-b border-brand-border sticky top-0 z-40">
          <div className="flex items-center space-x-2" onClick={() => navigate('/dashboard')}>
            <div className="w-7 h-7 rounded-lg bg-brand-accent flex items-center justify-center font-bold text-white shadow-md">
              B
            </div>
            <span className="text-lg font-bold tracking-wider text-brand-textPrimary">BLOSTEM</span>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={() => setApiMode(getApiMode() === 'mock' ? 'live' : 'mock')}
              className={`px-2 py-1 rounded text-[9px] font-bold uppercase transition-all cursor-pointer ${
                getApiMode() === 'live'
                  ? 'bg-brand-accent text-white'
                  : 'bg-emerald-600/15 text-emerald-600 border border-emerald-600/30'
              }`}
            >
              {getApiMode() === 'live' ? '⚡ Live' : '⚙️ Mock'}
            </button>
            {user && (
              <div 
                onClick={() => navigate('/profile')}
                className="w-8 h-8 rounded-full bg-brand-accent/20 border border-brand-accent flex items-center justify-center font-semibold text-brand-accent text-xs cursor-pointer"
              >
                {user.name.substring(0, 2)}
              </div>
            )}
          </div>
        </header>

        {/* Dynamic page contents */}
        <main className="flex-grow p-4 md:p-8 max-w-7xl mx-auto w-full">
          <Outlet />
        </main>
      </div>

      {/* Bottom Navigation for Mobile */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bottom-nav-glass flex justify-around py-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`flex flex-col items-center py-1 px-3 rounded-xl transition-all duration-200 ${
                isActive ? 'text-brand-accent' : 'text-brand-textSecondary'
              }`}
            >
              <Icon size={20} className={isActive ? 'scale-110' : ''} />
              <span className="text-[10px] mt-1 font-medium">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Floating Chatbot Widget for Booking / Overall Guidance */}
      <FloatingChatbot />
    </div>
  );
};

export default AppLayout;
