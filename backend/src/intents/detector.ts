import { logger } from '../config/logger';

export interface ExtractedEntities {
  banks?: string[];
  amount?: number;
  rate?: number;
  tenureMonths?: number;
  frequency?: 'SIMPLE' | 'CUMULATIVE' | 'MONTHLY' | 'QUARTERLY';
  category?: string;
  fdId?: string;
}

export interface IntentMatch {
  intent: string;
  confidence: number;
  entities: ExtractedEntities;
}

// Maps common colloquial name queries to standard DB bank identifiers
const bankEntitiesMap: Record<string, string> = {
  'unity': 'unity_sfb',
  'suryoday': 'suryoday_sfb',
  'utkarsh': 'utkarsh_sfb',
  'indusind': 'indusind_bank',
  'bajaj': 'bajaj_finance',
  'shriram': 'shriram_finance',
  'hdfc': 'hdfc_bank', // fallback mapping
  'sbi': 'sbi_bank' // fallback mapping
};

// Intent keyword groupings
const intentKeywords: Record<string, string[]> = {
  FD_SEARCH: ['search', 'find', 'list', 'show', 'discover', 'explore', 'banks', 'nbfc', 'options', 'schemes'],
  FD_COMPARE: ['compare', 'vs', 'versus', 'difference', 'better', 'comparison', 'match', 'side by side'],
  FD_CALCULATOR: ['calculate', 'calculator', 'compounding', 'interest', 'maturity', 'return', 'yield', 'earn', 'compounded'],
  FD_DETAILS: ['details', 'info', 'information', 'about', 'benefits', 'terms', 'rules', 'withdrawal', 'penalty', 'taxability'],
  PORTFOLIO_DETAILS: ['portfolio', 'holdings', 'investments', 'my deposits', 'my fds', 'accounts', 'balance'],
  ACTIVE_FDS: ['active', 'running', 'live', 'ongoing'],
  MATURED_FDS: ['matured', 'completed', 'finished', 'closed'],
  MATURITY_TRACKER: ['track', 'tracking', 'maturity', 'timeline', 'maturing', 'when', 'date', 'milestones'],
  UPCOMING_MATURITY: ['upcoming', 'soon', 'maturing soon', 'next month', '30 days'],
  TOTAL_INVESTMENT: ['total invested', 'invested', 'principal', 'investment amount', 'sum'],
  TOTAL_RETURNS: ['total returns', 'returns', 'profit', 'interest earned', 'payouts'],
  FD_INTEREST_RATE: ['interest rate', 'rates', 'roi', 'percent', 'percentage', 'yields'],
  FAQ: ['faq', 'frequently asked', 'why is my', 'how to book', 'what happens if', 'kyc step', 'verification fail'],
  HELP: ['help', 'menu', 'commands', 'what can you do', 'options', 'capabilities']
};

export class IntentDetector {
  detect(message: string): IntentMatch {
    const text = message.toLowerCase().trim();
    logger.debug(`Processing message for intent: "${text}"`);

    // 1. Extract Entities
    const entities = this.extractEntities(text);

    // 2. Score Intents based on Keywords & Regexes
    const scores: Record<string, number> = {};

    // Initialize scores
    Object.keys(intentKeywords).forEach(intent => {
      scores[intent] = 0;
    });

    // A. Regex Direct Matches (Confidences scaled directly to 1.0)
    if (/compare\s+([a-z0-9\s]+)\s+and\s+([a-z0-9\s]+)/i.test(text) || /vs/i.test(text)) {
      scores.FD_COMPARE = 1.0;
    }
    
    if (/(calculate|returns|interest|compounding|maturity amount)/i.test(text) && /\d+/.test(text)) {
      scores.FD_CALCULATOR = 0.9;
    }

    if (/(maturing|maturity|timeline|track|upcoming)/i.test(text)) {
      scores.MATURITY_TRACKER = 0.85;
    }

    if (/(total|how much|sum).*(invested|investment|principal)/i.test(text)) {
      scores.TOTAL_INVESTMENT = 0.9;
    }

    if (/(interest|returns|profit|earned)/i.test(text) && /(total|portfolio)/i.test(text)) {
      scores.TOTAL_RETURNS = 0.8;
    }

    // B. Keyword Matching Scorer
    const words = text.split(/\s+/);
    Object.entries(intentKeywords).forEach(([intent, keywords]) => {
      let matches = 0;
      keywords.forEach(kw => {
        if (text.includes(kw)) {
          matches += 1.5; // Phrase/substring matches weight
        }
      });
      // Normalize score based on text length and matches count
      const score = matches / Math.sqrt(keywords.length + words.length);
      scores[intent] = Math.max(scores[intent] || 0, score);
    });

    // C. Specific Intent Anchors Boosts
    if (text.includes('portfolio') || text.includes('holdings')) {
      scores.PORTFOLIO_DETAILS = Math.max(scores.PORTFOLIO_DETAILS || 0, 0.9);
    }

    // 3. Find highest score
    let matchedIntent = 'FALLBACK';
    let maxScore = 0;

    Object.entries(scores).forEach(([intent, score]) => {
      if (score > maxScore) {
        maxScore = score;
        matchedIntent = intent;
      }
    });

    // If confidence is too low, trigger Fallback
    const threshold = 0.35;
    if (maxScore < threshold) {
      matchedIntent = 'FALLBACK';
      maxScore = 0.0;
    }

    logger.info(`Intent detected: ${matchedIntent} with confidence: ${maxScore.toFixed(2)}`);

    return {
      intent: matchedIntent,
      confidence: maxScore,
      entities
    };
  }

  private extractEntities(text: string): ExtractedEntities {
    const entities: ExtractedEntities = {};

    // 1. Extract Bank Entities
    const matchedBanks: string[] = [];
    Object.entries(bankEntitiesMap).forEach(([nickname, bankId]) => {
      if (text.includes(nickname)) {
        matchedBanks.push(bankId);
      }
    });
    if (matchedBanks.length > 0) {
      entities.banks = matchedBanks;
      entities.fdId = matchedBanks[0]; // Set primary
    }

    // 2. Extract Numbers (Amount, Rates, Tenure)
    const numberMatches = text.match(/\b\d+(\.\d+)?\b/g);
    if (numberMatches) {
      const numbers = numberMatches.map(Number);
      
      // Attempt context matching
      // A. Amount (typically larger numbers like >= 1000)
      const amountMatch = numbers.find(n => n >= 1000);
      if (amountMatch) {
        entities.amount = amountMatch;
      }

      // B. Interest Rate (typically small decimal rates like 4.0 to 12.0)
      const rateMatch = numbers.find(n => n > 2 && n < 15 && text.includes(`${n}%`) || (text.includes('rate') && n > 2 && n < 15));
      if (rateMatch) {
        entities.rate = rateMatch;
      }

      // C. Tenure (typically duration matches close to "months", "days", "years")
      const tenureVal = extractTenureValue(text);
      if (tenureVal !== null) {
        entities.tenureMonths = tenureVal;
      }
    }

    // 3. Extract Compounding Frequency
    if (text.includes('simple')) {
      entities.frequency = 'SIMPLE';
    } else if (text.includes('compound') || text.includes('cumulative')) {
      entities.frequency = 'CUMULATIVE';
    } else if (text.includes('monthly')) {
      entities.frequency = 'MONTHLY';
    } else if (text.includes('quarterly')) {
      entities.frequency = 'QUARTERLY';
    }

    // 4. Extract Category (e.g. Onboarding)
    if (/(step|journey|onboard|process|screen|booking|flow)/i.test(text)) {
      entities.category = 'onboarding';
    }

    return entities;
  }
}

// Helper function to extract tenure values preceding duration keywords
function extractTenureValue(text: string): number | null {
  const parts = text.split(/\s+/);
  const durationKeywords = ['month', 'months', 'year', 'years', 'yr', 'yrs', 'day', 'days'];
  
  for (let i = 0; i < parts.length; i++) {
    if (durationKeywords.includes(parts[i])) {
      if (i > 0) {
        const num = parseFloat(parts[i - 1]);
        if (!isNaN(num)) {
          let val = num;
          if (parts[i].startsWith('year') || parts[i].startsWith('yr')) {
            val = val * 12; // convert years to months
          }
          return Math.round(val);
        }
      }
    }
  }
  return null;
}

export const intentDetector = new IntentDetector();
