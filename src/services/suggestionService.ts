import { FD_PRODUCTS } from './mockData';

/**
 * Dynamic Intent-to-Conversational Query Mapping Service
 * Converts developer-centric intent keys into natural, professional query strings,
 * dynamically interpolating the viewed bank or NBFC details without emojis.
 */
export const getEliteSuggestions = (
  chips: string[] | undefined,
  currentFdIdOrName?: string
): string[] => {
  // Try to find the matching product by ID or Name
  const prod = FD_PRODUCTS.find(
    (p) =>
      p.id === currentFdIdOrName ||
      p.name.toLowerCase() === String(currentFdIdOrName).toLowerCase() ||
      p.name.toLowerCase().includes(String(currentFdIdOrName).toLowerCase())
  );
  
  const cleanName = prod ? prod.name : (currentFdIdOrName || "");

  if (!chips || chips.length === 0) {
    // Default fallback professional prompts for starting the chat
    const defaultPrompts = [
      "Find highest fixed deposit rates",
      "Compare banks versus corporate fixed deposits",
      "Check deposit safety under DICGC insurance"
    ];
    if (prod) {
      defaultPrompts.unshift(`Check if ${prod.name} is safe for investment`);
    }
    return defaultPrompts.slice(0, 3);
  }

  const suggestions: string[] = [];

  chips.forEach((chip) => {
    switch (chip) {
      case 'FD_SEARCH':
      case 'FD_LIST':
      case 'search_results':
        if (prod) {
          suggestions.push(`Compare ${prod.name} with other fixed deposits`);
          suggestions.push(`Calculate returns for ${prod.name}`);
        } else {
          suggestions.push("Find highest fixed deposit rates");
          suggestions.push("Discover small finance bank interest rates");
        }
        suggestions.push("Browse AAA-rated corporate fixed deposits");
        break;

      case 'FD_COMPARE':
      case 'compare_results':
        if (prod) {
          suggestions.push(`Compare ${prod.name} versus Bajaj Finance`);
          suggestions.push(`Compare ${prod.name} versus HDFC Bank`);
        } else {
          suggestions.push("Compare bank versus corporate deposits");
          suggestions.push("Compare cumulative versus monthly payout yields");
        }
        break;

      case 'FD_CALCULATOR':
      case 'calculator_widget':
        if (prod) {
          suggestions.push(`Calculate compound returns for ${prod.name}`);
        } else {
          suggestions.push("Estimate compounding interest returns");
        }
        suggestions.push("How is TDS calculated on fixed deposit interest?");
        suggestions.push("Check senior citizen interest rate benefits");
        break;

      case 'PORTFOLIO_DETAILS':
      case 'PORTFOLIO':
      case 'portfolio_summary':
        suggestions.push("View my portfolio investment summary");
        suggestions.push("Track my upcoming maturity schedule");
        suggestions.push("How to submit Form 15G or 15H for tax savings");
        break;

      case 'MATURITY_TRACKER':
      case 'MATURITY_TIMELINE':
      case 'maturity_summary':
        suggestions.push("List upcoming fixed deposit maturity dates");
        suggestions.push("Review rules for fixed deposit auto-renewal");
        suggestions.push("Check premature withdrawal penalty guidelines");
        break;

      case 'HELP':
      case 'FAQ':
      case 'faq_list':
        suggestions.push("Check deposit safety under DICGC insurance");
        suggestions.push("List required KYC documents for fixed deposits");
        suggestions.push("Do senior citizens receive higher interest rates?");
        break;

      case 'REGISTER':
        suggestions.push("Create my investment profile");
        break;

      default:
        // Contextual fallback based on keywords in custom/unmapped chips
        const chipLower = chip.toLowerCase();
        if (chipLower.includes('compare')) {
          if (prod) {
            suggestions.push(`Compare ${prod.name} versus Shriram Finance`);
          } else {
            suggestions.push("Compare high-yielding deposits side-by-side");
          }
        } else if (chipLower.includes('rate') || chipLower.includes('interest')) {
          if (prod) {
            suggestions.push(`What is the highest interest rate for ${prod.name}?`);
          } else {
            suggestions.push("Show deposits with interest above 8.5%");
          }
        } else if (chipLower.includes('safety') || chipLower.includes('dicgc') || chipLower.includes('insurance')) {
          if (prod && prod.type === 'BANK') {
            suggestions.push(`Is ${prod.name} covered under DICGC insurance?`);
          } else if (prod && prod.type === 'NBFC') {
            suggestions.push(`What credit rating does ${prod.name} hold?`);
          } else {
            suggestions.push("Explain the 5 Lakh DICGC protection limit");
          }
        } else {
          if (prod) {
            suggestions.push(`Check lock-in period for ${prod.name}`);
          } else {
            suggestions.push("Get help with my deposit application status");
          }
        }
    }
  });

  // Deduplicate and return top 3 suggestions
  return Array.from(new Set(suggestions)).slice(0, 3);
};
