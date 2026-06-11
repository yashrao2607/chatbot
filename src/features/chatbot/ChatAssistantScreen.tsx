import React, { useState, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Send, Bot, User, CornerDownLeft, Sparkles, RefreshCw, 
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
import BankLogo from '../../components/feedback/BankLogo';
import { getEliteSuggestions } from '../../services/suggestionService';

interface OnboardingData {
  name: string;
  pan: string;
  mobile: string;
  dob: string;
  email: string;
}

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
    <div className="space-y-1.5">
      {lines.map((line, idx) => {
        let cleanLine = line.trim();
        const isBullet = cleanLine.startsWith('*') || cleanLine.startsWith('•') || cleanLine.startsWith('-');
        if (isBullet) {
          cleanLine = cleanLine.replace(/^[\*\•\-]\s*/, '');
          return (
            <ul key={idx} className="list-disc pl-5 space-y-0.5 my-0.5">
              <li className="text-xs md:text-sm leading-relaxed text-brand-textPrimary">{parseBoldText(cleanLine)}</li>
            </ul>
          );
        }
        const numMatch = cleanLine.match(/^(\d+)\.\s+(.*)/);
        if (numMatch) {
          const num = numMatch[1];
          const content = numMatch[2];
          return (
            <ol key={idx} className="list-decimal pl-5 space-y-0.5 my-0.5">
              <li className="text-xs md:text-sm leading-relaxed text-brand-textPrimary">
                <span className="font-semibold">{num}. </span>
                {parseBoldText(content)}
              </li>
            </ol>
          );
        }
        if (cleanLine === '') {
          return <div key={idx} className="h-1" />;
        }
        return <p key={idx} className="text-xs md:text-sm leading-relaxed text-brand-textPrimary">{parseBoldText(line)}</p>;
      })}
    </div>
  );
};

const ChatAssistantScreen: React.FC = () => {
  const dispatch = useDispatch();
  const location = useLocation();
  const navigate = useNavigate();
  const currentFdId = location.state?.currentFdId;

  const { messages, isTyping } = useSelector((state: RootState) => state.chat);
  const { user, isAuthenticated } = useSelector((state: RootState) => state.auth);
  const { holdings, totalInvestment, totalReturns, activeCount } = useSelector((state: RootState) => state.portfolio);

  const [input, setInput] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);
  const [aiEnabled] = useState(isGeminiAvailable());

  // Onboarding workflow state (for guests)
  const [onboardingStep, setOnboardingStep] = useState<number>(0);
  const [onboardingData, setOnboardingData] = useState<OnboardingData>({
    name: '',
    pan: '',
    mobile: '',
    dob: '',
    email: '',
  });

  // Auto scroll to bottom when new messages arrive
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // Initiate onboarding if guest enters the chat assistant or redirected from login
  useEffect(() => {
    const isRedirected = location.state?.startOnboarding;
    if (!isAuthenticated && (isRedirected || onboardingStep === 0)) {
      dispatch(clearChat());
      resetGeminiHistory();
      setOnboardingStep(1);
      dispatch(addMessage({
        id: `onboard_init`,
        sender: 'bot',
        text: "Welcome to Blostem! It looks like you don't have an active profile with us. Let's get you registered so you can access our FD discover and portfolio. First, what is your Full Name?",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: 'text'
      }));
    }
  }, [isAuthenticated, location.state]);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(val);
  };

  // Onboarding input validation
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
        const response = await apiClient.post('/chat/message', { message: textToSend });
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

    // If Guest Onboarding is active, handle it in a state machine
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

      // Update data
      const updatedData = { ...onboardingData };
      if (onboardingStep === 1) updatedData.name = textToSend.toUpperCase();
      if (onboardingStep === 2) updatedData.pan = textToSend.toUpperCase();
      if (onboardingStep === 3) updatedData.mobile = textToSend;
      if (onboardingStep === 4) updatedData.dob = textToSend;
      if (onboardingStep === 5) updatedData.email = textToSend;
      setOnboardingData(updatedData);

      // Trigger next step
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

        // Execute registration immediately after Email step
        if (nextStep === 6) {
          executeRegistration(updatedData);
        }
      }, 1000);

      return;
    }

    // Use Gemini AI for intelligent responses
    if (aiEnabled) {
      dispatch(setTyping(true));
      try {
        const geminiResponse = await sendToGemini(textToSend, {
          userName: user?.name,
          isAuthenticated,
          holdingsCount: activeCount,
          totalInvestment,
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
        processBotIntent(textToSend);
      }
    } else {
      // Fallback to deterministic intent matching
      dispatch(setTyping(true));
      setTimeout(() => {
        dispatch(setTyping(false));
        processBotIntent(textToSend);
      }, 1200);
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
        setOnboardingStep(0); // Onboarding complete!
        
        // Add Success message
        dispatch(addMessage({
          id: `onboard_success_${Date.now()}`,
          sender: 'bot',
          text: `🎉 Registration Successful! Welcome aboard, ${data.name}. I have created your portfolio and synced the dashboard. Let's find your first Fixed Deposit!`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          intentChips: [
            "FD_SEARCH",
            "FD_CALCULATOR",
            "HELP"
          ],
          type: 'text'
        }));
        dispatch(addToast({ message: `Registration successful: Welcome ${data.name}!`, type: 'success' }));
      }
    } catch (err: any) {
      const errMsg = err?.response?.data?.message || err?.message || 'Verification rejected';
      dispatch(addMessage({
        id: `onboard_fail_${Date.now()}`,
        sender: 'bot',
        text: `❌ Registration failed: ${errMsg}. Let's try again. What is your Full Name?`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }));
      setOnboardingStep(1); // Restart
    }
  };

  // Deterministic fallback intent processing
  const processBotIntent = (inputQuery: string) => {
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
    } 
    
    else if (query.includes('PORTFOLIO') || query.includes('HOLDINGS') || query.includes('INVESTMENT') || query.includes('PORTFOLIO_DETAILS')) {
      if (!isAuthenticated) return;
      dispatch(addMessage({
        id: `bot_${Date.now()}`,
        sender: 'bot',
        text: `Here is a summary of your active FD holdings:`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: 'portfolio_summary',
        data: { totalInvestment, totalReturns, activeCount, holdings },
        intentChips: ["MATURITY_TRACKER", "FD_SEARCH"]
      }));
    }

    else if (query.includes('MATURITY') || query.includes('TRACK') || query.includes('TIMELINE') || query.includes('MATURITY_TRACKER')) {
      dispatch(addMessage({
        id: `bot_${Date.now()}`,
        sender: 'bot',
        text: "Here is your upcoming fixed deposit maturity tracking timeline details:",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: 'maturity_summary',
        data: holdings,
        intentChips: ["PORTFOLIO_DETAILS", "HELP"]
      }));
    }

    else if (query.includes('COMPARE') || query.includes('FD_COMPARE')) {
      dispatch(addMessage({
        id: `bot_${Date.now()}`,
        sender: 'bot',
        text: "Select FDs from the discovery page and compare their ROI and tax rules side by side in the comparison matrix.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        intentChips: ["FD_SEARCH", "FD_CALCULATOR"]
      }));
    }

    else if (query.includes('CALCULATOR') || query.includes('CALCULATE') || query.includes('FD_CALCULATOR')) {
      dispatch(addMessage({
        id: `bot_${Date.now()}`,
        sender: 'bot',
        text: "Use this interactive calculator widget to estimate compounding returns for your deposit:",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: 'calculator_widget',
        intentChips: ["FD_SEARCH", "HELP"]
      }));
    }

    else if (query.includes('HELP') || query.includes('COMMANDS')) {
      dispatch(addMessage({
        id: `bot_${Date.now()}`,
        sender: 'bot',
        text: "You can interact with me using the chips below or type queries like:\n• 'Show best FD rates'\n• 'What is my total portfolio value?'\n• 'When are my FDs maturing?'",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        intentChips: [
          "FD_SEARCH",
          "PORTFOLIO_DETAILS",
          "MATURITY_TRACKER",
          "FD_CALCULATOR",
          "FAQ"
        ]
      }));
    }

    else if (query.includes('FAQ') || query.includes('QUESTION')) {
      dispatch(addMessage({
        id: `bot_${Date.now()}`,
        sender: 'bot',
        text: "Here are some commonly asked questions regarding Fixed Deposit investments on Blostem:",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: 'faq_list',
        intentChips: ["HELP", "FD_SEARCH"]
      }));
    }

    else {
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
    <div className="h-[80vh] flex flex-col border border-brand-border bg-brand-card/25 rounded-2xl glass-panel relative overflow-hidden animate-fade-in">
      
      {/* Bot Chat Header */}
      <div className="p-4 border-b border-brand-border bg-brand-card/90 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-brand-accent/10 border border-brand-accent/20 flex items-center justify-center text-brand-accent cyber-glow">
            <Bot size={22} />
          </div>
          <div>
            <h3 className="text-sm font-bold text-brand-textPrimary flex items-center space-x-2">
              <span>Blostem AI Assistant</span>
              {aiEnabled && <Sparkles size={14} className="text-brand-accent animate-pulse" />}
            </h3>
            <p className="text-[10px] text-brand-textSecondary mt-0.5 flex items-center space-x-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-accent animate-ping" />
              <span>{aiEnabled ? 'Powered by Gemini AI • Online' : 'Online • Ask anything'}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {aiEnabled && (
            <span className="px-2 py-1 bg-brand-accent/10 text-brand-accent text-[9px] font-bold rounded-lg border border-brand-accent/20">
              ✨ AI
            </span>
          )}
          {isAuthenticated && (
            <button 
              onClick={() => {
                dispatch(clearChat());
                resetGeminiHistory();
              }}
              className="text-xs font-semibold text-brand-textSecondary hover:text-brand-textPrimary hover:bg-brand-cardHover px-3 py-1.5 rounded-lg border border-brand-border transition-all"
            >
              Clear Thread
            </button>
          )}
        </div>
      </div>

      {/* Messages Timeline */}
      <div className="flex-grow p-4 md:p-6 overflow-y-auto space-y-4">
        {messages.map((msg) => {
          const isBot = msg.sender === 'bot';
          return (
            <div key={msg.id} className={`flex ${isBot ? 'justify-start' : 'justify-end'} animate-slide-up`}>
              <div className={`flex items-start space-x-3 max-w-[85%] ${isBot ? '' : 'flex-row-reverse space-x-reverse'}`}>
                {/* Avatar */}
                <div className={`w-8 h-8 rounded-lg border flex items-center justify-center flex-shrink-0 ${
                  isBot 
                    ? 'bg-brand-accent/15 border-brand-accent/30 text-brand-accent'
                    : 'bg-brand-card border-brand-border text-brand-textSecondary'
                }`}>
                  {isBot ? <Bot size={16} /> : <User size={16} />}
                </div>

                {/* Bubble Content */}
                <div className="space-y-2 text-left">
                  <div className={`p-4 rounded-2xl text-xs md:text-sm leading-relaxed whitespace-pre-wrap ${
                    isBot 
                      ? 'bg-brand-card border border-brand-border text-brand-textPrimary rounded-tl-sm'
                      : 'bg-brand-accent text-white font-semibold rounded-tr-sm shadow-md shadow-brand-accent/10'
                  }`}>
                    {isBot ? renderMessageText(msg.text) : msg.text}

                    {/* RENDER RICH CUSTOM CARD: Search results */}
                    {msg.type === 'search_results' && msg.data && (
                      <div className="mt-4 space-y-3">
                        {msg.data.map((prod: any) => (
                          <div key={prod.id} className="p-3 bg-brand-bg border border-brand-border rounded-xl flex items-center justify-between gap-3">
                            <div className="flex items-center space-x-2.5">
                              <BankLogo bankId={prod.id} bankName={prod.name} className="w-8 h-8" />
                              <div>
                                <p className="text-xs font-bold text-brand-textPrimary">{prod.name}</p>
                                <p className="text-[10px] text-brand-accent font-semibold">{prod.rates_range} Yield</p>
                              </div>
                            </div>
                            <button
                              onClick={() => navigate(`/fd/${prod.id}`)}
                              className="px-3 py-1.5 bg-brand-accent text-white font-bold text-[10px] rounded-lg"
                            >
                              Invest
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* RENDER RICH CUSTOM CARD: Portfolio summary */}
                    {msg.type === 'portfolio_summary' && msg.data && (
                      <div className="mt-4 p-4 bg-brand-bg border border-brand-border rounded-xl space-y-3 w-full">
                        <div className="grid grid-cols-3 gap-2 text-center">
                          <div className="p-2 bg-brand-card border border-brand-border/60 rounded-lg">
                            <span className="text-[9px] text-brand-textSecondary uppercase block">Invested</span>
                            <span className="text-xs font-bold block mt-0.5">{formatCurrency(msg.data.totalInvestment)}</span>
                          </div>
                          <div className="p-2 bg-brand-card border border-brand-border/60 rounded-lg">
                            <span className="text-[9px] text-brand-textSecondary uppercase block">Returns</span>
                            <span className="text-xs font-bold text-[#10b981] block mt-0.5">+{formatCurrency(msg.data.totalReturns)}</span>
                          </div>
                          <div className="p-2 bg-brand-card border border-brand-border/60 rounded-lg">
                            <span className="text-[9px] text-brand-textSecondary uppercase block">Active</span>
                            <span className="text-xs font-bold block mt-0.5">{msg.data.activeCount} FDs</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* RENDER RICH CUSTOM CARD: Maturity summary */}
                    {msg.type === 'maturity_summary' && msg.data && (
                      <div className="mt-4 space-y-2">
                        {msg.data.map((fd: UserHolding) => (
                          <div key={fd.id} className="p-3 bg-brand-bg border border-brand-border rounded-xl flex justify-between items-center text-xs">
                            <div>
                              <p className="font-bold text-brand-textPrimary">{fd.bankName}</p>
                              <p className="text-[9px] text-brand-textSecondary mt-0.5">Maturity Date: {fd.maturityDate}</p>
                            </div>
                            <span className="text-xs font-bold text-brand-accent">{formatCurrency(fd.maturityAmount)}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* RENDER RICH CUSTOM CARD: Mini Calculator Widget */}
                    {msg.type === 'calculator_widget' && (
                      <div className="mt-4 p-4 bg-brand-bg border border-brand-border rounded-xl space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] text-brand-textSecondary uppercase">Compounding yields for ₹1 Lakh FD</span>
                        </div>
                        <div className="p-3 bg-brand-card rounded-lg border border-brand-border/40 space-y-1.5 text-xs text-brand-textSecondary">
                          <div className="flex justify-between">
                            <span>Principal</span>
                            <span className="font-bold text-brand-textPrimary">₹1,00,000</span>
                          </div>
                          <div className="flex justify-between">
                            <span>ROI (8.50%)</span>
                            <span className="font-bold text-brand-accent">₹8,500</span>
                          </div>
                          <div className="pt-1.5 border-t border-brand-border/30 flex justify-between text-brand-textPrimary font-bold">
                            <span>Maturity (1 Yr)</span>
                            <span className="text-[#10b981]">₹1,08,500</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* RENDER RICH CUSTOM CARD: FAQ List */}
                    {msg.type === 'faq_list' && (
                      <div className="mt-4 space-y-2">
                        {[
                          { q: "Is investing in small finance banks safe?", a: "Yes, small finance banks are fully licensed and regulated by RBI. Deposits are insured under DICGC up to ₹5 Lakhs." },
                          { q: "What is corporate FD vs bank FD?", a: "Corporate FDs are issued by NBFCs (like Bajaj/Shriram) and carry credit ratings. Bank FDs are issued by banks and carry RBI insurance." },
                        ].map((faq, idx) => (
                          <div key={idx} className="p-3 bg-brand-bg border border-brand-border rounded-xl space-y-1.5 text-xs">
                            <p className="font-bold text-brand-textPrimary">Q: {faq.q}</p>
                            <p className="text-brand-textSecondary leading-relaxed">{faq.a}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Timestamp & Intent Chips */}
                  <div className="flex flex-col space-y-2">
                    <span className="text-[9px] text-brand-textSecondary px-1 block">{msg.timestamp}</span>

                    {/* Predefined Intent Chips */}
                    {isBot && msg.intentChips && (
                      <div className="flex flex-wrap gap-1.5 pt-1.5">
                        {getEliteSuggestions(msg.intentChips, currentFdId).map((suggestion) => (
                          <button
                            key={suggestion}
                            onClick={() => handleSend(suggestion)}
                            className="px-3 py-1.5 border border-brand-accent/20 bg-brand-accent/5 hover:bg-brand-accent/15 hover:scale-[1.02] active:scale-[0.98] text-brand-accent text-[10px] font-bold rounded-full transition-all shadow-sm cursor-pointer"
                          >
                            {suggestion}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {/* Typing Loader animation */}
        {isTyping && (
          <div className="flex justify-start animate-slide-up">
            <div className="flex items-start space-x-3">
              <div className="w-8 h-8 rounded-lg border bg-brand-accent/10 border-brand-accent/30 text-brand-accent flex items-center justify-center flex-shrink-0">
                <Bot size={16} />
              </div>
              <div className="bg-brand-card border border-brand-border p-4 rounded-2xl rounded-tl-sm flex items-center space-x-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-brand-accent animate-typing" style={{ animationDelay: '0ms' }} />
                <span className="w-2.5 h-2.5 rounded-full bg-brand-accent animate-typing" style={{ animationDelay: '150ms' }} />
                <span className="w-2.5 h-2.5 rounded-full bg-brand-accent animate-typing" style={{ animationDelay: '300ms' }} />
                <span className="text-[10px] text-brand-textSecondary ml-2">
                  {aiEnabled ? 'AI is thinking...' : ''}
                </span>
              </div>
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Suggested Prompts Drawer */}
      {messages[messages.length - 1]?.suggestedPrompts && onboardingStep === 0 && (
        <div className="px-4 py-2 border-t border-brand-border/40 bg-brand-card/50 flex space-x-2 overflow-x-auto whitespace-nowrap scrollbar-none py-3">
          {messages[messages.length - 1].suggestedPrompts!.map((prompt) => (
            <button
              key={prompt}
              onClick={() => handleSend(prompt)}
              className="px-3 py-1.5 rounded-xl bg-brand-cardHover border border-brand-border text-brand-textSecondary hover:text-brand-textPrimary text-[11px] font-semibold transition-all"
            >
              {prompt}
            </button>
          ))}
        </div>
      )}

      {/* Chat Input panel */}
      <div className="p-4 border-t border-brand-border bg-brand-card/90">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend(input);
          }}
          className="flex items-center space-x-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              onboardingStep > 0
                ? `Enter onboarding detail for step ${onboardingStep}...`
                : aiEnabled
                  ? "Ask me anything about Fixed Deposits..."
                  : "Ask about rates, maturity, or portfolio value..."
            }
            className="flex-grow px-4 py-3.5 bg-brand-bg hover:bg-brand-cardHover border border-brand-border rounded-xl text-sm focus:outline-none transition-colors"
          />
          <button
            type="submit"
            disabled={!input.trim()}
            className="w-12 h-12 rounded-xl bg-brand-accent text-white hover:bg-brand-accentHover flex items-center justify-center disabled:opacity-50 disabled:hover:bg-brand-accent transition-colors"
          >
            <Send size={18} />
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatAssistantScreen;
