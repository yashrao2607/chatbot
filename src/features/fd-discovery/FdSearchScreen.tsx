import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  SlidersHorizontal, Check, Plus, Minus, ArrowUpDown, 
  HelpCircle, ChevronRight, X, ArrowLeftRight, CreditCard 
} from 'lucide-react';
import type { RootState } from '../../store/store';
import { updateFilters, resetFilters, setSortBy } from '../../store/slices/fdSearchSlice';
import { addToComparison, removeFromComparison } from '../../store/slices/comparisonSlice';
import { addToast } from '../../store/slices/notificationSlice';
import { FD_PRODUCTS } from '../../services/mockData';
import type { FDProduct } from '../../services/mockData';
import BankLogo from '../../components/feedback/BankLogo';
import apiClient from '../../services/api';


const FdSearchScreen: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Redux search states
  const { filters, sortBy } = useSelector((state: RootState) => state.fdSearch);
  const comparisonItems = useSelector((state: RootState) => state.comparison.items);

  // Local state for deposit inputs to prevent lag on text changes
  const [depositInput, setDepositInput] = useState(filters.depositAmount);
  const [products, setProducts] = useState<FDProduct[]>(FD_PRODUCTS);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const response = await apiClient.get('/fd/search');
        if (response.data?.success && response.data?.products) {
          setProducts(response.data.products);
        }
      } catch (err) {
        console.error('Failed to load products from API, using static default:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  // Apply filters and sort
  const getFilteredProducts = () => {
    return products.filter((prod) => {
      // 1. Bank ID Filter
      if (filters.bankId !== 'all' && prod.id !== filters.bankId) return false;
      
      // 2. Issuer Type Filter
      if (filters.type !== 'all' && prod.type !== filters.type) return false;

      // 3. Min Amount constraint
      const minVal = prod.minAmount !== undefined ? prod.minAmount : (prod as any).min_amount;
      const maxVal = prod.maxAmount !== undefined ? prod.maxAmount : (prod as any).max_amount;
      if (filters.depositAmount < minVal || filters.depositAmount > maxVal) return false;

      // 4. Rate Filter: Extract max rate from string (e.g. "4.5% - 9.1%")
      const rates = prod.rates_range.replace(/%/g, '').split('-').map(Number);
      const maxRate = Math.max(...rates);
      if (maxRate < filters.minRate) return false;

      return true;
    }).sort((a, b) => {
      const aRates = a.rates_range.replace(/%/g, '').split('-').map(Number);
      const bRates = b.rates_range.replace(/%/g, '').split('-').map(Number);
      const aMax = Math.max(...aRates);
      const bMax = Math.max(...bRates);

      if (sortBy === 'rate_desc') return bMax - aMax;
      if (sortBy === 'rate_asc') return aMax - bMax;
      
      return 0; // Default sorting
    });
  };

  const filteredProducts = getFilteredProducts();

  const handleDepositChange = (val: number) => {
    setDepositInput(val);
    dispatch(updateFilters({ depositAmount: val }));
  };

  const handleComparisonToggle = (prod: FDProduct) => {
    const isCompared = comparisonItems.some(item => item.id === prod.id);
    if (isCompared) {
      dispatch(removeFromComparison(prod.id));
      dispatch(addToast({ message: `${prod.name} removed from comparison.`, type: 'info' }));
    } else {
      if (comparisonItems.length >= 4) {
        dispatch(addToast({ message: 'You can compare up to 4 FDs at a time.', type: 'warning' }));
        return;
      }
      dispatch(addToComparison(prod));
      dispatch(addToast({ message: `${prod.name} added to comparison.`, type: 'success' }));
    }
  };

  // Calculate maturity helper
  const getMaturityData = (prod: FDProduct) => {
    // Attempt to extract rate mapping for 1 year or default
    // We map a fallback ROI if mapping is complex
    const rates = prod.rates_range.replace(/%/g, '').split('-').map(Number);
    const baseRoi = rates[rates.length - 1]; // pick highest
    const roi = filters.isSeniorCitizen ? Number((baseRoi + 0.50).toFixed(2)) : baseRoi;
    
    // Compounded interest calculation (1 Year tenure default)
    const principal = filters.depositAmount;
    const interest = Math.round(principal * (roi / 100));
    const maturity = principal + interest;
    
    return { roi, maturity, interest };
  };

  return (
    <div className="space-y-6 animate-fade-in relative pb-24">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between space-y-4 md:space-y-0">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">Discover Fixed Deposits</h1>
          <p className="text-sm text-brand-textSecondary mt-1">
            Compare rates from leading RBI-licensed banks and AAA-rated NBFCs.
          </p>
        </div>
        <button
          onClick={() => setMobileFiltersOpen(true)}
          className="md:hidden flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl border border-brand-border bg-brand-card hover:bg-brand-cardHover text-sm font-semibold"
        >
          <SlidersHorizontal size={16} />
          <span>Filters</span>
        </button>
      </div>

      <div className="flex flex-col md:flex-row gap-8 items-start">
        {/* FILTERS SIDEBAR (DESKTOP) */}
        <aside className="hidden md:block w-72 p-6 rounded-2xl border border-brand-border bg-brand-card/30 glass-panel space-y-6 sticky top-24">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold uppercase tracking-wider text-brand-textPrimary">Filters</h3>
            <button 
              onClick={() => {
                dispatch(resetFilters());
                setDepositInput(100000);
              }}
              className="text-xs font-semibold text-brand-accent hover:underline"
            >
              Reset All
            </button>
          </div>

          {/* Deposit Amount Slider */}
          <div className="space-y-3">
            <label className="text-xs font-bold text-brand-textSecondary uppercase tracking-wider block">Deposit Amount</label>
            <div className="flex items-center justify-between bg-brand-card border border-brand-border rounded-xl px-3 py-2">
              <span className="text-xs text-brand-textSecondary">₹</span>
              <input
                type="number"
                value={depositInput}
                onChange={(e) => handleDepositChange(Number(e.target.value))}
                className="bg-transparent text-sm font-bold text-right focus:outline-none flex-grow ml-2 text-brand-textPrimary"
              />
            </div>
            <input
              type="range"
              min={10000}
              max={1000000}
              step={10000}
              value={filters.depositAmount}
              onChange={(e) => handleDepositChange(Number(e.target.value))}
              className="w-full h-1 bg-brand-border rounded-lg appearance-none cursor-pointer accent-brand-accent"
            />
            <div className="flex justify-between text-[10px] text-brand-textSecondary font-medium">
              <span>₹10,000</span>
              <span>₹10 Lakhs</span>
            </div>
          </div>

          {/* Senior Citizen Toggle */}
          <div className="flex items-center justify-between p-3 rounded-xl border border-brand-border bg-brand-cardHover/40">
            <div>
              <span className="text-xs font-bold text-brand-textPrimary block">Senior Citizen</span>
              <span className="text-[10px] text-brand-textSecondary mt-0.5 block">Get extra interest yields</span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                checked={filters.isSeniorCitizen}
                onChange={(e) => dispatch(updateFilters({ isSeniorCitizen: e.target.checked }))}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-brand-border peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-brand-textPrimary after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-brand-accent"></div>
            </label>
          </div>

          {/* Issuer Type Selector */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-brand-textSecondary uppercase tracking-wider block">Issuer Type</label>
            <div className="grid grid-cols-3 gap-2">
              {(['all', 'BANK', 'NBFC'] as const).map((type) => (
                <button
                  key={type}
                  onClick={() => dispatch(updateFilters({ type }))}
                  className={`py-2 rounded-lg border text-xs font-semibold text-center transition-all ${
                    filters.type === type
                      ? 'border-brand-accent bg-brand-accent/10 text-brand-accent'
                      : 'border-brand-border bg-brand-card text-brand-textSecondary hover:text-brand-textPrimary'
                  }`}
                >
                  {type === 'all' ? 'All' : type}
                </button>
              ))}
            </div>
          </div>

          {/* Sort Selector */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-brand-textSecondary uppercase tracking-wider block">Sort Results</label>
            <select
              value={sortBy}
              onChange={(e: any) => dispatch(setSortBy(e.target.value))}
              className="w-full bg-brand-card border border-brand-border rounded-xl px-3 py-2.5 text-xs font-semibold focus:outline-none transition-colors"
            >
              <option value="rate_desc">Highest Interest Rate</option>
              <option value="rate_asc">Lowest Interest Rate</option>
            </select>
          </div>
        </aside>

        {/* SEARCH RESULTS LIST */}
        <div className="flex-1 w-full space-y-4">
          <div className="flex items-center justify-between text-xs text-brand-textSecondary font-medium">
            <span>Showing {filteredProducts.length} fixed deposit options</span>
            <span className="hidden md:block">Rates compounded quarterly</span>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="p-12 text-center border border-brand-border rounded-2xl bg-brand-card/20 flex flex-col items-center">
              <SlidersHorizontal className="text-brand-textSecondary mb-3" size={32} />
              <h4 className="text-sm font-bold">No results match filters</h4>
              <p className="text-xs text-brand-textSecondary mt-1">
                Try widening your deposit range or changing filters.
              </p>
              <button
                onClick={() => {
                  dispatch(resetFilters());
                  setDepositInput(100000);
                }}
                className="mt-4 px-4 py-2 rounded-xl bg-brand-accent text-white font-semibold text-xs"
              >
                Clear all filters
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredProducts.map((prod) => {
                const isCompared = comparisonItems.some(item => item.id === prod.id);
                const { roi, maturity } = getMaturityData(prod);

                return (
                  <motion.div
                    key={prod.id}
                    layoutId={`product-${prod.id}`}
                    className="p-5 md:p-6 rounded-2xl border border-brand-border bg-brand-card/50 hover:bg-brand-cardHover/40 hover:border-brand-border transition-all duration-200 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    {/* Bank Brand Meta */}
                    <div className="flex items-center space-x-4 min-w-[200px]">
                      <BankLogo bankId={prod.id} bankName={prod.name} className="w-10 h-10" />
                      <div>
                        <div 
                          onClick={() => navigate(`/fd/${prod.id}`)}
                          className="font-bold text-sm md:text-base hover:text-brand-accent cursor-pointer flex items-center space-x-1"
                        >
                          <span>{prod.name}</span>
                          <ChevronRight size={14} className="opacity-50" />
                        </div>
                        <div className="flex items-center space-x-2 mt-1">
                          <span className="px-2 py-0.5 bg-brand-border text-brand-textSecondary text-[9px] font-bold rounded">
                            {prod.type}
                          </span>
                          {prod.ratings.slice(0, 1).map((r, i) => (
                            <span 
                              key={i} 
                              className="text-[9px] font-semibold text-brand-textSecondary"
                            >
                              {r.text}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Numeric Yield details */}
                    <div className="grid grid-cols-3 gap-4 md:gap-8 text-left md:text-center flex-1">
                      <div>
                        <span className="text-[10px] text-brand-textSecondary uppercase tracking-wider block">Interest Rate</span>
                        <span className="text-base font-extrabold text-brand-accent mt-0.5 block">
                          {roi}% p.a.
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-brand-textSecondary uppercase tracking-wider block">Tenure Range</span>
                        <span className="text-sm font-semibold mt-0.5 block text-brand-textPrimary truncate">
                          {prod.tenures_range}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-brand-textSecondary uppercase tracking-wider block">Maturity Value</span>
                        <span className="text-sm font-bold mt-0.5 block text-[#10b981]">
                          {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(maturity)}
                        </span>
                      </div>
                    </div>

                    {/* CTAs */}
                    <div className="flex items-center justify-between md:justify-end space-x-3 pt-3 md:pt-0 border-t md:border-0 border-brand-border/40">
                      {/* Compare Checkbox */}
                      <button
                        onClick={() => handleComparisonToggle(prod)}
                        className={`flex items-center space-x-1 px-3 py-2 rounded-xl border text-xs font-semibold transition-all ${
                          isCompared
                            ? 'border-brand-accent/30 bg-brand-accent/10 text-brand-accent'
                            : 'border-brand-border hover:bg-brand-cardHover text-brand-textSecondary hover:text-brand-textPrimary'
                        }`}
                      >
                        <ArrowLeftRight size={12} />
                        <span>{isCompared ? 'Added' : 'Compare'}</span>
                      </button>

                      {/* Invest CTA */}
                      <button
                        onClick={() => navigate(`/fd/${prod.id}`)}
                        className="px-4 py-2 bg-brand-accent text-white font-bold text-xs rounded-xl shadow hover:bg-brand-accentHover transition-colors"
                      >
                        Invest Now
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* MOBILE FILTERS SHEET MODAL */}
      <AnimatePresence>
        {mobileFiltersOpen && (
          <div className="fixed inset-0 z-50 md:hidden">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileFiltersOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="absolute bottom-0 left-0 right-0 max-h-[85vh] bg-brand-card border-t border-brand-border rounded-t-3xl p-6 flex flex-col space-y-6 overflow-y-auto"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-brand-textPrimary">Filter FDs</h3>
                <button 
                  onClick={() => setMobileFiltersOpen(false)}
                  className="p-1 rounded-lg hover:bg-brand-cardHover text-brand-textSecondary"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Deposit Inputs */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-brand-textSecondary uppercase tracking-wider block">Deposit Amount</label>
                <input
                  type="number"
                  value={depositInput}
                  onChange={(e) => handleDepositChange(Number(e.target.value))}
                  className="w-full px-4 py-3 bg-brand-cardHover border border-brand-border rounded-xl text-sm font-bold focus:outline-none"
                />
              </div>

              {/* Senior Citizen toggle */}
              <div className="flex items-center justify-between p-3 rounded-xl border border-brand-border bg-brand-cardHover/40">
                <div>
                  <span className="text-xs font-bold text-brand-textPrimary block">Senior Citizen</span>
                  <span className="text-[10px] text-brand-textSecondary mt-0.5 block">Get extra interest yields</span>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={filters.isSeniorCitizen}
                    onChange={(e) => dispatch(updateFilters({ isSeniorCitizen: e.target.checked }))}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-brand-border peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-brand-textPrimary after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-brand-accent"></div>
                </label>
              </div>

              {/* Issuer Selector */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-brand-textSecondary uppercase tracking-wider block">Issuer Type</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['all', 'BANK', 'NBFC'] as const).map((type) => (
                    <button
                      key={type}
                      onClick={() => dispatch(updateFilters({ type }))}
                      className={`py-2 rounded-lg border text-xs font-semibold text-center transition-all ${
                        filters.type === type
                          ? 'border-brand-accent bg-brand-accent/10 text-brand-accent'
                          : 'border-brand-border bg-brand-card text-brand-textSecondary hover:text-brand-textPrimary'
                      }`}
                    >
                      {type === 'all' ? 'All' : type}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={() => setMobileFiltersOpen(false)}
                className="w-full py-3.5 bg-brand-accent text-white font-bold text-sm rounded-xl text-center"
              >
                Apply Filters
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* FLOATING COMPARISON DRAWER */}
      <AnimatePresence>
        {comparisonItems.length > 0 && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ type: 'spring', damping: 20, stiffness: 150 }}
            className="fixed bottom-16 md:bottom-6 left-4 right-4 md:left-auto md:right-8 z-40 max-w-md w-full bg-brand-card border border-brand-accent/30 rounded-2xl shadow-xl shadow-brand-accent/5 p-4 flex items-center justify-between"
          >
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-brand-accent/10 text-brand-accent">
                <ArrowLeftRight size={18} />
              </div>
              <div>
                <p className="text-xs font-bold text-brand-textPrimary">Compare FDs</p>
                <p className="text-[10px] text-brand-textSecondary mt-0.5">
                  {comparisonItems.length} of 4 selected
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <button 
                onClick={() => navigate('/compare')}
                className="px-4 py-2 bg-brand-accent hover:bg-brand-accentHover text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-brand-accent/20"
              >
                Compare Now
              </button>
              <button
                onClick={() => {
                  comparisonItems.forEach(item => dispatch(removeFromComparison(item.id)));
                }}
                className="p-2 text-brand-textSecondary hover:text-brand-textPrimary rounded-lg hover:bg-brand-cardHover"
              >
                <X size={14} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default FdSearchScreen;
