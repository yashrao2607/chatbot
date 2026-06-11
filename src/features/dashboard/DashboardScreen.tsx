import React from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  TrendingUp, Wallet, ShieldAlert, Award, Percent, Calendar, 
  Search, ArrowLeftRight, Calculator, MessageSquare, AlertCircle, ArrowUpRight
} from 'lucide-react';
import type { RootState } from '../../store/store';

const DashboardScreen: React.FC = () => {
  const navigate = useNavigate();
  
  // Pull portfolio metrics and user info from Redux store
  const { user } = useSelector((state: RootState) => state.auth);
  const { 
    holdings, totalInvestment, activeCount, maturingSoonCount, 
    totalReturns, averageInterestRate, highestYieldFd, isLoading 
  } = useSelector((state: RootState) => state.portfolio);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(val);
  };

  // Quick action configs
  const actions = [
    { label: 'Search FDs', icon: Search, path: '/search', color: 'text-brand-accent bg-brand-accent/10 border-brand-accent/20' },
    { label: 'Compare FDs', icon: ArrowLeftRight, path: '/compare', color: 'text-brand-blue bg-brand-blue/10 border-brand-blue/20' },
    { label: 'FD Calculator', icon: Calculator, path: '/calculator', color: 'text-brand-gold bg-brand-gold/10 border-brand-gold/20' },
    { label: 'AI Assistant', icon: MessageSquare, path: '/chat', color: 'text-purple-400 bg-purple-400/10 border-purple-400/20' },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome & Greetings Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between space-y-4 md:space-y-0">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
            Namaste, {user?.name.split(' ')[0]}
          </h1>
          <p className="text-sm text-brand-textSecondary mt-1">
            Here is your Fixed Deposit overview as of today.
          </p>
        </div>

        {/* Dynamic Maturity Banner Alert */}
        {maturingSoonCount > 0 && (
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            onClick={() => navigate('/maturity')}
            className="flex items-center space-x-3 p-3.5 rounded-xl border border-brand-red/30 bg-brand-red/10 cursor-pointer hover:bg-brand-red/15 transition-all duration-200"
          >
            <ShieldAlert className="text-brand-red animate-bounce" size={20} />
            <div className="text-left">
              <p className="text-xs font-bold text-brand-red">FD Maturing Soon!</p>
              <p className="text-[11px] text-brand-textSecondary mt-0.5">
                You have {maturingSoonCount} deposit(s) reaching maturity within 30 days. Click to track.
              </p>
            </div>
            <ArrowUpRight size={16} className="text-brand-red ml-1" />
          </motion.div>
        )}
      </div>

      {/* KPI Cards Grid (6 Dashboard Cards) */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
        {/* Card 1: Total Investment */}
        <div className="p-5 rounded-2xl border border-brand-border bg-brand-card/50 glass-panel flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-xs font-semibold text-brand-textSecondary uppercase tracking-wider">Total Investment</span>
            <Wallet className="text-brand-accent" size={18} />
          </div>
          <div className="mt-4">
            <h3 className="text-lg md:text-2xl font-bold tracking-tight">
              {isLoading ? '...' : formatCurrency(totalInvestment)}
            </h3>
            <p className="text-[10px] text-brand-accent mt-1 flex items-center space-x-1">
              <span>●</span> <span>Active Principal Only</span>
            </p>
          </div>
        </div>

        {/* Card 2: Active FDs */}
        <div className="p-5 rounded-2xl border border-brand-border bg-brand-card/50 glass-panel flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-xs font-semibold text-brand-textSecondary uppercase tracking-wider">Active FDs</span>
            <Calendar className="text-brand-blue" size={18} />
          </div>
          <div className="mt-4">
            <h3 className="text-lg md:text-2xl font-bold tracking-tight">
              {isLoading ? '...' : activeCount}
            </h3>
            <p className="text-[10px] text-brand-textSecondary mt-1">
              Across {holdings.length} total accounts
            </p>
          </div>
        </div>

        {/* Card 3: Maturing Soon */}
        <div className="p-5 rounded-2xl border border-brand-border bg-brand-card/50 glass-panel flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-xs font-semibold text-brand-textSecondary uppercase tracking-wider">Maturing Soon</span>
            <ShieldAlert className={maturingSoonCount > 0 ? 'text-brand-red animate-pulse' : 'text-brand-textSecondary'} size={18} />
          </div>
          <div className="mt-4">
            <h3 className={`text-lg md:text-2xl font-bold tracking-tight ${maturingSoonCount > 0 ? 'text-brand-red' : ''}`}>
              {isLoading ? '...' : maturingSoonCount}
            </h3>
            <p className="text-[10px] text-brand-textSecondary mt-1">
              Next 30 days window
            </p>
          </div>
        </div>

        {/* Card 4: Total Returns */}
        <div className="p-5 rounded-2xl border border-brand-border bg-brand-card/50 glass-panel flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-xs font-semibold text-brand-textSecondary uppercase tracking-wider">Total Returns</span>
            <TrendingUp className="text-[#10b981]" size={18} />
          </div>
          <div className="mt-4">
            <h3 className="text-lg md:text-2xl font-bold tracking-tight text-[#10b981]">
              {isLoading ? '...' : formatCurrency(totalReturns)}
            </h3>
            <p className="text-[10px] text-brand-textSecondary mt-1">
              Estimated interest earned
            </p>
          </div>
        </div>

        {/* Card 5: Average Interest Rate */}
        <div className="p-5 rounded-2xl border border-brand-border bg-brand-card/50 glass-panel flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-xs font-semibold text-brand-textSecondary uppercase tracking-wider">Avg Interest Rate</span>
            <Percent className="text-brand-gold" size={18} />
          </div>
          <div className="mt-4">
            <h3 className="text-lg md:text-2xl font-bold tracking-tight text-brand-gold">
              {isLoading ? '...' : `${averageInterestRate}%`}
            </h3>
            <p className="text-[10px] text-brand-textSecondary mt-1">
              Weighted by deposit size
            </p>
          </div>
        </div>

        {/* Card 6: Highest Yield FD */}
        <div className="p-5 rounded-2xl border border-brand-border bg-brand-card/50 glass-panel flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-xs font-semibold text-brand-textSecondary uppercase tracking-wider">Highest Yield FD</span>
            <Award className="text-purple-400" size={18} />
          </div>
          <div className="mt-4">
            <h3 className="text-lg md:text-2xl font-bold tracking-tight text-purple-400">
              {isLoading ? '...' : highestYieldFd ? `${highestYieldFd.roi}%` : 'N/A'}
            </h3>
            <p className="text-[10px] text-brand-textSecondary mt-1 truncate">
              {highestYieldFd ? highestYieldFd.bankName : 'No active deposits'}
            </p>
          </div>
        </div>
      </div>

      {/* Quick Actions Shortcuts */}
      <div className="space-y-4">
        <h3 className="text-base font-bold uppercase tracking-wider text-brand-textSecondary">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {actions.map((act) => {
            const Icon = act.icon;
            return (
              <button
                key={act.path}
                onClick={() => navigate(act.path)}
                className={`p-4 rounded-xl border flex items-center space-x-3 hover:scale-[1.02] active:scale-[0.98] transition-all duration-150 text-left ${act.color} group`}
              >
                <Icon size={20} className="group-hover:rotate-6 transition-transform duration-200" />
                <span className="text-sm font-semibold text-brand-textPrimary">{act.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Recent Fixed Deposits Summary */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold uppercase tracking-wider text-brand-textSecondary">Active Holdings</h3>
          <button 
            onClick={() => navigate('/portfolio')}
            className="text-xs font-semibold text-brand-accent hover:underline flex items-center space-x-1"
          >
            <span>View All</span>
            <ArrowUpRight size={14} />
          </button>
        </div>

        {holdings.length === 0 ? (
          <div className="p-8 rounded-2xl border border-brand-border bg-brand-card/25 text-center flex flex-col items-center">
            <AlertCircle className="text-brand-textSecondary mb-2" size={32} />
            <p className="text-sm font-medium text-brand-textSecondary">No active holdings found.</p>
            <button
              onClick={() => navigate('/search')}
              className="mt-3 px-4 py-2 rounded-lg bg-brand-accent text-white font-semibold text-xs"
            >
              Invest in your first FD
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {holdings.slice(0, 4).map((fd) => (
              <div 
                key={fd.id}
                onClick={() => navigate(`/fd/${fd.bankId}`)}
                className="p-5 rounded-2xl border border-brand-border bg-brand-card hover:bg-brand-cardHover/70 hover:border-brand-accent/30 transition-all duration-200 cursor-pointer flex flex-col justify-between"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="text-sm font-bold">{fd.bankName}</h4>
                    <p className="text-[10px] text-brand-textSecondary mt-0.5">{fd.fdNumber}</p>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                    fd.status === 'MATURING_SOON' 
                      ? 'bg-brand-red/10 text-brand-red border border-brand-red/25'
                      : fd.status === 'MATURED'
                        ? 'bg-brand-textSecondary/10 text-brand-textSecondary border border-brand-textSecondary/25'
                        : 'bg-brand-accent/10 text-brand-accent border border-brand-accent/25'
                  }`}>
                    {fd.status.replace('_', ' ')}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-brand-border/50 text-left">
                  <div>
                    <span className="text-[9px] text-brand-textSecondary uppercase tracking-wider block">Principal</span>
                    <span className="text-xs font-bold">{formatCurrency(fd.amount)}</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-brand-textSecondary uppercase tracking-wider block">ROI</span>
                    <span className="text-xs font-bold text-brand-accent">{fd.roi}%</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-brand-textSecondary uppercase tracking-wider block">Matures</span>
                    <span className="text-xs font-bold truncate block">{fd.maturityDate}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardScreen;
