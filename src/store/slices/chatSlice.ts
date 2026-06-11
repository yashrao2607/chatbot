import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

export interface Message {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  timestamp: string;
  intentChips?: string[]; // Intents that can be clicked
  suggestedPrompts?: string[]; // Suggested questions
  type?: 'text' | 'search_results' | 'compare_results' | 'calculator_widget' | 'portfolio_summary' | 'maturity_summary' | 'faq_list' | 'onboarding_prompt';
  data?: any; // Custom metadata for rendering rich widgets inside chat
}

interface ChatState {
  messages: Message[];
  isTyping: boolean;
  isLoading: boolean;
  error: string | null;
}

const initialWelcomeMessage: Message = {
  id: "welcome",
  sender: "bot",
  text: "Hello! I am Blostem, your FD Portfolio Assistant. How can I help you today?",
  timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  intentChips: [
    "FD_SEARCH",
    "FD_COMPARE",
    "FD_CALCULATOR",
    "PORTFOLIO_DETAILS",
    "MATURITY_TRACKER",
    "HELP"
  ],
  suggestedPrompts: [
    "Show best FD rates",
    "Calculate FD returns",
    "What is my total portfolio value?"
  ],
  type: 'text'
};

const initialState: ChatState = {
  messages: [initialWelcomeMessage],
  isTyping: false,
  isLoading: false,
  error: null,
};

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    addMessage(state, action: PayloadAction<Message>) {
      state.messages.push(action.payload);
    },
    setTyping(state, action: PayloadAction<boolean>) {
      state.isTyping = action.payload;
    },
    setLoading(state, action: PayloadAction<boolean>) {
      state.isLoading = action.payload;
    },
    setError(state, action: PayloadAction<string | null>) {
      state.error = action.payload;
    },
    clearChat(state) {
      state.messages = [initialWelcomeMessage];
      state.isTyping = false;
      state.isLoading = false;
      state.error = null;
    }
  },
});

export const { addMessage, setTyping, setLoading, setError, clearChat } = chatSlice.actions;
export default chatSlice.reducer;
