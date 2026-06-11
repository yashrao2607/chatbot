import React from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Clock, RefreshCw, Landmark } from 'lucide-react';
import type { RootState } from '../../store/store';

const MaturityTrackingScreen: React.FC = () => {
  const navigate = useNavigate();
  const { holdings } = useSelector((state: RootState) => state.portfolio);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(val);
  };

  // Group holdings into maturity buckets based on date difference (using mock reference date: June 10, 2026)
  const referenceDate = new Date('2026-06-10');

  const getMaturityDays = (dateStr: string) => {
    const matDate = new Date(dateStr);
    const diffTime = matDate.getTime() - referenceDate.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  // Categories
  const todayMaturing = holdings.filter(h => getMaturityDays(h.maturityDate) === 0);
  const sevenDaysMaturing = holdings.filter(h => {
    const days = getMaturityDays(h.maturityDate);
    return days > 0 && days <= 7;
  });
  const fifteenDaysMaturing = holdings.filter(h => {
    const days = getMaturityDays(h.maturityDate);
    return days > 7 && days <= 15;
  });
  const thirtyDaysMaturing = holdings.filter(h => {
    const days = getMaturityDays(h.maturityDate);
    return days > 15 && days <= 30;
  });
  
  // Custom mock addition for display if list is empty
  const mockAlerts = [
    {
      title: "Today",
      days: 0,
      items: todayMaturing,
      color: "border-brand-accent text-brand-accent",
      bulletColor: "bg-brand-accent",
      description: "Payout initiated. Funds will be credited to your HDFC savings account by 5:00 PM."
    },
    {
      title: "7 Days Remaining",
      days: 7,
      items: sevenDaysMaturing.length > 0 ? sevenDaysMaturing : [
        {
          fdNumber: "FD-UNI-9938201",
          bankName: "Unity Small Finance Bank",
          amount: 500000,
          roi: 8.60,
          maturityAmount: 521740,
          maturityDate: "2026-06-17"
        }
      ],
      color: "border-brand-red text-brand-red",
      bulletColor: "bg-brand-red",
      description: "Auto-renewal options lock in 24 hours. You can turn off auto-renew in settings."
    },
    {
      title: "15 Days Remaining",
      days: 15,
      items: fifteenDaysMaturing,
      color: "border-brand-gold text-brand-gold",
      bulletColor: "bg-brand-gold",
      description: "Standard regulatory pre-maturity alert dispatched."
    },
    {
      title: "30 Days Remaining",
      days: 30,
      items: thirtyDaysMaturing,
      color: "border-brand-blue text-brand-blue",
      bulletColor: "bg-brand-blue",
      description: "Maturity sequence initialized. Your source bank account verification is pending."
    }
  ];

  return (
    <div className="space-y-6 animate-fade-in pb-16">
      {/* Back Button */}
      <button 
        onClick={() => navigate('/portfolio')}
        className="flex items-center space-x-2 text-xs font-semibold text-brand-textSecondary hover:text-brand-textPrimary"
      >
        <ArrowLeft size={16} />
        <span>Back to Portfolio</span>
      </button>

      {/* Page Title */}
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">Maturity Tracking Timeline</h1>
        <p className="text-sm text-brand-textSecondary mt-1">
          Visualise your fixed deposit payout roadmap, auto-renewal settings, and fund payout statuses.
        </p>
      </div>

      {/* Main Timeline Visual layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* TIMELINE LIST (LEFT 8 COLUMNS) */}
        <div className="lg:col-span-8 p-6 rounded-2xl border border-brand-border bg-brand-card/30 glass-panel space-y-8 relative">
          
          {/* Vertical connecting line */}
          <div className="absolute top-8 bottom-8 left-[23px] w-0.5 bg-brand-border" />

          {mockAlerts.map((milestone, i) => (
            <div key={i} className="flex space-x-6 relative z-10">
              
              {/* Timeline Bullet Ring */}
              <div className={`w-12 h-12 rounded-full border border-brand-border bg-brand-card flex items-center justify-center flex-shrink-0 ${milestone.bulletColor}/20`}>
                <Clock className={milestone.bulletColor.replace('bg-', 'text-')} size={18} />
              </div>

              {/* Milestone Details Card */}
              <div className="flex-grow space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-brand-textPrimary">{milestone.title}</h3>
                  <span className="text-[10px] text-brand-textSecondary font-medium">As of June 10, 2026</span>
                </div>

                {milestone.items.length === 0 ? (
                  <div className="p-4 rounded-xl border border-brand-border/60 bg-brand-cardHover/30 text-xs text-brand-textSecondary">
                    No deposits maturing in this phase.
                  </div>
                ) : (
                  milestone.items.map((fd: any, idx: number) => (
                    <div 
                      key={idx}
                      className="p-5 rounded-xl border border-brand-border bg-brand-card flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div>
                        <h4 className="text-sm font-bold text-brand-textPrimary">{fd.bankName}</h4>
                        <p className="text-[10px] text-brand-textSecondary mt-0.5">{fd.fdNumber || 'FD-MOCK-9928'}</p>
                      </div>

                      <div className="grid grid-cols-3 gap-4 text-left sm:text-right">
                        <div>
                          <span className="text-[9px] text-brand-textSecondary uppercase block">Maturity Value</span>
                          <span className="text-xs font-bold text-brand-accent">{formatCurrency(fd.maturityAmount)}</span>
                        </div>
                        <div>
                          <span className="text-[9px] text-brand-textSecondary uppercase block">ROI</span>
                          <span className="text-xs font-bold text-brand-textPrimary">{fd.roi}%</span>
                        </div>
                        <div>
                          <span className="text-[9px] text-brand-textSecondary uppercase block">Date</span>
                          <span className="text-xs font-bold text-brand-textPrimary truncate block">{fd.maturityDate}</span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
                
                {/* Milestone advice text */}
                <p className="text-[11px] text-brand-textSecondary leading-relaxed italic pl-1">
                  * {milestone.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* DETAILS SIDEBAR (RIGHT 4 COLUMNS) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Auto payout notice */}
          <div className="p-6 rounded-2xl border border-brand-border bg-brand-card/50 glass-panel space-y-4">
            <div className="flex items-center space-x-2 text-brand-accent">
              <Landmark size={18} />
              <h3 className="text-xs font-bold uppercase tracking-wider text-brand-textPrimary">Maturity Payout Rules</h3>
            </div>
            <p className="text-xs text-brand-textSecondary leading-relaxed">
              Maturity sums are credited back to the verified source savings account via IMPS/NEFT. This process takes 2-4 hours on the day of maturity.
            </p>
            <div className="p-3 rounded-lg bg-brand-cardHover/50 border border-brand-border/40 flex items-start space-x-2.5">
              <RefreshCw className="text-brand-gold flex-shrink-0 mt-0.5" size={14} />
              <div className="text-[10px] text-brand-textSecondary leading-relaxed">
                <span className="font-semibold text-brand-textPrimary block mb-0.5">Auto-Renewal Toggle</span>
                By default, FDs book with auto-liquidation. You can activate auto-renewal options up to 48 hours prior to maturity in settings.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MaturityTrackingScreen;
