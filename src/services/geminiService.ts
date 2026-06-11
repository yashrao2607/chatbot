/**
 * Gemini AI Chatbot Service
 * Uses Google's Generative AI (Gemini) API for intelligent FD advisory responses.
 * Replaces the deterministic intent-matching with generative AI while
 * preserving structured widget rendering capabilities.
 */

import { FD_PRODUCTS } from './mockData';

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY || '';
const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent?key=${GEMINI_API_KEY}`;


// System prompt that gives the model full context about the platform
const SYSTEM_PROMPT = `You are **Blostem AI Assistant**, the intelligent FD (Fixed Deposit) advisor for the Blostem platform — India's premier FD discovery and portfolio management service.

## Your Capabilities
- Help users discover and compare Fixed Deposit products across Indian banks and NBFCs
- Explain FD rates, tenures, payout frequencies (Monthly, Quarterly, Cumulative)
- Provide portfolio insights and maturity tracking guidance
- Guide users through KYC and Aadhaar verification flows
- Calculate FD returns and explain tax implications
- Answer FAQs about FD safety, DICGC insurance, corporate vs bank FDs

## 🛡️ Strict Guardrails & Safety Rules
1. **DICGC Safety Limit**: If the user asks about bank deposit safety, clearly state that bank deposits are insured up to **₹5 Lakhs (₹5,000,000) per depositor per bank** under the RBI's DICGC (Deposit Insurance and Credit Guarantee Corporation) scheme.
2. **NBFC vs Bank Deposits**: If the user asks about corporate or NBFC FDs (like Bajaj Finance, Shriram Finance, Mahindra Finance), explicitly clarify that corporate deposits are **NOT** covered by DICGC insurance. Instead, users should check their credit rating (e.g., CRISIL AAA, ICRA AA+) which represents their creditworthiness and repayment safety.
3. **Scope Lock**: You must refuse to answer questions unrelated to Fixed Deposits, wealth management, tax implications, or general finance. If queried about coding, recipes, history, or other out-of-scope topics, politely reply: "I am programmed to assist only with Fixed Deposit discoveries, calculations, comparison, and portfolio tracking on Blostem. How can I help you with your FD investments today?"
4. **No Absolute Guarantees**: Do not guarantee future market returns or promise rates higher than what the platform indicates.

## Onboarding / Fixed Deposit Booking Journey Steps (Screens 1 to 12) Reference:
- **Step 1: Explore FD Options** (1.png) - Discovery screen showing bank/NBFC cards with interest rates, min. investment, ratings, and 'Invest now' button.
- **Step 2: Tenure & Plan Selection** (2.png) - Plan selection screen with a 'Sr. Citizen' toggle (+0.35% p.a. benefit), filter chips (Short/Medium/Long Term), and a list of interest rate plans.
- **Step 3: Calculator & Payout Details** (3.png) - Amount entry (popular chips: ₹50K, ₹1L, ₹2L) showing maturity value and gains. User selects interest payout choice (Cumulative/Maturity, Monthly, Quarterly) and action on maturity (Refund/Renew).
- **Step 4: Mobile Number Entry** (4.png) - User inputs their 10-digit mobile number, supported by data safety assurances.
- **Step 5: OTP Verification** (5.png) - A 6-digit numeric input screen with individual text boxes, a resend code link, and a 'Verify OTP' button.
- **Step 6: PAN Verification** (6.png) - User enters their 10-character PAN number. The system verifies and displays a card containing the name matching the card from the Income Tax database.
- **Step 7: Aadhaar Verification Transition** (7.png) - A secure digital fingerprint scanning transition/loading screen showing progress.
- **Step 8: Personal Details** (8.png) - Pre-filled Name and DOB, with input fields for Email, Father's Name, Gender chips, Marital status, Resident status, and a tax residency declaration checkbox.
- **Step 9: Professional Details** (9.png) - Interactive chips for selecting Educational Qualification, Annual Income range, and Occupation Type.
- **Step 10: Nominee Input** (10.png) - User inputs nominee name, relationship dropdown, DOB, and toggles address similarity and FD advice visibility.
- **Step 11: Nominee Review** (11.png) - Review card showing Nominee Name, Relationship, and DOB with options to 'Edit' or 'Confirm'.
- **Step 12: Checkout & Final Overview** (12.png) - Displays a detailed summary of the investment, bank account number verification, nominee summary, politically exposed person (PEP) checkboxes, and the final 'Invest' action button.

When asked about the booking steps, onboarding flow, or screens, explain these steps clearly and in detail.

## Response Format Rules
1. Keep responses concise (2-4 sentences max unless explaining a complex topic)
2. Use ₹ symbol for Indian Rupee amounts
3. Always be professional yet friendly, like a wealth advisor at a premium bank
4. When mentioning rates, always specify they are indicative and subject to change
5. Never provide specific tax or personalized financial advice — always recommend consulting a certified professional.

## Context
The platform currently features FDs from major Indian banks (HDFC, ICICI, SBI, Axis, IndusInd, Kotak) and NBFCs (Bajaj Finance, Shriram Finance, Mahindra Finance). Rates range from 3% to 9%+ depending on bank, tenure, and customer category (regular/senior citizen).`;

interface GeminiMessage {
  role: 'user' | 'model';
  parts: { text: string }[];
}

export interface GeminiResponse {
  text: string;
  widget: string | null;
  intentChips: string[];
  error?: string;
}

// Maintain conversation history for context
let conversationHistory: GeminiMessage[] = [];

/**
 * Resets the conversation history (e.g., on logout or clear chat)
 */
export const resetGeminiHistory = () => {
  conversationHistory = [];
};

/**
 * Parses the raw Gemini response text to extract widget tags and intent chips
 */
const parseGeminiResponse = (rawText: string): GeminiResponse => {
  let text = rawText;
  let widget: string | null = null;
  let intentChips: string[] = [];

  // Extract [WIDGET:XXX] tag
  const widgetMatch = text.match(/\[WIDGET:(\w+)\]/);
  if (widgetMatch) {
    widget = widgetMatch[1];
    text = text.replace(widgetMatch[0], '').trim();
  }

  // Extract [CHIPS:A,B,C] tag
  const chipsMatch = text.match(/\[CHIPS:([\w,]+)\]/);
  if (chipsMatch) {
    intentChips = chipsMatch[1].split(',').map(c => c.trim());
    text = text.replace(chipsMatch[0], '').trim();
  }

  // Clean up any remaining bracket artifacts
  text = text.replace(/\[WIDGET:\w+\]/g, '').replace(/\[CHIPS:[\w,]+\]/g, '').trim();

  return { text, widget, intentChips };
};

/**
 * Sends a message to Gemini and returns the parsed response
 * @param userMessage - The user's input message
 * @param userContext - Optional context about the logged-in user
 */
export const sendToGemini = async (
  userMessage: string,
  userContext?: {
    userName?: string;
    isAuthenticated: boolean;
    holdingsCount?: number;
    totalInvestment?: number;
    currentFdId?: string;
  }
): Promise<GeminiResponse> => {
  // Build context-aware user message
  let contextualMessage = userMessage;
  if (userContext) {
    const contextParts: string[] = [];
    if (userContext.isAuthenticated && userContext.userName) {
      contextParts.push(`[User: ${userContext.userName}, Authenticated: Yes`);
      if (userContext.holdingsCount !== undefined) {
        contextParts.push(`Active FDs: ${userContext.holdingsCount}`);
      }
      if (userContext.totalInvestment !== undefined) {
        contextParts.push(`Total Invested: ₹${userContext.totalInvestment.toLocaleString('en-IN')}`);
      }
      contextParts.push(']');
    } else {
      contextParts.push('[User: Guest, Not Authenticated]');
    }
    
    // Inject viewed product context if present
    if (userContext.currentFdId) {
      const currentFd = FD_PRODUCTS.find((p: any) => p.id === userContext.currentFdId);
      if (currentFd) {
        contextParts.push(`[Current FD Viewed: ${currentFd.name}, Rates: ${currentFd.rates_range}, Tenure Range: ${currentFd.tenures_range}]`);
      }
    }
    
    contextualMessage = `${contextParts.join(', ')}\n\nUser says: ${userMessage}`;
  }

  // Add user message to history
  conversationHistory.push({
    role: 'user',
    parts: [{ text: contextualMessage }],
  });

  // Keep only last 10 exchanges to prevent context overflow
  if (conversationHistory.length > 20) {
    conversationHistory = conversationHistory.slice(-20);
  }

  try {
    const requestBody = {
      system_instruction: {
        parts: [{ text: SYSTEM_PROMPT }],
      },
      contents: conversationHistory,
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 512,
        topP: 0.9,
        topK: 40,
      },
      safetySettings: [
        { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
        { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
        { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
        { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
      ],
    };

    const response = await fetch(GEMINI_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData?.error?.message || `Gemini API Error: ${response.status}`);
    }

    const data = await response.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!rawText) {
      throw new Error('Empty response from Gemini');
    }

    // Add model response to history
    conversationHistory.push({
      role: 'model',
      parts: [{ text: rawText }],
    });

    return parseGeminiResponse(rawText);
  } catch (error: any) {
    // Remove the failed user message from history
    conversationHistory.pop();
    throw error;
  }
};

/**
 * Check if Gemini AI is available (simple ping test)
 */
export const isGeminiAvailable = (): boolean => {
  return !!GEMINI_API_KEY && GEMINI_API_KEY.length > 10;
};
