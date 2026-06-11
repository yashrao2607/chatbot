import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Calculator, Percent, Calendar, Wallet, TrendingUp, HelpCircle } from 'lucide-react';

type FdScheme = 'CUMULATIVE' | 'MONTHLY' | 'QUARTERLY' | 'SIMPLE';

const FdCalculatorScreen: React.FC = () => {
  const [amount, setAmount] = useState<number>(100000);
  const [rate, setRate] = useState<number>(7.5);
  const [tenureMonths, setTenureMonths] = useState<number>(12);
  const [scheme, setScheme] = useState<FdScheme>('CUMULATIVE');

  const [result, setResult] = useState({
    interestEarned: 0,
    maturityValue: 0,
    annualYield: 0,
  });

  // Calculate FD returns dynamically based on scheme selections
  useEffect(() => {
    const P = amount;
    const r = rate / 100;
    const t = tenureMonths / 12; // tenure in years

    let interest = 0;
    let maturity = 0;

    if (scheme === 'CUMULATIVE') {
      // Cumulative: Compounded quarterly: A = P * (1 + r/n)^(n*t) where n = 4
      const n = 4;
      maturity = P * Math.pow(1 + r / n, n * t);
      interest = maturity - P;
    } else if (scheme === 'MONTHLY') {
      // Non-Cumulative Monthly: Paid out monthly, simple interest per month
      interest = P * r * t;
      maturity = P; // Principal returned, interest paid out
    } else if (scheme === 'QUARTERLY') {
      // Non-Cumulative Quarterly: Paid out quarterly
      interest = P * r * t;
      maturity = P;
    } else {
      // Simple FD: Simple Interest A = P * (1 + r*t)
      maturity = P * (1 + r * t);
      interest = maturity - P;
    }

    const interestRounded = Math.round(interest);
    const maturityRounded = Math.round(maturity);
    
    // Annualized Yield = (Total Interest / Principal) / tenure in years * 100
    const yieldPercentage = t > 0 ? Number(((interestRounded / P) / t * 100).toFixed(2)) : rate;

    setResult({
      interestEarned: interestRounded,
      maturityValue: maturityRounded,
      annualYield: yieldPercentage,
    });
  }, [amount, rate, tenureMonths, scheme]);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(val);
  };

  // SVG ring calculations for Principal vs Interest breakdown
  const total = amount + result.interestEarned;
  const principalPercentage = (amount / total) * 100;
  const interestPercentage = (result.interestEarned / total) * 100;
  const strokeDash = 251.2; // 2 * PI * r where r = 40
  const principalOffset = strokeDash * (1 - principalPercentage / 100);
  const interestOffset = strokeDash * (1 - interestPercentage / 100);

  return (
    <div className="space-y-6 animate-fade-in pb-16">
      {/* Title */}
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">Fixed Deposit Calculator</h1>
        <p className="text-sm text-brand-textSecondary mt-1">
          Estimate interest payouts, maturity totals, and yield percentages instantly.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* INPUT PANEL (LEFT 7 COLUMNS) */}
        <div className="lg:col-span-7 p-6 rounded-2xl border border-brand-border bg-brand-card/30 glass-panel space-y-6">
          <div className="flex items-center space-x-3 text-brand-accent mb-2">
            <Calculator size={22} className="cyber-glow" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-brand-textPrimary">Calculator Inputs</h3>
          </div>

          {/* Deposit Amount Slider */}
          <div className="space-y-3">
            <div className="flex justify-between">
              <label className="text-xs font-bold text-brand-textSecondary uppercase tracking-wider">Deposit Amount</label>
              <span className="text-sm font-bold text-brand-accent">{formatCurrency(amount)}</span>
            </div>
            <input
              type="range"
              min={10000}
              max={10000000}
              step={10000}
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="w-full h-1.5 bg-brand-border rounded-lg appearance-none cursor-pointer accent-brand-accent"
            />
            <div className="flex justify-between text-[10px] text-brand-textSecondary font-medium">
              <span>₹10,000</span>
              <span>₹1 Crore</span>
            </div>
          </div>

          {/* Interest Rate Slider */}
          <div className="space-y-3">
            <div className="flex justify-between">
              <label className="text-xs font-bold text-brand-textSecondary uppercase tracking-wider">Interest Rate (% p.a.)</label>
              <span className="text-sm font-bold text-brand-accent">{rate}%</span>
            </div>
            <input
              type="range"
              min={3}
              max={15}
              step={0.1}
              value={rate}
              onChange={(e) => setRate(Number(e.target.value))}
              className="w-full h-1.5 bg-brand-border rounded-lg appearance-none cursor-pointer accent-brand-accent"
            />
            <div className="flex justify-between text-[10px] text-brand-textSecondary font-medium">
              <span>3%</span>
              <span>15%</span>
            </div>
          </div>

          {/* Tenure Slider */}
          <div className="space-y-3">
            <div className="flex justify-between">
              <label className="text-xs font-bold text-brand-textSecondary uppercase tracking-wider">Tenure (Months)</label>
              <span className="text-sm font-bold text-brand-accent">
                {tenureMonths} Months ({Number((tenureMonths / 12).toFixed(1))} Yr)
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={60}
              step={1}
              value={tenureMonths}
              onChange={(e) => setTenureMonths(Number(e.target.value))}
              className="w-full h-1.5 bg-brand-border rounded-lg appearance-none cursor-pointer accent-brand-accent"
            />
            <div className="flex justify-between text-[10px] text-brand-textSecondary font-medium">
              <span>1 Month</span>
              <span>60 Months (5 Yrs)</span>
            </div>
          </div>

          {/* Scheme / Compounding selector */}
          <div className="space-y-3">
            <label className="text-xs font-bold text-brand-textSecondary uppercase tracking-wider block">FD Payout Scheme</label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {[
                { type: 'CUMULATIVE', label: 'Cumulative', desc: 'Quarterly Compounded' },
                { type: 'MONTHLY', label: 'Monthly', desc: 'Non-Cumulative Payout' },
                { type: 'QUARTERLY', label: 'Quarterly', desc: 'Non-Cumulative Payout' },
                { type: 'SIMPLE', label: 'Simple', desc: 'Simple Interest only' },
              ].map((opt) => (
                <button
                  key={opt.type}
                  onClick={() => setScheme(opt.type as FdScheme)}
                  className={`p-3 rounded-xl border text-left flex flex-col justify-between transition-all duration-150 ${
                    scheme === opt.type
                      ? 'border-brand-accent bg-brand-accent/5 text-brand-accent shadow'
                      : 'border-brand-border bg-brand-card text-brand-textSecondary hover:text-brand-textPrimary'
                  }`}
                >
                  <span className="text-xs font-bold">{opt.label}</span>
                  <span className="text-[8px] opacity-75 mt-1">{opt.desc}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* OUTPUT ANALYSIS PANEL (RIGHT 5 COLUMNS) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Result card */}
          <div className="p-6 rounded-2xl border border-brand-border bg-brand-card/50 glass-panel flex flex-col justify-between relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-brand-accent/5 rounded-full blur-2xl pointer-events-none" />

            <div className="space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-brand-textSecondary">Calculated Returns</h3>
              
              <div className="flex items-baseline justify-between py-2 border-b border-brand-border/40">
                <span className="text-xs text-brand-textSecondary">Principal Amount</span>
                <span className="text-sm font-bold">{formatCurrency(amount)}</span>
              </div>

              <div className="flex items-baseline justify-between py-2 border-b border-brand-border/40">
                <span className="text-xs text-brand-textSecondary">Total Interest Earned</span>
                <span className="text-sm font-bold text-brand-accent">+{formatCurrency(result.interestEarned)}</span>
              </div>

              <div className="flex items-baseline justify-between py-2 border-b border-brand-border/40">
                <span className="text-xs text-brand-textSecondary">Annualised Yield</span>
                <span className="text-sm font-bold text-brand-gold">{result.annualYield}%</span>
              </div>

              <div className="pt-4 flex flex-col">
                <span className="text-xs text-brand-textSecondary uppercase tracking-wider">Maturity Value</span>
                <span className="text-3xl font-extrabold text-[#10b981] mt-1">
                  {formatCurrency(result.maturityValue)}
                </span>
                <span className="text-[10px] text-brand-textSecondary mt-2">
                  * Note: Real bank yields are subject to TDS deductions if total interest exceeds ₹40k.
                </span>
              </div>
            </div>
          </div>

          {/* SVG Ratio Breakdown Card */}
          <div className="p-6 rounded-2xl border border-brand-border bg-brand-card/50 glass-panel flex items-center justify-between">
            <div className="flex flex-col space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-brand-textSecondary">Investment Share</h4>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-brand-border" />
                  <span className="text-xs text-brand-textSecondary font-semibold">Principal ({principalPercentage.toFixed(1)}%)</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-brand-accent" />
                  <span className="text-xs text-brand-textSecondary font-semibold">Interest ({interestPercentage.toFixed(1)}%)</span>
                </div>
              </div>
            </div>

            {/* SVG Donut Ring */}
            <div className="relative w-24 h-24">
              <svg className="w-full h-full transform -rotate-95" viewBox="0 0 100 100">
                {/* Principal Ring */}
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="transparent"
                  stroke="#1d283c"
                  strokeWidth="8"
                />
                {/* Interest Ring */}
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="transparent"
                  stroke="#00b894"
                  strokeWidth="8"
                  strokeDasharray={strokeDash}
                  strokeDashoffset={strokeDash - (strokeDash * (interestPercentage / 100))}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center flex-col">
                <span className="text-[9px] text-brand-textSecondary font-bold uppercase">ROI</span>
                <span className="text-xs font-extrabold text-brand-accent">{rate}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FdCalculatorScreen;
