import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  X, ArrowLeft, ArrowLeftRight, Check, AlertCircle, 
  Trash2, HelpCircle, ShieldAlert 
} from 'lucide-react';
import type { RootState } from '../../store/store';
import { removeFromComparison, clearComparison } from '../../store/slices/comparisonSlice';
import { addToast } from '../../store/slices/notificationSlice';
import type { FDProduct } from '../../services/mockData';
import BankLogo from '../../components/feedback/BankLogo';

const FdComparisonScreen: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const comparisonItems = useSelector((state: RootState) => state.comparison.items);
  const { filters } = useSelector((state: RootState) => state.fdSearch);

  // Allow choosing custom principal inside the comparison view
  const [tempAmount, setTempAmount] = useState(filters.depositAmount);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(val);
  };

  // Helper to compute maturity values
  const getMaturityVal = (prod: FDProduct) => {
    const rates = prod.rates_range.replace(/%/g, '').split('-').map(Number);
    const baseRoi = rates[rates.length - 1]; // highest rate
    const roi = filters.isSeniorCitizen ? Number((baseRoi + 0.50).toFixed(2)) : baseRoi;
    const interest = Math.round(tempAmount * (roi / 100));
    return { roi, interest, maturity: tempAmount + interest };
  };

  if (comparisonItems.length === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center animate-fade-in">
        <div className="w-16 h-16 rounded-full bg-brand-border flex items-center justify-center text-brand-textSecondary mb-4">
          <ArrowLeftRight size={32} />
        </div>
        <h2 className="text-xl font-bold">No FDs selected for comparison</h2>
        <p className="text-sm text-brand-textSecondary max-w-sm mt-2">
          Add up to 4 fixed deposits from the discover screen to compare their rates, ratings, and lock-in rules.
        </p>
        <button
          onClick={() => navigate('/search')}
          className="mt-6 px-6 py-3 bg-brand-accent text-white font-bold text-sm rounded-xl shadow shadow-brand-accent/15"
        >
          Discover Fixed Deposits
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in pb-16">
      {/* Header Navigation */}
      <div className="flex items-center justify-between">
        <button 
          onClick={() => navigate('/search')}
          className="flex items-center space-x-2 text-xs font-semibold text-brand-textSecondary hover:text-brand-textPrimary"
        >
          <ArrowLeft size={16} />
          <span>Back to Discovery</span>
        </button>
        <button
          onClick={() => {
            dispatch(clearComparison());
            dispatch(addToast({ message: 'Comparison cleared.', type: 'info' }));
          }}
          className="text-xs font-semibold text-brand-red hover:underline flex items-center space-x-1"
        >
          <Trash2 size={12} />
          <span>Clear All</span>
        </button>
      </div>

      {/* Title */}
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">FD Comparison Matrix</h1>
        <p className="text-sm text-brand-textSecondary mt-1">
          Review interest yields, ratings, lock-in terms, and premature liquidation penalties side by side.
        </p>
      </div>

      {/* Principal Input controller */}
      <div className="p-4 rounded-xl border border-brand-border bg-brand-card/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-brand-textPrimary block">Compare Maturity returns for:</span>
          <span className="text-[10px] text-brand-textSecondary mt-0.5 block">Update principal to recalculate comparative yields</span>
        </div>
        <div className="flex items-center space-x-3 bg-brand-card border border-brand-border rounded-xl px-3 py-2 w-full sm:w-64">
          <span className="text-xs text-brand-textSecondary">₹</span>
          <input
            type="number"
            value={tempAmount}
            onChange={(e) => setTempAmount(Number(e.target.value))}
            className="bg-transparent text-sm font-bold text-right focus:outline-none flex-grow text-brand-textPrimary"
          />
        </div>
      </div>

      {/* Comparison Grid */}
      <div className="overflow-x-auto border border-brand-border rounded-2xl bg-brand-card/20 glass-panel">
        <table className="w-full border-collapse text-left text-xs md:text-sm">
          <thead>
            <tr className="border-b border-brand-border bg-brand-card/85">
              <th className="p-4 md:p-6 text-brand-textSecondary font-bold uppercase tracking-wider min-w-[150px] md:min-w-[200px]">Features</th>
              {comparisonItems.map((item) => (
                <th key={item.id} className="p-4 md:p-6 border-l border-brand-border min-w-[200px] relative group">
                  <button
                    onClick={() => {
                      dispatch(removeFromComparison(item.id));
                      dispatch(addToast({ message: `${item.name} removed.`, type: 'info' }));
                    }}
                    className="absolute top-4 right-4 p-1 rounded-lg hover:bg-brand-red/10 text-brand-textSecondary hover:text-brand-red transition-all duration-150"
                  >
                    <X size={14} />
                  </button>
                  <div className="flex items-center space-x-3 pr-6">
                    <BankLogo bankId={item.id} bankName={item.name} className="w-8 h-8" />
                    <div>
                      <h4 className="font-bold text-brand-textPrimary line-clamp-1">{item.name}</h4>
                      <span className="text-[9px] uppercase font-bold text-brand-textSecondary mt-0.5 block">{item.type}</span>
                    </div>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-brand-border">
            {/* Row 1: Interest Rate */}
            <tr>
              <td className="p-4 md:p-6 font-bold text-brand-textSecondary">Interest Rate (p.a.)</td>
              {comparisonItems.map((item) => {
                const { roi } = getMaturityVal(item);
                return (
                  <td key={item.id} className="p-4 md:p-6 border-l border-brand-border font-extrabold text-brand-accent text-sm md:text-base">
                    {roi}%
                  </td>
                );
              })}
            </tr>

            {/* Row 2: Maturity Value */}
            <tr>
              <td className="p-4 md:p-6 font-bold text-brand-textSecondary">Maturity Value</td>
              {comparisonItems.map((item) => {
                const { maturity } = getMaturityVal(item);
                return (
                  <td key={item.id} className="p-4 md:p-6 border-l border-brand-border font-extrabold text-[#10b981] text-sm">
                    {formatCurrency(maturity)}
                  </td>
                );
              })}
            </tr>

            {/* Row 3: Total Interest Yield */}
            <tr>
              <td className="p-4 md:p-6 font-bold text-brand-textSecondary">Interest Earned</td>
              {comparisonItems.map((item) => {
                const { interest } = getMaturityVal(item);
                return (
                  <td key={item.id} className="p-4 md:p-6 border-l border-brand-border font-semibold text-brand-textPrimary">
                    {formatCurrency(interest)}
                  </td>
                );
              })}
            </tr>

            {/* Row 4: Ratings Safety */}
            <tr>
              <td className="p-4 md:p-6 font-bold text-brand-textSecondary">Safety Ratings</td>
              {comparisonItems.map((item) => (
                <td key={item.id} className="p-4 md:p-6 border-l border-brand-border space-y-1.5">
                  {item.ratings.length > 0 ? (
                    item.ratings.map((r, i) => (
                      <span 
                        key={i} 
                        className="inline-block px-2.5 py-0.5 rounded text-[10px] font-bold bg-[#1d283c] text-brand-textPrimary"
                      >
                        {r.text}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-brand-textSecondary">Regulatory Insured (DICGC)</span>
                  )}
                </td>
              ))}
            </tr>

            {/* Row 5: Lock-in Period */}
            <tr>
              <td className="p-4 md:p-6 font-bold text-brand-textSecondary">Lock-in Period</td>
              {comparisonItems.map((item) => (
                <td key={item.id} className="p-4 md:p-6 border-l border-brand-border text-xs text-brand-textPrimary font-medium">
                  {item.type === 'BANK' ? '7 Days' : '3 Months'}
                </td>
              ))}
            </tr>

            {/* Row 6: Premature Liquidation Rules */}
            <tr>
              <td className="p-4 md:p-6 font-bold text-brand-textSecondary">Premature Withdrawal</td>
              {comparisonItems.map((item) => (
                <td key={item.id} className="p-4 md:p-6 border-l border-brand-border text-xs text-brand-textSecondary leading-relaxed font-medium">
                  {item.premature_withdrawal}
                </td>
              ))}
            </tr>

            {/* Row 7: Taxability Details */}
            <tr>
              <td className="p-4 md:p-6 font-bold text-brand-textSecondary">Taxability</td>
              {comparisonItems.map((item) => (
                <td key={item.id} className="p-4 md:p-6 border-l border-brand-border text-[11px] text-brand-textSecondary leading-relaxed">
                  {item.taxability}
                </td>
              ))}
            </tr>

            {/* Action Row */}
            <tr className="bg-brand-card/30">
              <td className="p-4 md:p-6 font-bold text-brand-textSecondary">Action</td>
              {comparisonItems.map((item) => (
                <td key={item.id} className="p-4 md:p-6 border-l border-brand-border">
                  <button
                    onClick={() => navigate(`/fd/${item.id}`)}
                    className="w-full py-2 bg-brand-accent hover:bg-brand-accentHover text-white text-xs font-bold rounded-lg transition-colors text-center"
                  >
                    Select FD
                  </button>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      {/* Safety Note */}
      <div className="flex items-start space-x-3 p-4 rounded-xl border border-brand-border bg-brand-cardHover/30">
        <HelpCircle className="text-brand-accent flex-shrink-0 mt-0.5" size={16} />
        <p className="text-[11px] text-brand-textSecondary leading-relaxed">
          * Note: Bank fixed deposits are insured by DICGC (Deposit Insurance and Credit Guarantee Corporation, a wholly owned subsidiary of RBI) up to ₹5 Lakhs (inclusive of principal and interest). NBFC FDs carry safety ratings assessed by SEBI-registered rating entities (CRISIL, ICRA).
        </p>
      </div>
    </div>
  );
};

export default FdComparisonScreen;
