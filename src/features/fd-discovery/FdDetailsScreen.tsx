import React, { useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowLeft, Percent, ShieldCheck, HelpCircle, Download, Check, 
  ArrowRight, Landmark, CreditCard, ChevronRight, AlertTriangle, AlertCircle, X 
} from 'lucide-react';
import type { RootState } from '../../store/store';
import { addToast } from '../../store/slices/notificationSlice';
import { addBookingSuccess } from '../../store/slices/portfolioSlice';
import { FD_PRODUCTS } from '../../services/mockData';
import apiClient from '../../services/api';
import BankLogo from '../../components/feedback/BankLogo';

const FdDetailsScreen: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const { kycStatus } = useSelector((state: RootState) => state.auth);
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  React.useEffect(() => {
    const fetchDetails = async () => {
      setLoading(true);
      try {
        const response = await apiClient.get(`/fd/details/${id}`);
        if (response.data?.success && response.data?.product) {
          setProduct(response.data.product);
        } else {
          const fallback = FD_PRODUCTS.find((p) => p.id === id);
          setProduct(fallback || null);
        }
      } catch (err) {
        console.error('Failed to load details from API, using static default:', err);
        const fallback = FD_PRODUCTS.find((p) => p.id === id);
        setProduct(fallback || null);
      } finally {
        setLoading(false);
      }
    };
    if (id) {
      fetchDetails();
    }
  }, [id]);

  // Booking Form State
  const [amount, setAmount] = useState<number>(100000);
  const [selectedTenure, setSelectedTenure] = useState<any>(null);
  const [selectedPayout, setSelectedPayout] = useState<'CUMULATIVE' | 'MONTHLY' | 'QUARTERLY'>('CUMULATIVE');
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [bookingStep, setBookingStep] = useState<'NOMINEE' | 'BANK_VERIFICATION' | 'PAYMENT' | 'SUCCESS'>('NOMINEE');

  // Multi-step Checkout States
  const [nomineeName, setNomineeName] = useState('');
  const [nomineeRelation, setNomineeRelation] = useState('Spouse');
  const [bankAccNo, setBankAccNo] = useState('');
  const [bankIfsc, setBankIfsc] = useState('');
  const [pennyDropLoading, setPennyDropLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'netbanking' | 'neft'>('upi');
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingId, setBookingId] = useState('');

  // Auto-select the tenure mapping offering the highest interest rate (aligns with rates displayed in search cards)
  React.useEffect(() => {
    if (product && product.tenure_mappings && product.tenure_mappings.length > 0) {
      let highestRateOption: any = null;
      let maxRate = 0;
      
      for (const category of product.tenure_mappings) {
        if (category.tenure_mapping && category.tenure_mapping.length > 0) {
          for (const option of category.tenure_mapping) {
            const rateStr = String(option.rates || '0').replace(/%/g, '');
            const rate = parseFloat(rateStr);
            if (rate > maxRate) {
              maxRate = rate;
              highestRateOption = option;
            }
          }
        }
      }
      
      if (highestRateOption) {
        setSelectedTenure(highestRateOption);
      } else {
        const mapping = product.tenure_mappings[0];
        if (mapping.tenure_mapping && mapping.tenure_mapping.length > 0) {
          setSelectedTenure(mapping.tenure_mapping[0]);
        }
      }
    }
  }, [product]);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(val);
  };

  if (loading) {
    return (
      <div className="p-8 text-center text-brand-textSecondary flex flex-col items-center justify-center min-h-[50vh]">
        <div className="w-10 h-10 border-4 border-brand-accent border-t-transparent rounded-full animate-spin mb-4" />
        <p>Loading Fixed Deposit details...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="p-8 text-center text-brand-textSecondary">
        <p>Fixed Deposit product not found.</p>
        <button onClick={() => navigate('/search')} className="mt-4 px-4 py-2 bg-brand-accent text-white font-semibold rounded-xl">
          Back to Discovery
        </button>
      </div>
    );
  }

  const minVal = product.minAmount !== undefined ? product.minAmount : product.min_amount;
  const maxVal = product.maxAmount !== undefined ? product.maxAmount : product.max_amount;

  const activeRoi = selectedTenure ? parseFloat(selectedTenure.rates) : parseFloat(product.rates_range);
  const interestEarned = selectedTenure 
    ? Math.round(amount * (activeRoi / 100) * (selectedTenure.tenure / (selectedTenure.year.includes('Days') || selectedTenure.year.includes('D') ? 365 : 12)))
    : Math.round(amount * (activeRoi / 100));
  
  const handleStartBooking = () => {
    if (amount < minVal || amount > maxVal) {
      dispatch(addToast({ 
        message: `Amount must be between ${formatCurrency(minVal)} and ${formatCurrency(maxVal)}`, 
        type: 'warning' 
      }));
      return;
    }

    // KYC Compliance Enforcement
    if (kycStatus === 'PENDING') {
      dispatch(addToast({ message: 'PAN verification required before booking.', type: 'info' }));
      navigate(`/verify-pan?redirect=${encodeURIComponent(location.pathname)}`);
      return;
    }
    if (kycStatus === 'PAN_VERIFIED') {
      dispatch(addToast({ message: 'Aadhaar e-KYC required before booking.', type: 'info' }));
      navigate(`/verify-aadhaar?redirect=${encodeURIComponent(location.pathname)}`);
      return;
    }

    setBookingStep('NOMINEE');
    setBookingModalOpen(true);
  };

  const handleNomineeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nomineeName.trim()) {
      dispatch(addToast({ message: 'Please enter nominee name.', type: 'warning' }));
      return;
    }
    setBookingStep('BANK_VERIFICATION');
  };

  const handleBankVerification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bankAccNo || !bankIfsc) {
      dispatch(addToast({ message: 'Please fill bank details.', type: 'warning' }));
      return;
    }
    setPennyDropLoading(true);
    // Simulate IMPS Penny drop API
    setTimeout(() => {
      setPennyDropLoading(false);
      setBookingStep('PAYMENT');
      dispatch(addToast({ message: 'Penny drop verified: Account registered under SANDEEP GARG.', type: 'success' }));
    }, 1500);
  };

  const handlePayment = async () => {
    setBookingLoading(true);
    // Call simulated booking API
    try {
      const response = await apiClient.post('/portfolio/book', {
        bankId: product.id,
        amount,
        tenureDays: selectedTenure ? selectedTenure.tenure * (selectedTenure.year.includes('D') ? 1 : 30) : 365,
        payoutType: selectedPayout,
        roi: activeRoi,
        nomineeName: nomineeName,
        nomineeRelation: nomineeRelation,
        nomineeDob: "1995-01-01", // Sandbox default DOB
        accountNo: bankAccNo || "50100482937402",
        ifsc: bankIfsc || "HDFC0000123"
      });
      if (response.data.success) {
        dispatch(addBookingSuccess(response.data.holding));
        setBookingId(response.data.holding.fdNumber || response.data.holding.fd_number);
        setBookingStep('SUCCESS');
        dispatch(addToast({ message: 'Fixed Deposit booked successfully!', type: 'success' }));
      }
    } catch (err: any) {
      dispatch(addToast({ message: err?.response?.data?.message || err?.message || 'Payment failed.', type: 'error' }));
    } finally {
      setBookingLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in pb-20">
      {/* Back Button */}
      <button 
        onClick={() => navigate('/search')}
        className="flex items-center space-x-2 text-xs font-semibold text-brand-textSecondary hover:text-brand-textPrimary"
      >
        <ArrowLeft size={16} />
        <span>Back to Discovery</span>
      </button>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT COLUMNS: DETAILS & METRICS (7 COLUMNS) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Header Card */}
          <div className="p-6 rounded-2xl border border-brand-border bg-brand-card/50 glass-panel flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center space-x-4">
              <BankLogo bankId={product.id} bankName={product.name} className="w-12 h-12" />
              <div>
                <h1 className="text-xl md:text-2xl font-black">{product.name}</h1>
                <span className="inline-block px-2.5 py-0.5 mt-1 bg-[#1d283c] text-brand-textSecondary text-[10px] font-bold rounded">
                  {product.type} FD Product
                </span>
              </div>
            </div>
            
            <div className="text-left md:text-right">
              <span className="text-[10px] text-brand-textSecondary uppercase tracking-wider block">Interest Yields Up to</span>
              <span className="text-xl md:text-2xl font-extrabold text-brand-accent mt-1 block">
                {product.rates_range}
              </span>
            </div>
          </div>

          {/* About & Ratings */}
          <div className="p-6 rounded-2xl border border-brand-border bg-brand-card/30 glass-panel space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-brand-textSecondary">About the Issuer</h3>
            <p className="text-xs md:text-sm text-brand-textSecondary leading-relaxed">{product.about}</p>
            
            <div className="flex flex-wrap gap-2 pt-2">
              {product.ratings?.map((r: any, i: number) => (
                <span key={i} className="px-3 py-1 rounded text-xs font-bold bg-[#1d283c] text-brand-textPrimary">
                  {r.text}
                </span>
              ))}
            </div>
          </div>

          {/* Detailed Rates Table */}
          <div className="p-6 rounded-2xl border border-brand-border bg-brand-card/30 glass-panel space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-brand-textSecondary">Tenure Rates Matrix</h3>
            <div className="overflow-hidden border border-brand-border rounded-xl">
              <table className="w-full text-left text-xs md:text-sm">
                <thead>
                  <tr className="bg-brand-card border-b border-brand-border text-brand-textSecondary">
                    <th className="p-3">Tenure</th>
                    <th className="p-3 text-center">Interest Rates (% p.a.)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-border/60">
                  {product.tenure_mappings && product.tenure_mappings[0]?.tenure_mapping?.map((mapping: any, i: number) => (
                    <tr key={i} className="hover:bg-brand-cardHover/40">
                      <td className="p-3 font-semibold">{mapping.year}</td>
                      <td className="p-3 text-center font-bold text-brand-accent">{mapping.rates}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* FAQs List */}
          <div className="p-6 rounded-2xl border border-brand-border bg-brand-card/30 glass-panel space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-brand-textSecondary font-sans">Frequently Asked Questions</h3>
            <div className="space-y-4">
              {product.faqs?.map((faq: any, i: number) => (
                <div key={i} className="border-b border-brand-border/40 pb-4 last:border-b-0 last:pb-0">
                  <h4 className="font-semibold text-sm text-brand-textPrimary">{faq.title}</h4>
                  <p 
                    className="text-xs text-brand-textSecondary mt-2 leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: faq.description }}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMNS: CALCULATOR & CHECKOUT PANEL (5 COLUMNS) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-6 rounded-2xl border border-brand-border bg-brand-card/50 glass-panel space-y-6">
            <h3 className="text-xs font-bold uppercase tracking-wider text-brand-textSecondary">Investment Calculator</h3>

            {/* Deposit Inputs */}
            <div className="space-y-3">
              <label className="text-xs font-bold text-brand-textSecondary uppercase tracking-wider block">Investment Amount</label>
              <input
                type="number"
                min={product.minAmount}
                max={product.maxAmount}
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                className="w-full px-4 py-3 bg-brand-card hover:bg-brand-cardHover border border-brand-border rounded-xl text-sm font-bold focus:outline-none"
              />
              <span className="text-[10px] text-brand-textSecondary block">
                Min: {formatCurrency(product.minAmount)} | Max: {formatCurrency(product.maxAmount)}
              </span>
            </div>

            {/* Payout Selection */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-brand-textSecondary uppercase tracking-wider block">Payout Choice</label>
              <div className="grid grid-cols-3 gap-2">
                {(['CUMULATIVE', 'MONTHLY', 'QUARTERLY'] as const).map((type) => (
                  <button
                    key={type}
                    onClick={() => setSelectedPayout(type)}
                    className={`py-2 rounded-lg border text-xs font-semibold text-center transition-all ${
                      selectedPayout === type
                        ? 'border-brand-accent bg-brand-accent/10 text-brand-accent'
                        : 'border-brand-border bg-brand-card text-brand-textSecondary hover:text-brand-textPrimary'
                    }`}
                  >
                    {type === 'CUMULATIVE' ? 'Maturity' : type === 'MONTHLY' ? 'Monthly' : 'Quarterly'}
                  </button>
                ))}
              </div>
            </div>

            {/* Tenure choices list */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-brand-textSecondary uppercase tracking-wider block">Select Tenure</label>
              <div className="grid grid-cols-2 gap-2">
                {product.tenure_mappings && product.tenure_mappings[0]?.tenure_mapping?.map((mapping: any, i: number) => (
                  <button
                    key={i}
                    onClick={() => setSelectedTenure(mapping)}
                    className={`p-3 rounded-xl border text-left flex flex-col justify-between transition-all duration-150 ${
                      selectedTenure?.year === mapping.year
                        ? 'border-brand-accent bg-brand-accent/5 text-brand-accent'
                        : 'border-brand-border bg-brand-card text-brand-textSecondary hover:text-brand-textPrimary'
                    }`}
                  >
                    <span className="text-xs font-bold">{mapping.year}</span>
                    <span className="text-[9px] opacity-75 mt-1">{mapping.rates} Yield</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Calculator Outputs Summary */}
            <div className="p-4 rounded-xl bg-brand-cardHover/40 border border-brand-border/30 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-brand-textSecondary">Principal</span>
                <span className="font-bold">{formatCurrency(amount)}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-brand-textSecondary">Interest ROI</span>
                <span className="font-bold text-brand-accent">{activeRoi}% p.a.</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-brand-textSecondary">Total Interest</span>
                <span className="font-bold text-[#10b981]">+{formatCurrency(interestEarned)}</span>
              </div>
              <div className="pt-2 border-t border-brand-border/40 flex justify-between text-sm">
                <span className="font-bold text-brand-textPrimary">Maturity Value</span>
                <span className="font-black text-[#10b981]">{formatCurrency(amount + interestEarned)}</span>
              </div>
            </div>

            {/* Invest CTA */}
            <button
              onClick={handleStartBooking}
              className="w-full py-4 bg-brand-accent hover:bg-brand-accentHover text-white font-extrabold text-sm rounded-xl text-center shadow-lg shadow-brand-accent/25 transition-all"
            >
              Invest in this FD
            </button>
          </div>
        </div>
      </div>

      {/* MULTI-STEP CHECKOUT OVERLAY MODAL */}
      <AnimatePresence>
        {bookingModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-lg p-6 bg-brand-card border border-brand-border rounded-2xl shadow-2xl relative"
            >
              {/* Close Button */}
              {bookingStep !== 'SUCCESS' && (
                <button 
                  onClick={() => setBookingModalOpen(false)}
                  className="absolute top-4 right-4 p-1 hover:bg-brand-cardHover rounded-lg text-brand-textSecondary"
                >
                  <X size={20} />
                </button>
              )}

              {/* Progress Steps header */}
              {bookingStep !== 'SUCCESS' && (
                <div className="flex items-center space-x-2 text-xs text-brand-textSecondary mb-6 font-medium border-b border-brand-border/40 pb-3">
                  <span className={bookingStep === 'NOMINEE' ? 'text-brand-accent font-bold' : ''}>1. Nominee</span>
                  <ChevronRight size={12} />
                  <span className={bookingStep === 'BANK_VERIFICATION' ? 'text-brand-accent font-bold' : ''}>2. Source Bank</span>
                  <ChevronRight size={12} />
                  <span className={bookingStep === 'PAYMENT' ? 'text-brand-accent font-bold' : ''}>3. Payment</span>
                </div>
              )}

              {/* STEP 1: NOMINEE DETAILS FORM */}
              {bookingStep === 'NOMINEE' && (
                <form onSubmit={handleNomineeSubmit} className="space-y-4 text-left">
                  <h3 className="text-lg font-bold text-brand-textPrimary">Nominee Registration</h3>
                  <p className="text-xs text-brand-textSecondary leading-relaxed">
                    Per RBI regulations, nomination is mandatory for fixed deposit accounts.
                  </p>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-brand-textSecondary uppercase block">Nominee Full Name</label>
                    <input
                      type="text"
                      required
                      placeholder="Enter nominee name"
                      value={nomineeName}
                      onChange={(e) => setNomineeName(e.target.value)}
                      className="w-full px-4 py-3 bg-brand-cardHover border border-brand-border focus:border-brand-accent rounded-xl text-sm focus:outline-none"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-brand-textSecondary uppercase block">Relationship</label>
                    <select
                      value={nomineeRelation}
                      onChange={(e) => setNomineeRelation(e.target.value)}
                      className="w-full px-4 py-3 bg-brand-cardHover border border-brand-border focus:border-brand-accent rounded-xl text-sm focus:outline-none"
                    >
                      <option value="Spouse">Spouse</option>
                      <option value="Mother">Mother</option>
                      <option value="Father">Father</option>
                      <option value="Brother">Brother</option>
                      <option value="Sister">Sister</option>
                      <option value="Child">Child</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 bg-brand-accent text-white font-bold text-sm rounded-xl flex items-center justify-center space-x-2"
                  >
                    <span>Proceed to Bank details</span>
                    <ArrowRight size={16} />
                  </button>
                </form>
              )}

              {/* STEP 2: BANK VERIFICATION (PENNY DROP) */}
              {bookingStep === 'BANK_VERIFICATION' && (
                <form onSubmit={handleBankVerification} className="space-y-4 text-left">
                  <h3 className="text-lg font-bold text-brand-textPrimary">Bank Account Setup</h3>
                  <p className="text-xs text-brand-textSecondary leading-relaxed">
                    Provide the source savings account to fund the FD. Maturity proceeds will auto-credit back here.
                  </p>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-brand-textSecondary uppercase block">Account Number</label>
                    <input
                      type="password"
                      required
                      placeholder="Enter bank account number"
                      value={bankAccNo}
                      onChange={(e) => setBankAccNo(e.target.value)}
                      className="w-full px-4 py-3 bg-brand-cardHover border border-brand-border focus:border-brand-accent rounded-xl text-sm focus:outline-none"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-brand-textSecondary uppercase block">IFSC Code</label>
                    <input
                      type="text"
                      required
                      autoCapitalize="characters"
                      placeholder="Enter bank IFSC (e.g. HDFC0000123)"
                      value={bankIfsc}
                      onChange={(e) => setBankIfsc(e.target.value)}
                      className="w-full px-4 py-3 bg-brand-cardHover border border-brand-border focus:border-brand-accent rounded-xl text-sm focus:outline-none uppercase"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={pennyDropLoading}
                    className="w-full py-3.5 bg-brand-accent text-white font-bold text-sm rounded-xl flex items-center justify-center"
                  >
                    {pennyDropLoading ? (
                      <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <span>Verify &penny drop Account (IMPS)</span>
                    )}
                  </button>
                </form>
              )}

              {/* STEP 3: PAYMENT ROUTING */}
              {bookingStep === 'PAYMENT' && (
                <div className="space-y-4 text-left">
                  <h3 className="text-lg font-bold text-brand-textPrimary">Choose Payment Method</h3>
                  <p className="text-xs text-brand-textSecondary">
                    Select payment option to complete your {formatCurrency(amount)} booking.
                  </p>

                  <div className="space-y-2">
                    {[
                      { id: 'upi', name: 'UPI Intent (Google Pay/PhonePe)', desc: 'Instant verification & highly secure' },
                      { id: 'netbanking', name: 'Netbanking Direct', desc: 'Secure direct authentication portal' },
                      { id: 'neft', name: 'NEFT/RTGS Transfer', desc: 'For large transactions above ₹2 Lakhs' },
                    ].map((method) => (
                      <button
                        key={method.id}
                        onClick={() => setPaymentMethod(method.id as any)}
                        className={`w-full p-4 rounded-xl border text-left flex justify-between items-center transition-all ${
                          paymentMethod === method.id
                            ? 'border-brand-accent bg-brand-accent/5 text-brand-accent'
                            : 'border-brand-border bg-brand-card hover:bg-brand-cardHover'
                        }`}
                      >
                        <div>
                          <p className="text-xs font-bold text-brand-textPrimary">{method.name}</p>
                          <p className="text-[10px] text-brand-textSecondary mt-0.5">{method.desc}</p>
                        </div>
                        <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                          paymentMethod === method.id ? 'border-brand-accent' : 'border-brand-border'
                        }`}>
                          {paymentMethod === method.id && <span className="w-2 h-2 rounded-full bg-brand-accent" />}
                        </div>
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={handlePayment}
                    disabled={bookingLoading}
                    className="w-full py-4 bg-brand-accent text-white font-extrabold text-sm rounded-xl flex items-center justify-center"
                  >
                    {bookingLoading ? (
                      <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <span>Complete Deposit Payment</span>
                    )}
                  </button>
                </div>
              )}

              {/* STEP 4: SUCCESS CONFIRMATION */}
              {bookingStep === 'SUCCESS' && (
                <div className="py-6 flex flex-col items-center text-center space-y-5">
                  <div className="w-16 h-16 rounded-full bg-brand-accent/25 border border-brand-accent flex items-center justify-center text-brand-accent animate-bounce">
                    <ShieldCheck size={36} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-brand-textPrimary">Deposit Booked Successfully!</h3>
                    <p className="text-xs text-brand-textSecondary mt-1">
                      Your fixed deposit application has been registered with {product.name}.
                    </p>
                  </div>

                  <div className="w-full p-4 rounded-xl bg-brand-cardHover/50 border border-brand-border/40 text-left text-xs space-y-2">
                    <div className="flex justify-between">
                      <span className="text-brand-textSecondary">Deposit Number</span>
                      <span className="font-bold text-brand-textPrimary">{bookingId}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-brand-textSecondary">Amount Invested</span>
                      <span className="font-bold text-brand-textPrimary">{formatCurrency(amount)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-brand-textSecondary">Annualised ROI</span>
                      <span className="font-bold text-brand-accent">{activeRoi}% p.a.</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-brand-textSecondary">Interest Yield</span>
                      <span className="font-bold text-[#10b981]">+{formatCurrency(interestEarned)}</span>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 w-full pt-4">
                    <button
                      onClick={() => {
                        setBookingModalOpen(false);
                        navigate('/portfolio');
                      }}
                      className="flex-1 py-3 border border-brand-border hover:bg-brand-cardHover text-brand-textPrimary font-semibold text-xs rounded-xl"
                    >
                      View Portfolio holdings
                    </button>
                    <button
                      onClick={() => setBookingModalOpen(false)}
                      className="flex-1 py-3 bg-brand-accent text-white font-bold text-xs rounded-xl shadow-md shadow-brand-accent/20"
                    >
                      Done
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default FdDetailsScreen;
