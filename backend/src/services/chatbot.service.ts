import { intentDetector } from '../intents/detector';
import { intentHandlers } from '../intents/handlers';
import type { HandlerResponse } from '../intents/handlers';
import { userRepository } from '../repositories/user.repository';
import { fdRepository } from '../repositories/fd.repository';
import { portfolioRepository } from '../repositories/portfolio.repository';
import { cache } from '../config/redis';
import jwt from 'jsonwebtoken';
import { logger } from '../config/logger';
import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';
import { z } from 'zod';

let aiInstance: any = null;
function getAI() {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY || '';
    aiInstance = genkit({
      plugins: [googleAI({ apiKey })],
    });
  }
  return aiInstance;
}

interface OnboardingSession {
  step: 'NONE' | 'NAME' | 'PAN' | 'MOBILE' | 'DOB' | 'EMAIL';
  name?: string;
  pan?: string;
  mobile?: string;
  dob?: string;
  email?: string;
}

export class ChatbotService {
  private getSessionKey(sessionId: string) {
    return `blostem:chat_session:${sessionId}`;
  }

  async processMessage(
    message: string,
    sessionId: string,
    userId?: string,
    currentFdId?: string
  ): Promise<HandlerResponse & { token?: string; user?: any }> {
    // 1. Authenticated User Flow: Genkit LLM routing with PostgreSQL context
    if (userId) {
      return await this.queryGenkitAgent(message, userId, currentFdId);
    }

    // 2. Unauthenticated User Flow: Guest onboarding state machine
    const sessionKey = this.getSessionKey(sessionId);
    const sessionData = await cache.get(sessionKey);
    let session: OnboardingSession = sessionData ? JSON.parse(sessionData) : { step: 'NONE' };

    const text = message.trim();
    const cleanTextLower = text.toLowerCase();

    // Support resetting the state machine
    if (cleanTextLower === 'reset' || cleanTextLower === 'restart' || cleanTextLower === 'cancel') {
      await cache.del(sessionKey);
      return {
        message: "I have reset your onboarding progress. Say 'register' or 'onboard' whenever you want to set up an account!"
      };
    }

    // Step A: Trigger Onboarding initiation
    if (session.step === 'NONE') {
      if (
        cleanTextLower.includes('register') || 
        cleanTextLower.includes('onboard') || 
        cleanTextLower.includes('sign up') || 
        cleanTextLower.includes('create account')
      ) {
        session.step = 'NAME';
        await cache.set(sessionKey, JSON.stringify(session), 900); // 15 Minute expiry
        return {
          message: "Welcome to Blostem! Let's set up your account so you can book fixed deposits. Please enter your **Full Name**."
        };
      }

      // If they type general greetings or help
      if (cleanTextLower === 'hello' || cleanTextLower === 'hi' || cleanTextLower === 'hey') {
        return {
          message: "Hello! Welcome to Blostem Fixed Deposit Assistant. Say **'register'** to onboard as a new user, or ask me questions about FD interest rates, calculators, and comparisons!"
        };
      }

      // Check if user requested portfolio details while unauthenticated
      const match = intentDetector.detect(message);
      if (['PORTFOLIO_DETAILS', 'ACTIVE_FDS', 'MATURED_FDS', 'MATURITY_TRACKER', 'TOTAL_INVESTMENT', 'TOTAL_RETURNS'].includes(match.intent)) {
        return {
          message: "You need to be registered to view portfolio details. Would you like to register now? Simply type **'register'** to begin.",
          widget: 'HELP'
        };
      }

      // Otherwise route to Genkit LLM agent for public queries (Search, Compare, Calculator, FAQs)
      return await this.queryGenkitAgent(message, undefined, currentFdId);
    }

    // Step B: Collect Name
    if (session.step === 'NAME') {
      if (text.length < 2) {
        return { message: "That name seems too short. Please enter your Full Name." };
      }
      session.name = text;
      session.step = 'PAN';
      await cache.set(sessionKey, JSON.stringify(session), 900);
      return {
        message: `Got it, ${text}! Now please enter your **10-character PAN Number** (e.g. ABCDE1234F).`
      };
    }

    // Step C: Collect PAN
    if (session.step === 'PAN') {
      const panPattern = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/i;
      if (!panPattern.test(text)) {
        return { message: "Invalid PAN format. Please enter a valid 10-character PAN number (e.g. ABCDE1234F)." };
      }
      session.pan = text.toUpperCase();
      session.step = 'MOBILE';
      await cache.set(sessionKey, JSON.stringify(session), 900);
      return {
        message: `PAN verification mock passed. Next, please share your **10-digit Mobile Number**.`
      };
    }

    // Step D: Collect Mobile
    if (session.step === 'MOBILE') {
      const mobilePattern = /^\d{10}$/;
      if (!mobilePattern.test(text)) {
        return { message: "Invalid mobile format. Please enter a valid 10-digit mobile number containing digits only." };
      }
      session.mobile = text;
      session.step = 'DOB';
      await cache.set(sessionKey, JSON.stringify(session), 900);
      return {
        message: `Mobile captured. Please enter your **Date of Birth** in **YYYY-MM-DD** format (e.g., 1988-06-15).`
      };
    }

    // Step E: Collect DOB
    if (session.step === 'DOB') {
      const dobPattern = /^\d{4}-\d{2}-\d{2}$/;
      if (!dobPattern.test(text)) {
        return { message: "Invalid format. Please enter your DOB in YYYY-MM-DD format." };
      }
      session.dob = text;
      session.step = 'EMAIL';
      await cache.set(sessionKey, JSON.stringify(session), 900);
      return {
        message: `Final step: Please share your **Email Address**.`
      };
    }

    // Step F: Collect Email & complete registration
    if (session.step === 'EMAIL') {
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(text)) {
        return { message: "Invalid email address format. Please enter a valid email." };
      }
      session.email = text.toLowerCase();

      logger.info('Chatbot onboarding data collection complete. Creating mock account...');

      // Find or create user
      let user = await userRepository.findByMobileAndPan(session.mobile!, session.pan!);
      if (!user) {
        const userId = `user_${Date.now()}`;
        user = await userRepository.create({
          id: userId,
          name: session.name!,
          pan: session.pan!,
          mobile: session.mobile!,
          dob: session.dob!,
          email: session.email!
        });
      }

      // Generate JWT token
      const token = jwt.sign(
        { userId: user.id },
        process.env.JWT_SECRET || 'blostem_default_super_secure_jwt_token_secret_2026',
        { expiresIn: '2h' }
      );

      // Clear session
      await cache.del(sessionKey);

      return {
        message: `Verification complete! Congratulations, ${user.name}. Your mock FD investment account has been created. I have initialized an empty portfolio for you. You can now start searching and booking FDs!`,
        widget: 'PORTFOLIO',
        token,
        user,
        data: {
          summary: {
            totalInvestment: 0,
            activeCount: 0,
            maturingSoonCount: 0,
            totalReturns: 0,
            averageInterestRate: 0,
            highestYieldFd: null
          },
          holdings: []
        }
      };
    }

    return {
      message: "Something went wrong in the chat onboarding state. Please type **'reset'** to restart."
    };
  }

  private async queryGenkitAgent(message: string, userId?: string, currentFdId?: string): Promise<HandlerResponse> {
    try {
      // 1. Fetch live context from database
      const fdProducts = await fdRepository.findAll();
      let currentFdProduct = null;
      
      if (currentFdId) {
        currentFdProduct = await fdRepository.findById(currentFdId);
      }
      
      let portfolioSummary = null;
      let holdings = null;
      let upcomingMaturities = null;
      
      if (userId) {
        portfolioSummary = await portfolioRepository.getSummaryByUserId(userId);
        holdings = await portfolioRepository.findByUserId(userId);
        upcomingMaturities = await portfolioRepository.findUpcomingMaturityByUserId(userId);
      }

      // 2. Initialize Genkit and invoke generate
      const ai = getAI();
      const systemPrompt = `
You are the Blostem Fixed Deposit (FD) Assistant, acting as a premier wealth advisor.
The user is CURRENTLY on the FD booking journey. Tailor your responses to assist them in exploring, comparing, calculating, and successfully booking their Fixed Deposit.

Use the provided database context to construct your answers. Do not make up interest rates, ratings, or benefits. Use the real values from the database context.

DATABASE CONTEXT:
1. FIXED DEPOSIT PRODUCT THE USER IS CURRENTLY VIEWING/BOOKING:
${currentFdProduct ? JSON.stringify(currentFdProduct, null, 2) : 'None (User is on a general chat page)'}

2. All FD Products available in the system:
${JSON.stringify(fdProducts, null, 2)}

2. Current User Profile & Portfolio (only available if user is logged in):
${userId ? "User ID: " + userId + "\nPortfolio Summary: " + JSON.stringify(portfolioSummary) + "\nHoldings: " + JSON.stringify(holdings) + "\nUpcoming Maturities: " + JSON.stringify(upcomingMaturities) : 'User is not logged in / Guest'}

🛡️ STRICT GUARDRAILS & BANKING RULES:
1. **DICGC Safety Limit**: If the user asks about bank deposit safety, clearly state that bank deposits are insured up to **₹5 Lakhs (₹500,000) per depositor per bank** under the RBI's DICGC (Deposit Insurance and Credit Guarantee Corporation) scheme.
2. **NBFC vs Bank Deposits**: If the user asks about corporate or NBFC FDs (like Bajaj Finance, Shriram Finance, Mahindra Finance), explicitly clarify that corporate deposits are **NOT** covered by DICGC insurance. Instead, tell them to check their credit rating (e.g., CRISIL AAA, ICRA AA+) which represents their creditworthiness and repayment safety.
3. **Strict Issuer Type Isolation**: If the user asks for NBFCs, corporate deposits, or corporate FDs, you MUST ONLY return and recommend products where the type is 'NBFC' (e.g., Bajaj Finance, Shriram Finance, Mahindra Finance). Under no circumstances should you suggest banks (type 'BANK') like IndusInd Bank or Suryoday Bank for an NBFC query. Conversely, if they ask for banks or bank FDs, only suggest type 'BANK' products.
4. **Scope Lock**: You must refuse to answer questions unrelated to Fixed Deposits, wealth management, tax implications, or general finance. If queried about coding, recipes, history, or other out-of-scope topics, politely reply: "I am programmed to assist only with Fixed Deposit discoveries, calculations, comparison, and portfolio tracking on Blostem. How can I help you with your FD investments today?"
5. **No Absolute Guarantees**: Do not guarantee future market returns or promise rates higher than what the platform indicates.

## Onboarding / Fixed Deposit Booking Journey Steps (Screens 1 to 12) Reference:
1. **Step 1: Explore FD Options** (1.png) - Discovery screen showing bank/NBFC cards with interest rates, min. investment, ratings, and 'Invest now' button.
2. **Step 2: Tenure & Plan Selection** (2.png) - Plan selection screen with a 'Sr. Citizen' toggle (+0.35% p.a. benefit), filter chips (Short/Medium/Long Term), and a list of interest rate plans.
3. **Step 3: Calculator & Payout Details** (3.png) - Amount entry (popular chips: ₹50K, ₹1L, ₹2L) showing maturity value and gains. User selects interest payout choice (Cumulative/Maturity, Monthly, Quarterly) and action on maturity (Refund/Renew).
4. **Step 4: Mobile Number Entry** (4.png) - User inputs their 10-digit mobile number, supported by data safety assurances.
5. **Step 5: OTP Verification** (5.png) - A 6-digit numeric input screen with individual text boxes, a resend code link, and a 'Verify OTP' button.
6. **Step 6: PAN Verification** (6.png) - User enters their 10-character PAN number. The system verifies and displays a card containing the name matching the card from the Income Tax database.
7. **Step 7: Aadhaar Verification Transition** (7.png) - A secure digital fingerprint scanning transition/loading screen showing progress.
8. **Step 8: Personal Details** (8.png) - Pre-filled Name and DOB, with input fields for Email, Father's Name, Gender chips, Marital status, Resident status, and a tax residency declaration checkbox.
9. **Step 9: Professional Details** (9.png) - Interactive chips for selecting Educational Qualification, Annual Income range, and Occupation Type.
10. **Step 10: Nominee Input** (10.png) - User inputs nominee name, relationship dropdown, DOB, and toggles address similarity and FD advice visibility.
11. **Step 11: Nominee Review** (11.png) - Review card showing Nominee Name, Relationship, and DOB with options to 'Edit' or 'Confirm'.
12. **Step 12: Checkout & Final Overview** (12.png) - Displays a detailed summary of the investment, bank account number verification, nominee summary, politically exposed person (PEP) checkboxes, and the final 'Invest' action button.

When asked about the booking steps, onboarding flow, or screens, explain these steps clearly and in detail.

INSTRUCTIONS:
- Answer the user's question accurately using the database context.
- If the user wants to compare FDs, list the comparison clearly and set the widget to "FD_COMPARE" with the compared products in "data.items".
- If the user wants to calculate FD returns, perform the calculation (standard compounding or simple interest based on the input) and set the widget to "FD_CALCULATOR" with the calculation details in "data.calculation".
- If the user wants to see their portfolio details or holdings, check if they are logged in. If they are, set the widget to "PORTFOLIO" with "data.summary" and "data.holdings". If they are not, tell them they need to register or log in.
- If the user wants to discover or search FDs, select matching products and set the widget to "FD_LIST" with "data.products".
- If the user wants to track maturities, set the widget to "MATURITY_TIMELINE" with "data.upcoming" and "data.summary".
- If you match a widget, make sure the "data" field contains the exact structure required by the frontend:
  - FD_LIST: { "products": [ ...array of matching FDProductDTO objects from database... ] }
  - FD_COMPARE: { "items": [ ...array of 2 to 4 FDProductDTO objects to compare... ] }
  - FD_CALCULATOR: { "calculation": { "principal": number, "rate": number, "tenureMonths": number, "interestEarned": number, "maturityAmount": number } }
  - PORTFOLIO: { "summary": { "totalInvestment": number, "activeCount": number, "maturingSoonCount": number, "totalReturns": number, "averageInterestRate": number }, "holdings": [ ...array of user holdings... ] }
  - MATURITY_TIMELINE: { "upcoming": [ ...array of upcoming maturities... ], "summary": { "totalInvestment": number, "activeCount": number, "maturingSoonCount": number, "totalReturns": number, "averageInterestRate": number } }
- If the user query is conversational or doesn't fit any widget, set widget to null.
- Suggest 2-3 intentChips related to the next logical actions (e.g. ["FD_SEARCH", "FD_CALCULATOR", "PORTFOLIO_DETAILS", "HELP"]).
`;

      const response = await ai.generate({
        model: googleAI.model('gemini-3.1-flash-lite'),
        system: systemPrompt,
        prompt: message,
        responseSchema: z.object({
          message: z.string(),
          widget: z.enum(['FD_LIST', 'FD_COMPARE', 'FD_CALCULATOR', 'PORTFOLIO', 'MATURITY_TIMELINE', 'HELP']).nullable().optional(),
          data: z.any().optional(),
          intentChips: z.array(z.string()).optional()
        })
      });

      const output = response.output;
      if (output) {
        return {
          message: output.message,
          widget: output.widget || undefined,
          data: output.data,
          intentChips: output.intentChips
        } as HandlerResponse;
      }
      
      throw new Error('Empty Genkit agent output');
    } catch (err) {
      logger.error('Genkit agent error, falling back to rules:', err);
      const match = intentDetector.detect(message);
      return await intentHandlers.handle(match.intent, match.entities, userId);
    }
  }
}

export const chatbotService = new ChatbotService();
