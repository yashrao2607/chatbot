import React, { useState, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MessageSquare, X, Send, Bot, User, Sparkles, RefreshCw, 
  HelpCircle, Calendar, Wallet, Percent, ShieldCheck, ArrowRight, ArrowLeftRight 
} from 'lucide-react';
import type { RootState } from '../../store/store';
import { addMessage, setTyping, clearChat } from '../../store/slices/chatSlice';
import { loginSuccess } from '../../store/slices/authSlice';
import { addToast } from '../../store/slices/notificationSlice';
import { FD_PRODUCTS, filterMockProducts } from '../../services/mockData';
import type { UserHolding } from '../../services/mockData';
import apiClient, { isLiveBackend } from '../../services/api';
import { sendToGemini, isGeminiAvailable, resetGeminiHistory } from '../../services/geminiService';
import BankLogo from './BankLogo';
import { getEliteSuggestions } from '../../services/suggestionService';

interface OnboardingData {
  name: string;
  pan: string;
  mobile: string;
  dob: string;
  email: string;
}

// Routes where the floating chatbot should be HIDDEN
const HIDDEN_ROUTES = ['/chat', '/kyc', '/aadhaar', '/verify-aadhaar', '/verify-pan'];

const parseBoldText = (text: string): React.ReactNode[] => {
  const parts = text.split(/\*\*([^*]+)\*\*/g);
  return parts.map((part, i) => {
    if (i % 2 === 1) {
      return <strong key={i} className="font-bold text-brand-textPrimary">{part}</strong>;
    }
    return part;
  });
};

const renderMessageText = (text: string): React.ReactNode => {
  if (!text) return null;
  const lines = text.split('\n');
  return (
    <div className="space-y-1">
      {lines.map((line, idx) => {
        let cleanLine = line.trim();
        const isBullet = cleanLine.startsWith('*') || cleanLine.startsWith('•') || cleanLine.startsWith('-');
        if (isBullet) {
          cleanLine = cleanLine.replace(/^[\*\•\-]\s*/, '');
          return (
            <ul key={idx} className="list-disc pl-4 space-y-0.5 my-0.5">
              <li className="text-[11px] leading-relaxed text-brand-textPrimary">{parseBoldText(cleanLine)}</li>
            </ul>
          );
        }
        const numMatch = cleanLine.match(/^(\d+)\.\s+(.*)/);
        if (numMatch) {
          const num = numMatch[1];
          const content = numMatch[2];
          return (
            <ol key={idx} className="list-decimal pl-4 space-y-0.5 my-0.5">
              <li className="text-[11px] leading-relaxed text-brand-textPrimary">
                <span className="font-semibold">{num}. </span>
                {parseBoldText(content)}
              </li>
            </ol>
          );
        }
        if (cleanLine === '') {
          return <div key={idx} className="h-0.5" />;
        }
        return <p key={idx} className="text-[11px] leading-relaxed text-brand-textPrimary">{parseBoldText(line)}</p>;
      })}
    </div>
  );
};

const FloatingChatbot: React.FC = () => {
  const dispatch = useDispatch();
  const location = useLocation();
  const navigate = useNavigate();

  const { messages, isTyping } = useSelector((state: RootState) => state.chat);
  const { user, isAuthenticated } = useSelector((state: RootState) => state.auth);
  const { holdings, totalInvestment, totalReturns, activeCount } = useSelector((state: RootState) => state.portfolio);

  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);
  const [aiEnabled] = useState(isGeminiAvailable());

  const matchFd = location.pathname.match(/\/fd\/([^/]+)/);
  const currentFdId = matchFd ? matchFd[1] : undefined;
  const currentFdProduct = FD_PRODUCTS.find(p => p.id === currentFdId);
  const currentFdName = currentFdProduct?.name;

  // Onboarding workflow state (for guests in mock mode)
  const [onboardingStep, setOnboardingStep] = useState<number>(0);
  const [onboardingData, setOnboardingData] = useState<OnboardingData>({
    name: '',
    pan: '',
    mobile: '',
    dob: '',
    email: '',
  });

  // Auto scroll
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  }, [messages, isTyping, isOpen]);

  // Reset chat history when navigating to a different bank details page
  const prevPathRef = useRef(location.pathname);
  useEffect(() => {
    if (location.pathname.startsWith('/fd/')) {
      if (prevPathRef.current !== location.pathname) {
        dispatch(clearChat());
        if (isLiveBackend()) {
          apiClient.delete('/chat/history').catch(err => console.error('Failed to clear backend chat history:', err));
        } else {
          resetGeminiHistory();
        }
      }
    }
    prevPathRef.current = location.pathname;
  }, [location.pathname, dispatch]);


  // The chatbot only should appear in the FD journey (e.g., /fd/:id page)
  const isFdJourney = location.pathname.startsWith('/fd/');
  if (!isFdJourney) return null;


  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(val);
  };

  const validateOnboardingInput = (text: string, step: number): string | null => {
    if (step === 1) {
      if (text.trim().length < 3) return 'Please enter a valid name (at least 3 characters)';
    }
    if (step === 2) {
      const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/i;
      if (!panRegex.test(text.trim())) return 'Invalid PAN format. Must be 10 characters (e.g. ABCDE1234F)';
    }
    if (step === 3) {
      const mobileRegex = /^\d{10}$/;
      if (!mobileRegex.test(text.trim())) return 'Invalid Mobile. Must be exactly 10 digits';
    }
    if (step === 4) {
      const dobRegex = /^\d{4}-\d{2}-\d{2}$/;
      if (!dobRegex.test(text.trim())) return 'Invalid DOB format. Use YYYY-MM-DD';
    }
    if (step === 5) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(text.trim())) return 'Invalid Email address';
    }
    return null;
  };

  /**
   * Maps a widget key from Gemini or backend to the frontend message type
   */
  const mapWidgetToType = (widget: string | null): any => {
    if (!widget) return 'text';
    const map: Record<string, string> = {
      'FD_SEARCH': 'search_results',
      'PORTFOLIO': 'portfolio_summary',
      'MATURITY_TRACKER': 'maturity_summary',
      'FD_CALCULATOR': 'calculator_widget',
      'FAQ': 'faq_list',
      'FD_COMPARE': 'text',
    };
    return map[widget] || 'text';
  };

  /**
   * Returns widget data based on the widget type
   */
  const getWidgetData = (widget: string | null, queryText = ''): any => {
    if (!widget) return null;
    switch (widget) {
      case 'FD_SEARCH':
        return filterMockProducts(queryText).slice(0, 3);
      case 'PORTFOLIO':
        return { totalInvestment, totalReturns, activeCount, holdings };
      case 'MATURITY_TRACKER':
        return holdings;
      default:
        return null;
    }
  };

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    // Add User Message
    const userMsgId = `user_${Date.now()}`;
    dispatch(addMessage({
      id: userMsgId,
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }));
    setInput('');

    // If using the real backend, direct the message to the REST API
    if (isLiveBackend()) {
      dispatch(setTyping(true));
      try {
        const response = await apiClient.post('/chat/message', { message: textToSend, currentFdId });
        dispatch(setTyping(false));
        if (response.data?.success && response.data?.response) {
          const botRes = response.data.response;
          
          if (botRes.token && botRes.user) {
            dispatch(loginSuccess({
              user: botRes.user,
              accessToken: botRes.token,
              refreshToken: `refresh_${botRes.user.id}`
            }));
            dispatch(addToast({ message: `Account initialized successfully! Welcome ${botRes.user.name}.`, type: 'success' }));
          }

          dispatch(addMessage({
            id: `bot_${Date.now()}`,
            sender: 'bot',
            text: botRes.message,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            type: mapWidgetToType(botRes.widget),
            data: botRes.data?.holdings || botRes.data?.products || botRes.data || null,
            intentChips: botRes.intentChips || (botRes.widget ? [botRes.widget] : [])
          }));
        }
      } catch (err: any) {
        dispatch(setTyping(false));
        const errMsg = err?.response?.data?.message || err?.message || 'Connection failed';
        dispatch(addMessage({
          id: `bot_err_${Date.now()}`,
          sender: 'bot',
          text: `⚠️ Error reaching assistant: ${errMsg}.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }));
      }
      return;
    }

    // --- MOCK MODE LOGIC ---

    // Onboarding flow (deterministic — not AI)
    if (onboardingStep > 0 && onboardingStep < 6) {
      const errorMsg = validateOnboardingInput(textToSend, onboardingStep);
      if (errorMsg) {
        dispatch(setTyping(true));
        setTimeout(() => {
          dispatch(setTyping(false));
          dispatch(addMessage({
            id: `onboard_err_${Date.now()}`,
            sender: 'bot',
            text: `⚠️ ${errorMsg}. Please try again.`,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }));
        }, 600);
        return;
      }

      const updatedData = { ...onboardingData };
      if (onboardingStep === 1) updatedData.name = textToSend.toUpperCase();
      if (onboardingStep === 2) updatedData.pan = textToSend.toUpperCase();
      if (onboardingStep === 3) updatedData.mobile = textToSend;
      if (onboardingStep === 4) updatedData.dob = textToSend;
      if (onboardingStep === 5) updatedData.email = textToSend;
      setOnboardingData(updatedData);

      dispatch(setTyping(true));
      setTimeout(() => {
        dispatch(setTyping(false));
        const nextStep = onboardingStep + 1;
        setOnboardingStep(nextStep);

        const prompts: Record<number, string> = {
          2: `Got it, ${updatedData.name}. What is your PAN Number?`,
          3: `Thank you. Now, please enter your 10-digit Mobile Number.`,
          4: `Perfect. What is your Date of Birth? (format: YYYY-MM-DD)`,
          5: `Almost done. Please provide your Email Address.`,
          6: `Excellent! Verifying your details with Income Tax database & sending registration...`
        };

        dispatch(addMessage({
          id: `onboard_prompt_${nextStep}_${Date.now()}`,
          sender: 'bot',
          text: prompts[nextStep],
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }));

        if (nextStep === 6) {
          executeRegistration(updatedData);
        }
      }, 1000);

      return;
    }

    // Check for registration intent (deterministic)
    const upperText = textToSend.toUpperCase();
    if (upperText.includes('REGISTER') || upperText.includes('ONBOARD') || upperText.includes('SIGN UP')) {
      if (isAuthenticated) {
        dispatch(addMessage({
          id: `bot_${Date.now()}`,
          sender: 'bot',
          text: `You are already logged in as ${user?.name}.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }));
      } else {
        setOnboardingStep(1);
        dispatch(addMessage({
          id: `bot_onboard_${Date.now()}`,
          sender: 'bot',
          text: "Let's set up your profile. First, what is your Full Name?",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }));
      }
      return;
    }

    // Use Gemini AI for all other queries
    if (aiEnabled) {
      dispatch(setTyping(true));
      try {
        const geminiResponse = await sendToGemini(textToSend, {
          userName: user?.name,
          isAuthenticated,
          holdingsCount: activeCount,
          totalInvestment,
          currentFdId,
        });
        dispatch(setTyping(false));

        const widgetType = mapWidgetToType(geminiResponse.widget);
        const widgetData = getWidgetData(geminiResponse.widget, textToSend);

        dispatch(addMessage({
          id: `bot_${Date.now()}`,
          sender: 'bot',
          text: geminiResponse.text,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          type: widgetType,
          data: widgetData,
          intentChips: geminiResponse.intentChips.length > 0 ? geminiResponse.intentChips : ['FD_SEARCH', 'HELP'],
        }));
      } catch {
        dispatch(setTyping(false));
        processMockBotIntent(textToSend);
      }
    } else {
      // Fallback to deterministic intent matching
      dispatch(setTyping(true));
      setTimeout(() => {
        dispatch(setTyping(false));
        processMockBotIntent(textToSend);
      }, 1000);
    }
  };

  const executeRegistration = async (data: OnboardingData) => {
    dispatch(setTyping(true));
    try {
      const response = await apiClient.post('/auth/register', data);
      if (response.data.success) {
        dispatch(loginSuccess({
          user: response.data.user,
          accessToken: response.data.accessToken,
          refreshToken: response.data.refreshToken,
        }));
        setOnboardingStep(0);
        dispatch(addMessage({
          id: `onboard_success_${Date.now()}`,
          sender: 'bot',
          text: `🎉 Registration Successful! Welcome aboard, ${data.name}. You can now start searching and booking FDs!`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          intentChips: ["FD_SEARCH", "FD_CALCULATOR"],
          type: 'text'
        }));
        dispatch(addToast({ message: `Welcome ${data.name}!`, type: 'success' }));
      }
    } catch (err: any) {
      const errMsg = err?.response?.data?.message || err?.message || 'Rejected';
      dispatch(addMessage({
        id: `onboard_fail_${Date.now()}`,
        sender: 'bot',
        text: `❌ Registration failed: ${errMsg}. Let's restart. What is your Full Name?`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }));
      setOnboardingStep(1);
    }
  };

  /** Deterministic fallback intent matching */
  const processMockBotIntent = (inputQuery: string) => {
    const query = inputQuery.toUpperCase();

    if (query.includes('SEARCH') || query.includes('RATES') || query.includes('DISCOVER') || query.includes('BEST') || query.includes('FD_SEARCH')) {
      const topProducts = filterMockProducts(inputQuery);
      let safetyDisclaimer = "";
      if (topProducts.length > 0) {
        const hasNbfc = topProducts.some(p => p.type === 'NBFC');
        const hasBank = topProducts.some(p => p.type === 'BANK');
        if (hasNbfc && !hasBank) {
          safetyDisclaimer = "\n\n⚠️ **Note: Corporate/NBFC FDs are not covered by DICGC insurance. Please check credit ratings (e.g. CRISIL AAA) before investing.**";
        } else if (hasBank && !hasNbfc) {
          safetyDisclaimer = "\n\n🛡️ **Note: Bank deposits are insured up to ₹5 Lakhs per depositor per bank by DICGC.**";
        }
      }
      dispatch(addMessage({
        id: `bot_${Date.now()}`,
        sender: 'bot',
        text: "Here are the top active Fixed Deposits currently available in our marketplace based on your search:" + safetyDisclaimer,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: 'search_results',
        data: topProducts,
        intentChips: ["FD_COMPARE", "FD_CALCULATOR"]
      }));
    } else if (query.includes('PORTFOLIO') || query.includes('HOLDINGS') || query.includes('INVESTMENT') || query.includes('PORTFOLIO_DETAILS')) {
      if (!isAuthenticated) {
        dispatch(addMessage({
          id: `bot_${Date.now()}`,
          sender: 'bot',
          text: "Please register or log in to view your holdings. Type 'register' to get started!",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          intentChips: ["REGISTER"]
        }));
        return;
      }
      dispatch(addMessage({
        id: `bot_${Date.now()}`,
        sender: 'bot',
        text: `Here is a summary of your active FD holdings:`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: 'portfolio_summary',
        data: { totalInvestment, totalReturns, activeCount, holdings },
        intentChips: ["MATURITY_TRACKER", "FD_SEARCH"]
      }));
    } else if (query.includes('MATURITY') || query.includes('TRACK') || query.includes('TIMELINE') || query.includes('MATURITY_TRACKER')) {
      dispatch(addMessage({
        id: `bot_${Date.now()}`,
        sender: 'bot',
        text: "Here is your upcoming fixed deposit maturity tracking timeline details:",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: 'maturity_summary',
        data: holdings,
        intentChips: ["PORTFOLIO_DETAILS", "HELP"]
      }));
    } else if (query.includes('COMPARE') || query.includes('FD_COMPARE')) {
      dispatch(addMessage({
        id: `bot_${Date.now()}`,
        sender: 'bot',
        text: "You can compare rates from Bajaj Finance, Shriram Finance, and Suryoday SFB on our Compare screen.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        intentChips: ["FD_SEARCH"]
      }));
    } else if (query.includes('CALCULATOR') || query.includes('CALCULATE') || query.includes('FD_CALCULATOR')) {
      dispatch(addMessage({
        id: `bot_${Date.now()}`,
        sender: 'bot',
        text: "Use this interactive calculator widget to estimate compounding returns for your deposit:",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: 'calculator_widget',
        intentChips: ["FD_SEARCH", "HELP"]
      }));
    } else if (query.includes('HELP') || query.includes('COMMANDS')) {
      dispatch(addMessage({
        id: `bot_${Date.now()}`,
        sender: 'bot',
        text: "You can interact with me using the chips below or type queries like:\n• 'Show best FD rates'\n• 'What is my total portfolio value?'\n• 'When are my FDs maturing?'",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        intentChips: ["FD_SEARCH", "PORTFOLIO_DETAILS", "MATURITY_TRACKER", "FD_CALCULATOR", "FAQ"]
      }));
    } else if (query.includes('FAQ') || query.includes('QUESTION')) {
      dispatch(addMessage({
        id: `bot_${Date.now()}`,
        sender: 'bot',
        text: "Here are some commonly asked questions regarding Fixed Deposit investments on Blostem:",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: 'faq_list',
        intentChips: ["HELP", "FD_SEARCH"]
      }));
    } else {
      dispatch(addMessage({
        id: `bot_${Date.now()}`,
        sender: 'bot',
        text: "I didn't quite capture that. You can click on the quick actions below to find FDs, verify details, or request my help.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        intentChips: ["HELP", "FD_SEARCH", "PORTFOLIO_DETAILS"]
      }));
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      {/* Slide-over Drawer Chat Interface */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 50 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="w-[90vw] sm:w-[380px] h-[500px] bg-brand-card border border-brand-border rounded-2xl shadow-2xl flex flex-col overflow-hidden mb-4 mr-0 md:mr-2"
          >
            {/* Header */}
            <div className="p-4 border-b border-brand-border bg-brand-accent text-white flex items-center justify-between shadow-md">
              <div className="flex items-center space-x-2.5">
                <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
                  <Bot size={18} className="text-white" />
                </div>
                <div>
                  <h4 className="text-xs font-bold flex items-center space-x-1">
                    <span>Blostem AI Assistant</span>
                    {aiEnabled && <Sparkles size={12} className="text-amber-300 animate-pulse" />}
                  </h4>
                  <p className="text-[9px] text-white/80">
                    {aiEnabled ? 'Powered by Gemini AI • Online' : 'Online • Live Support'}
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="p-1 rounded-full hover:bg-white/10 text-white transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {/* AI Badge */}
            <div className="px-3 py-1 bg-brand-bg border-b border-brand-border flex items-center justify-between text-[9px] text-brand-textSecondary">
              <span>Engine:</span>
              <span className={`font-bold uppercase ${aiEnabled ? 'text-brand-accent' : 'text-emerald-600'}`}>
                {aiEnabled ? '✨ Gemini AI' : '⚙️ Rule-based'}
              </span>
            </div>

            {/* Messages */}
            <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-brand-bg/50">
              {messages.map((msg) => {
                const isBot = msg.sender === 'bot';
                return (
                  <div key={msg.id} className={`flex ${isBot ? 'justify-start' : 'justify-end'}`}>
                    <div className={`flex items-start space-x-2 max-w-[85%] ${isBot ? '' : 'flex-row-reverse space-x-reverse'}`}>
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] flex-shrink-0 ${
                        isBot ? 'bg-brand-accent/15 border border-brand-accent/25 text-brand-accent' : 'bg-brand-border text-brand-textSecondary'
                      }`}>
                        {isBot ? <Bot size={12} /> : <User size={12} />}
                      </div>

                      <div className="space-y-1">
                        <div className={`p-3 rounded-xl text-xs leading-relaxed whitespace-pre-wrap shadow-sm ${
                          isBot 
                            ? 'bg-brand-card border border-brand-border text-brand-textPrimary rounded-tl-none'
                            : 'bg-brand-accent text-white rounded-tr-none font-medium'
                        }`}>
                          {isBot ? renderMessageText(msg.text) : msg.text}

                          {/* RENDER RICH CUSTOM CARD: Search results */}
                          {msg.type === 'search_results' && msg.data && (
                            <div className="mt-2.5 space-y-2">
                              {msg.data.slice(0, 2).map((prod: any) => (
                                <div key={prod.id} className="p-2 bg-brand-bg border border-brand-border rounded-lg flex items-center justify-between gap-2">
                                  <div className="flex items-center space-x-2">
                                    <BankLogo bankId={prod.id} bankName={prod.name} className="w-6 h-6" />
                                    <div>
                                      <p className="text-[10px] font-bold text-brand-textPrimary truncate max-w-[100px]">{prod.name}</p>
                                      <p className="text-[9px] text-brand-accent font-semibold">{prod.rates_range} Yield</p>
                                    </div>
                                  </div>
                                  <button
                                    onClick={() => {
                                      setIsOpen(false);
                                      navigate(`/fd/${prod.id}`);
                                    }}
                                    className="px-2 py-1 bg-brand-accent text-white font-bold text-[8px] rounded"
                                  >
                                    Invest
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* RENDER RICH CUSTOM CARD: Portfolio summary */}
                          {msg.type === 'portfolio_summary' && msg.data && (
                            <div className="mt-2.5 p-2 bg-brand-bg border border-brand-border rounded-lg space-y-2">
                              <div className="grid grid-cols-2 gap-1.5 text-center">
                                <div className="p-1 bg-brand-card rounded border border-brand-border/60">
                                  <span className="text-[8px] text-brand-textSecondary uppercase block">Invested</span>
                                  <span className="text-[10px] font-bold block">{formatCurrency(msg.data.totalInvestment)}</span>
                                </div>
                                <div className="p-1 bg-brand-card rounded border border-brand-border/60">
                                  <span className="text-[8px] text-brand-textSecondary uppercase block">Returns</span>
                                  <span className="text-[10px] font-bold text-emerald-600 block">+{formatCurrency(msg.data.totalReturns)}</span>
                                </div>
                              </div>
                            </div>
                          )}

                          {/* RENDER RICH CUSTOM CARD: Maturity summary */}
                          {msg.type === 'maturity_summary' && msg.data && (
                            <div className="mt-2.5 space-y-1.5">
                              {msg.data.slice(0, 2).map((fd: UserHolding) => (
                                <div key={fd.id} className="p-2 bg-brand-bg border border-brand-border rounded-lg flex justify-between items-center text-[9px]">
                                  <div>
                                    <p className="font-bold text-brand-textPrimary">{fd.bankName}</p>
                                    <p className="text-[8px] text-brand-textSecondary">Due: {fd.maturityDate}</p>
                                  </div>
                                  <span className="font-bold text-brand-accent">{formatCurrency(fd.maturityAmount)}</span>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* RENDER RICH CUSTOM CARD: Mini Calculator Widget */}
                          {msg.type === 'calculator_widget' && (
                            <div className="mt-2.5 p-2.5 bg-brand-bg border border-brand-border rounded-lg space-y-1.5">
                              <div className="flex justify-between text-[9px] text-brand-textSecondary">
                                <span>Principal</span>
                                <span className="font-bold text-brand-textPrimary">₹1,00,000</span>
                              </div>
                              <div className="flex justify-between text-[9px] text-brand-textSecondary">
                                <span>ROI (8.50%)</span>
                                <span className="font-bold text-brand-accent">₹8,500</span>
                              </div>
                              <div className="pt-1 border-t border-brand-border/30 flex justify-between text-[10px] text-brand-textPrimary font-bold">
                                <span>Maturity</span>
                                <span className="text-emerald-600">₹1,08,500</span>
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Chips / Action Badges */}
                        {isBot && msg.intentChips && (
                          <div className="flex flex-wrap gap-1.5 pt-1.5">
                            {getEliteSuggestions(msg.intentChips, currentFdId).map((suggestion) => (
                              <button
                                key={suggestion}
                                onClick={() => handleSend(suggestion)}
                                className="px-3 py-1.5 border border-brand-accent/20 bg-brand-accent/5 hover:bg-brand-accent/15 hover:scale-[1.02] active:scale-[0.98] text-brand-accent text-[10px] font-bold rounded-full transition-all text-left shadow-sm cursor-pointer"
                              >
                                {suggestion}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}

              {isTyping && (
                <div className="flex justify-start">
                  <div className="flex items-start space-x-2">
                    <div className="w-6 h-6 rounded-full bg-brand-accent/10 border border-brand-accent/30 text-brand-accent flex items-center justify-center">
                      <Bot size={12} />
                    </div>
                    <div className="bg-brand-card border border-brand-border px-3 py-2 rounded-xl rounded-tl-none flex items-center space-x-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-brand-accent animate-ping" />
                      <span className="text-[10px] text-brand-textSecondary">
                        {aiEnabled ? 'Thinking with AI...' : 'Typing...'}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              <div ref={chatEndRef} />
            </div>

            {/* Input form */}
            <div className="p-3 border-t border-brand-border bg-brand-card flex items-center space-x-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSend(input);
                }}
                placeholder={
                  onboardingStep > 0
                    ? `Step ${onboardingStep} info...`
                    : aiEnabled
                      ? "Ask anything about FDs..."
                      : "Ask rates, portfolio value..."
                }
                className="flex-grow px-3 py-2 bg-brand-bg hover:bg-brand-cardHover border border-brand-border rounded-xl text-xs focus:outline-none transition-colors"
              />
              <button
                onClick={() => handleSend(input)}
                disabled={!input.trim()}
                className="w-8 h-8 rounded-xl bg-brand-accent text-white hover:bg-brand-accentHover flex items-center justify-center disabled:opacity-50 disabled:hover:bg-brand-accent transition-colors"
              >
                <Send size={12} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Action Button Trigger */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="w-14 h-14 rounded-full bg-brand-accent text-white flex items-center justify-center shadow-xl cyber-glow cursor-pointer"
      >
        {isOpen ? <X size={24} /> : <MessageSquare size={24} />}
      </motion.button>
    </div>
  );
};

export default FloatingChatbot;
