import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Briefcase, Download, ArrowUpRight, ShieldAlert } from 'lucide-react';
import type { RootState } from '../../store/store';
import type { UserHolding } from '../../services/mockData';

type PortfolioTab = 'ALL' | 'ACTIVE' | 'MATURED' | 'MATURING_SOON';

const PortfolioScreen: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<PortfolioTab>('ALL');

  // Pull holdings from Redux store
  const { holdings } = useSelector((state: RootState) => state.portfolio);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(val);
  };

  // Filter holdings based on selected tab
  const filteredHoldings = holdings.filter((h) => {
    if (activeTab === 'ALL') return true;
    return h.status === activeTab;
  });

  const tabLabels: { type: PortfolioTab; label: string; count: number }[] = [
    { type: 'ALL', label: 'All FDs', count: holdings.length },
    { type: 'ACTIVE', label: 'Active', count: holdings.filter(h => h.status === 'ACTIVE').length },
    { type: 'MATURED', label: 'Matured', count: holdings.filter(h => h.status === 'MATURED').length },
    { type: 'MATURING_SOON', label: 'Maturing Soon', count: holdings.filter(h => h.status === 'MATURING_SOON').length },
  ];

  return (
    <div className="space-y-6 animate-fade-in pb-16">
      {/* Title */}
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">Your FD Portfolio</h1>
        <p className="text-sm text-brand-textSecondary mt-1">
          Monitor your asset allocations, check interest payouts, and track upcoming maturity timelines.
        </p>
      </div>

      {/* Tabs list */}
      <div className="flex border-b border-brand-border overflow-x-auto pb-px">
        {tabLabels.map((tab) => (
          <button
            key={tab.type}
            onClick={() => setActiveTab(tab.type)}
            className={`py-3.5 px-5 text-sm font-semibold border-b-2 whitespace-nowrap flex items-center space-x-2 transition-all relative ${
              activeTab === tab.type
                ? 'border-brand-accent text-brand-accent font-bold'
                : 'border-transparent text-brand-textSecondary hover:text-brand-textPrimary'
            }`}
          >
            <span>{tab.label}</span>
            <span className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold ${
              activeTab === tab.type
                ? 'bg-brand-accent/20 text-brand-accent'
                : 'bg-brand-cardHover text-brand-textSecondary'
            }`}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Holdings Listing */}
      {filteredHoldings.length === 0 ? (
        <div className="p-16 border border-brand-border rounded-2xl bg-brand-card/25 text-center flex flex-col items-center">
          <Briefcase className="text-brand-textSecondary mb-3" size={32} />
          <h4 className="text-sm font-bold">No FDs found in this category</h4>
          <p className="text-xs text-brand-textSecondary mt-1">
            {activeTab === 'MATURING_SOON' 
              ? 'You have no FDs maturing within the next 30 days.' 
              : 'You have no holdings under this section.'}
          </p>
          <button
            onClick={() => navigate('/search')}
            className="mt-4 px-5 py-2.5 rounded-xl bg-brand-accent text-white font-semibold text-xs"
          >
            Explore FDs
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredHoldings.map((fd) => {
            const isMaturingSoon = fd.status === 'MATURING_SOON';
            const isMatured = fd.status === 'MATURED';

            return (
              <motion.div
                key={fd.id}
                layoutId={`fd-card-${fd.id}`}
                className={`p-6 rounded-2xl border bg-brand-card/50 hover:bg-brand-cardHover/30 transition-all duration-200 flex flex-col justify-between relative overflow-hidden ${
                  isMaturingSoon 
                    ? 'border-brand-red/40' 
                    : isMatured 
                      ? 'border-brand-border/60' 
                      : 'border-brand-border'
                }`}
              >
                {/* Glow alert for maturing soon */}
                {isMaturingSoon && (
                  <div className="absolute top-0 left-0 right-0 h-1 bg-brand-red shadow-[0_0_10px_rgba(239,68,68,0.5)]" />
                )}

                {/* Card Top Header */}
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-extrabold text-brand-textPrimary">{fd.bankName}</h3>
                    <p className="text-[10px] text-brand-textSecondary mt-0.5 font-medium">{fd.fdNumber}</p>
                  </div>

                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                    isMaturingSoon
                      ? 'bg-brand-red/10 text-brand-red border-brand-red/25'
                      : isMatured
                        ? 'bg-brand-border text-brand-textSecondary border-brand-border'
                        : 'bg-brand-accent/10 text-brand-accent border-brand-accent/25'
                  }`}>
                    {isMaturingSoon ? 'Maturing Soon' : fd.status}
                  </span>
                </div>

                {/* Details grid */}
                <div className="grid grid-cols-2 gap-4 mt-6 pt-4 border-t border-brand-border/50 text-left">
                  <div>
                    <span className="text-[10px] text-brand-textSecondary uppercase tracking-wider block">Principal Amount</span>
                    <span className="text-base font-extrabold mt-0.5 block">{formatCurrency(fd.amount)}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-brand-textSecondary uppercase tracking-wider block">Interest Rate</span>
                    <span className="text-base font-extrabold text-brand-accent mt-0.5 block">{fd.roi}% p.a.</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-brand-textSecondary uppercase tracking-wider block">Interest Payout</span>
                    <span className="text-xs font-semibold text-brand-textPrimary mt-0.5 block uppercase">{fd.payoutType}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-brand-textSecondary uppercase tracking-wider block">Maturity Date</span>
                    <span className="text-xs font-semibold text-brand-textPrimary mt-0.5 block">{fd.maturityDate}</span>
                  </div>
                </div>

                {/* estimated returns */}
                <div className="mt-5 p-3 rounded-xl bg-brand-cardHover/50 border border-brand-border/30 flex items-center justify-between">
                  <div>
                    <span className="text-[9px] text-brand-textSecondary uppercase tracking-wider block">Estimated Yield</span>
                    <span className="text-xs font-bold text-[#10b981] mt-0.5 block">+{formatCurrency(fd.interestEarned)}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[9px] text-brand-textSecondary uppercase tracking-wider block">Maturity Value</span>
                    <span className="text-xs font-bold text-[#10b981] mt-0.5 block">{formatCurrency(fd.maturityAmount)}</span>
                  </div>
                </div>

                {/* Action CTA buttons */}
                <div className="flex items-center justify-between mt-6 pt-4 border-t border-brand-border/40">
                  <a
                    href="https://api.blostem.com/certificates/sample.pdf"
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center space-x-1.5 text-xs font-bold text-brand-textSecondary hover:text-brand-textPrimary transition-colors"
                  >
                    <Download size={14} />
                    <span>FD Receipt</span>
                  </a>

                  {isMaturingSoon ? (
                    <button
                      onClick={() => navigate('/maturity')}
                      className="flex items-center space-x-1 text-xs font-bold text-brand-red hover:underline"
                    >
                      <ShieldAlert size={14} className="animate-pulse" />
                      <span>Track In Maturity Timeline</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => navigate('/maturity')}
                      className="flex items-center space-x-1 text-xs font-bold text-brand-accent hover:underline"
                    >
                      <span>Track Maturity</span>
                      <ArrowUpRight size={14} />
                    </button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default PortfolioScreen;
