// High-Fidelity Mock Database for FD Discovery & Portfolio Platform
// Derived from platform database schema dumps.

export interface Rating {
  text: string;
  color: string;
  textColor: string;
}

export interface FAQItem {
  title: string;
  description: string;
}

export interface TenureMapping {
  label: string;
  frequency: string; // MONTHLY, QUARTERLY, CUMULATIVE
  isSeniorCitizen: boolean;
  default?: boolean;
  p2p?: string;
  isFemale?: boolean;
  tenure_mapping: Array<{
    year: string;
    rates: string;
    tenure: number; // days or months
    default?: boolean;
    max?: boolean;
    taxSaver?: boolean;
    maxAmount?: number;
    minAmount?: number;
    display?: string;
    annualizedYield?: string;
  }>;
}

export interface FDProduct {
  id: string;
  name: string;
  minAmount: number;
  maxAmount: number;
  type: 'BANK' | 'NBFC';
  rates_range: string;
  tenures_range: string;
  ratings: Rating[];
  about: string;
  keyPoints: string[];
  faqs: FAQItem[];
  tenure_mappings: TenureMapping[];
  logo: string;
  senior_citizen_benefit: string;
  premature_withdrawal: string;
  taxability: string;
}

export interface UserHolding {
  id: string;
  fdNumber: string;
  bankId: string;
  bankName: string;
  amount: number;
  roi: number;
  startDate: string;
  maturityDate: string;
  status: 'ACTIVE' | 'MATURED' | 'MATURING_SOON';
  payoutType: 'MONTHLY' | 'QUARTERLY' | 'CUMULATIVE';
  tenureMonths: number;
  interestEarned: number;
  maturityAmount: number;
}

export interface MockUser {
  id: string;
  name: string;
  pan: string;
  mobile: string;
  dob: string;
  email: string;
  accountNo: string;
  ifsc: string;
}

export const MOCK_USERS: MockUser[] = [
  {
    id: "user_sandeep",
    name: "SANDEEP GARG",
    pan: "ABGPG1234H",
    mobile: "9876543210",
    dob: "1985-05-12",
    email: "sandeep.garg@gmail.com",
    accountNo: "50100482937402",
    ifsc: "HDFC0000123"
  },
  {
    id: "user_shubham",
    name: "SHUBHAM JAIN",
    pan: "ABCPJ5678K",
    mobile: "9953068125",
    dob: "1990-11-20",
    email: "shubham.jain@gmail.com",
    accountNo: "90901002938472",
    ifsc: "ICIC0000234"
  }
];

export const MOCK_PORTFOLIO: Record<string, UserHolding[]> = {
  "user_sandeep": [
    {
      id: "fd_sandeep_1",
      fdNumber: "FD-IND-8829102",
      bankId: "indusind_bank",
      bankName: "IndusInd Bank",
      amount: 150000,
      roi: 7.40,
      startDate: "2025-06-01",
      maturityDate: "2026-06-01",
      status: "MATURED",
      payoutType: "CUMULATIVE",
      tenureMonths: 12,
      interestEarned: 11400,
      maturityAmount: 161400
    },
    {
      id: "fd_sandeep_2",
      fdNumber: "FD-UNI-9938201",
      bankId: "unity_sfb",
      bankName: "Unity Small Finance Bank",
      amount: 500000,
      roi: 8.60,
      startDate: "2026-01-15",
      maturityDate: "2026-07-15", // Maturing soon (July 2026 is next month!)
      status: "MATURING_SOON",
      payoutType: "QUARTERLY",
      tenureMonths: 6,
      interestEarned: 21740,
      maturityAmount: 521740
    },
    {
      id: "fd_sandeep_3",
      fdNumber: "FD-BAJ-0029103",
      bankId: "bajaj_finance",
      bankName: "Bajaj Finance Ltd",
      amount: 200000,
      roi: 8.05,
      startDate: "2026-05-10",
      maturityDate: "2029-05-10",
      status: "ACTIVE",
      payoutType: "MONTHLY",
      tenureMonths: 36,
      interestEarned: 1341,
      maturityAmount: 252100
    }
  ],
  "user_shubham": [
    {
      id: "fd_shubham_1",
      fdNumber: "FD-UTK-4429102",
      bankId: "utkarsh_sfb",
      bankName: "Utkarsh Small Finance Bank",
      amount: 100000,
      roi: 8.25,
      startDate: "2025-10-10",
      maturityDate: "2026-10-10",
      status: "ACTIVE",
      payoutType: "CUMULATIVE",
      tenureMonths: 12,
      interestEarned: 5620,
      maturityAmount: 108500
    },
    {
      id: "fd_shubham_2",
      fdNumber: "FD-SHR-3310928",
      bankId: "shriram_finance",
      bankName: "Shriram Finance",
      amount: 300000,
      roi: 8.40,
      startDate: "2026-03-01",
      maturityDate: "2027-03-01",
      status: "ACTIVE",
      payoutType: "CUMULATIVE",
      tenureMonths: 12,
      interestEarned: 6480,
      maturityAmount: 325980
    }
  ]
};

export const FD_PRODUCTS: FDProduct[] = [
  {
    "id": "indusind_bank",
    "name": "IndusInd Bank",
    "minAmount": 1000,
    "maxAmount": 20000000,
    "type": "BANK",
    "rates_range": "3.50% - 8.49%",
    "tenures_range": "6 - 60 Months",
    "ratings": [
      {
        "text": "ICRA: A1+ (Stable)",
        "color": "#333074",
        "textColor": "#FFFFFF"
      },
      {
        "text": "CRISIL: A1+ (Stable)",
        "color": "#333074",
        "textColor": "#FFFFFF"
      }
    ],
    "about": "Incorporated in 2008, Suryoday Small Finance Bank Ltd is a leading Small Finance Bank(SFB) in India. The company started offering SFB services in 2017. They serve customers in the unbanked and underbanked segments. Before SBF, the company operated as an NBFC.",
    "keyPoints": [
      "Highest Interest Rates",
      "DICGC Insured (for Banks)",
      "No Hidden Charges"
    ],
    "faqs": [
      {
        "title": "Who are eligible to open Indusind online fixed deposit account?",
        "description": "\\n<p>All resident individuals over and above 18 years of age with valid PAN and Aadhar are allowed to open Indusind Fixed Deposit online.</p>\\n        "
      },
      {
        "title": "Can a senior citizen book the fixed deposit with Indusind Bank?",
        "description": "\\n<p>Yes, all senior citizen resident individuals with valid PAN and Aadhar are allowed to open Indusind fixed deposit online.</p>\\n      "
      },
      {
        "title": "Do I need to have a savings account with Indusind bank to open an online fixed deposit?",
        "description": "\\n<p>Not mandatory. You can fund from any other bank account as well.</p>\\n"
      },
      {
        "title": "Is PAN mandatory?",
        "description": "\\n<p>PAN is mandatory</p>\\n      "
      },
      {
        "title": "What is the minimum & maximum tenure and amount for which the FD can be booked?",
        "description": "\\n        <p>Yes, you can book an FD through NetBanking for amounts up to ₹10 Lakh, depending on your NetBanking limit.</p>\\n      "
      },
      {
        "title": "When can I complete the Video KYC process?",
        "description": "\\n        <p>The Video KYC process can be completed within 2 minutes after making the FD payment, between 8 am and 11 pm on all days except Sundays and second & fourth Saturdays. Ensure completion within the next 3 working days.</p>\\n      "
      },
      {
        "title": "What documents are required for completing VKYC?",
        "description": "\\n        <p>For completing Video KYC, ensure you have your physical PAN card, a blank sheet of paper, and a pen for your signature.</p>\\n      "
      },
      {
        "title": "Is investing in Suryoday SF Bank considered safe?",
        "description": "\\n        <p>Minimum tenure is 7 days and maximum is 10 years. Minimum amount for Fixed Deposit is Rs. 1,000 <b>(to be changed from partner to partner)</b>.</p>\\n      "
      },
      {
        "title": "Can online fixed deposit account be opened in the name of a Minor?",
        "description": "\\n        <p>No</p>\\n      "
      },
      {
        "title": "How do I receive confirmation of my FD booking?",
        "description": "\\n        <p>You'll receive an FD receipt directly from the bank to your registered email. Additionally, you can find the receipt under the 'My Investment' section.</p>\\n      "
      },
      {
        "title": "What are the ways of funding to open an online fixed deposit account?",
        "description": "\\n        <p>Online fixed deposit can be funded via UPI or Net Banking. You can fund through any bank account (Indusind saving account or any other bank savings account).</p>\\n      "
      },
      {
        "title": "Is Video KYC mandatory for booking an FD with Indusind Bank?",
        "description": "\\n        <p>Video KYC is only mandatory if the customer wishes to book an FD for amount>90K and tenure >12 months.</p>\\n      "
      },
      {
        "title": "Is investing in Indusind Bank considered safe?",
        "description": "\\n        <p>Yes, deposits are insured by the Deposit Insurance and Credit Guarantee Corporation (DICGC), covering deposits up to ₹5 lakhs, including fixed deposits.</p>\\n      "
      },
      {
        "title": "Can I withdraw my investment at any time?",
        "description": "\\n        <p>Yes, customer can withdraw the investment amount anytime.</p>\\n      "
      }
    ],
    "tenure_mappings": [
      {
        "label": "Monthly",
        "default": true,
        "frequency": "MONTHLY",
        "tenure_mapping": [
          {
            "year": "7 Days",
            "rates": "3.25%",
            "tenure": 7,
            "default": false,
            "display": "7D",
            "annualizedYield": "3.25%"
          },
          {
            "year": "31 Days",
            "rates": "3.50%",
            "tenure": 31,
            "default": false,
            "display": "31D",
            "annualizedYield": "3.50%"
          },
          {
            "max": true,
            "year": "60 Days",
            "rates": "4.50%",
            "tenure": 60,
            "default": false,
            "display": "60D",
            "annualizedYield": "4.50%"
          },
          {
            "year": "180 Days",
            "rates": "5.00%",
            "tenure": 180,
            "default": true,
            "display": "180D",
            "annualizedYield": "5.00%"
          },
          {
            "year": "1 Year",
            "rates": "6.75%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "6.75%"
          },
          {
            "year": "1 Year 5 Months",
            "rates": "7.00%",
            "tenure": 515,
            "default": false,
            "display": "1Y 5M",
            "annualizedYield": "7.00%"
          },
          {
            "year": "2 Years",
            "rates": "7.00%",
            "tenure": 730,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.00%"
          },
          {
            "year": "2 Year 6 Months",
            "rates": "6.75%",
            "tenure": 913,
            "default": false,
            "display": "2Y 6M",
            "annualizedYield": "6.75%"
          },
          {
            "year": "3 Years",
            "rates": "6.75%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "6.75%"
          },
          {
            "year": "5 Years",
            "rates": "6.65%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "6.65%"
          }
        ],
        "isSeniorCitizen": false
      },
      {
        "label": "Monthly",
        "default": true,
        "frequency": "MONTHLY",
        "tenure_mapping": [
          {
            "year": "7 Days",
            "rates": "3.75%",
            "tenure": 7,
            "default": false,
            "display": "7D",
            "annualizedYield": "3.75%"
          },
          {
            "year": "31 Days",
            "rates": "4.00%",
            "tenure": 31,
            "default": false,
            "display": "31D",
            "annualizedYield": "4.00%"
          },
          {
            "max": true,
            "year": "60 Days",
            "rates": "5.00%",
            "tenure": 60,
            "default": false,
            "display": "60D",
            "annualizedYield": "5.00%"
          },
          {
            "year": "180 Days",
            "rates": "5.50%",
            "tenure": 180,
            "default": true,
            "display": "180D",
            "annualizedYield": "5.50%"
          },
          {
            "year": "1 Year",
            "rates": "7.25%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "7.25%"
          },
          {
            "year": "1 Year 5 Months",
            "rates": "7.50%",
            "tenure": 515,
            "default": false,
            "display": "1Y 5M",
            "annualizedYield": "7.50%"
          },
          {
            "year": "2 Years",
            "rates": "7.50%",
            "tenure": 730,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.50%"
          },
          {
            "year": "2 Year 6 Months",
            "rates": "7.25%",
            "tenure": 913,
            "default": false,
            "display": "2Y 6M",
            "annualizedYield": "7.25%"
          },
          {
            "year": "3 Years",
            "rates": "7.25%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.25%"
          },
          {
            "year": "5 Years",
            "rates": "7.15%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "7.15%"
          }
        ],
        "isSeniorCitizen": true
      },
      {
        "label": "Quarterly",
        "default": true,
        "frequency": "QUARTERLY",
        "tenure_mapping": [
          {
            "year": "7 Days",
            "rates": "3.25%",
            "tenure": 7,
            "default": false,
            "display": "7D",
            "annualizedYield": "3.25%"
          },
          {
            "year": "31 Days",
            "rates": "3.50%",
            "tenure": 31,
            "default": false,
            "display": "31D",
            "annualizedYield": "3.50%"
          },
          {
            "max": true,
            "year": "60 Days",
            "rates": "4.50%",
            "tenure": 60,
            "default": false,
            "display": "60D",
            "annualizedYield": "4.50%"
          },
          {
            "year": "180 Days",
            "rates": "5.00%",
            "tenure": 180,
            "default": true,
            "display": "180D",
            "annualizedYield": "5.00%"
          },
          {
            "year": "1 Year",
            "rates": "6.75%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "6.75%"
          },
          {
            "year": "1 Year 5 Months",
            "rates": "7.00%",
            "tenure": 515,
            "default": false,
            "display": "1Y 5M",
            "annualizedYield": "7.00%"
          },
          {
            "year": "2 Years",
            "rates": "7.00%",
            "tenure": 730,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.00%"
          },
          {
            "year": "2 Year 6 Months",
            "rates": "6.75%",
            "tenure": 913,
            "default": false,
            "display": "2Y 6M",
            "annualizedYield": "6.75%"
          },
          {
            "year": "3 Years",
            "rates": "6.75%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "6.75%"
          },
          {
            "year": "5 Years",
            "rates": "6.65%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "6.65%"
          }
        ],
        "isSeniorCitizen": false
      },
      {
        "label": "Quarterly",
        "default": true,
        "frequency": "QUARTERLY",
        "tenure_mapping": [
          {
            "year": "7 Days",
            "rates": "3.75%",
            "tenure": 7,
            "default": false,
            "display": "7D",
            "annualizedYield": "3.75%"
          },
          {
            "year": "31 Days",
            "rates": "4.00%",
            "tenure": 31,
            "default": false,
            "display": "31D",
            "annualizedYield": "4.00%"
          },
          {
            "max": true,
            "year": "60 Days",
            "rates": "5.00%",
            "tenure": 60,
            "default": false,
            "display": "60D",
            "annualizedYield": "5.00%"
          },
          {
            "year": "180 Days",
            "rates": "5.50%",
            "tenure": 180,
            "default": true,
            "display": "180D",
            "annualizedYield": "5.50%"
          },
          {
            "year": "1 Year",
            "rates": "7.25%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "7.25%"
          },
          {
            "year": "1 Year 5 Months",
            "rates": "7.50%",
            "tenure": 515,
            "default": false,
            "display": "1Y 5M",
            "annualizedYield": "7.50%"
          },
          {
            "year": "2 Years",
            "rates": "7.50%",
            "tenure": 730,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.50%"
          },
          {
            "year": "2 Year 6 Months",
            "rates": "7.25%",
            "tenure": 913,
            "default": false,
            "display": "2Y 6M",
            "annualizedYield": "7.25%"
          },
          {
            "year": "3 Years",
            "rates": "7.25%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.25%"
          },
          {
            "year": "5 Years",
            "rates": "7.15%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "7.15%"
          }
        ],
        "isSeniorCitizen": true
      },
      {
        "label": "Maturity",
        "default": true,
        "frequency": "CUMULATIVE",
        "tenure_mapping": [
          {
            "year": "7 Days",
            "rates": "3.25%",
            "tenure": 7,
            "default": false,
            "display": "7D",
            "annualizedYield": "3.25%"
          },
          {
            "year": "31 Days",
            "rates": "3.50%",
            "tenure": 31,
            "default": false,
            "display": "31D",
            "annualizedYield": "3.50%"
          },
          {
            "max": true,
            "year": "60 Days",
            "rates": "4.50%",
            "tenure": 60,
            "default": false,
            "display": "60D",
            "annualizedYield": "4.50%"
          },
          {
            "year": "180 Days",
            "rates": "5.00%",
            "tenure": 180,
            "default": true,
            "display": "180D",
            "annualizedYield": "5.03%"
          },
          {
            "year": "1 Year",
            "rates": "6.75%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "6.92%"
          },
          {
            "year": "1 Year 5 Months",
            "rates": "7.00%",
            "tenure": 515,
            "default": false,
            "display": "1Y 5M",
            "annualizedYield": "7.29%"
          },
          {
            "year": "2 Years",
            "rates": "7.00%",
            "tenure": 730,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.44%"
          },
          {
            "year": "2 Year 6 Months",
            "rates": "6.75%",
            "tenure": 913,
            "default": false,
            "display": "2Y 6M",
            "annualizedYield": "7.29%"
          },
          {
            "year": "3 Years",
            "rates": "6.75%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.41%"
          },
          {
            "year": "5 Years",
            "rates": "6.65%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "7.81%"
          }
        ],
        "isSeniorCitizen": false
      },
      {
        "label": "Maturity",
        "default": true,
        "frequency": "CUMULATIVE",
        "tenure_mapping": [
          {
            "year": "7 Days",
            "rates": "3.75%",
            "tenure": 7,
            "default": false,
            "display": "7D",
            "annualizedYield": "3.75%"
          },
          {
            "year": "31 Days",
            "rates": "4.00%",
            "tenure": 31,
            "default": false,
            "display": "31D",
            "annualizedYield": "4.00%"
          },
          {
            "max": true,
            "year": "60 Days",
            "rates": "5.00%",
            "tenure": 60,
            "default": false,
            "display": "60D",
            "annualizedYield": "5.00%"
          },
          {
            "year": "180 Days",
            "rates": "5.50%",
            "tenure": 180,
            "default": true,
            "display": "180D",
            "annualizedYield": "5.54%"
          },
          {
            "year": "1 Year",
            "rates": "7.25%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "7.45%"
          },
          {
            "year": "1 Year 5 Months",
            "rates": "7.50%",
            "tenure": 515,
            "default": false,
            "display": "1Y 5M",
            "annualizedYield": "7.83%"
          },
          {
            "year": "2 Years",
            "rates": "7.50%",
            "tenure": 730,
            "default": false,
            "display": "2Y",
            "annualizedYield": "8.01%"
          },
          {
            "year": "2 Year 6 Months",
            "rates": "7.25%",
            "tenure": 913,
            "default": false,
            "display": "2Y 6M",
            "annualizedYield": "7.87%"
          },
          {
            "year": "3 Years",
            "rates": "7.25%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "8.02%"
          },
          {
            "year": "5 Years",
            "rates": "7.15%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "8.50%"
          }
        ],
        "isSeniorCitizen": true
      }
    ],
    "logo": "https://www.indusind.com/content/dam/indusind-corporate/logo.png",
    "senior_citizen_benefit": "Individuals above the age of 60 are eligible to receive an extra 0.50% (over and above the standard rate).",
    "premature_withdrawal": "Withdraw your FD anytime after 7 days lock-in period",
    "taxability": "Taxable as per your Income Tax Slab. TDS applicable if interest exceeds ₹40,000 (₹50,000 for Senior Citizens)."
  },
  {
    "id": "suryoday_sfb",
    "name": "Suryoday Bank",
    "minAmount": 1000,
    "maxAmount": 20000000,
    "type": "BANK",
    "rates_range": "4.0% - 8.10%",
    "tenures_range": "7 Days - 60 Months",
    "ratings": [
      {
        "text": "CRISIL A1+ (Stable)",
        "color": "#333074",
        "textColor": "#FFFFFF"
      },
      {
        "text": "ICRA A1+ (Stable)",
        "color": "#333074",
        "textColor": "#FFFFFF"
      }
    ],
    "about": "Trusted financial service provider regulated by the Reserve Bank of India (RBI).",
    "keyPoints": [
      "Highest Interest Rates",
      "DICGC Insured (for Banks)",
      "No Hidden Charges"
    ],
    "faqs": [
      {
        "title": "Is my investment in Suryoday Bank safe?",
        "description": "Yes, investments are highly secure. Bank deposits are insured by DICGC up to ₹5 Lakhs per depositor, and NBFC deposits carry top ratings like CRISIL AAA/Stable."
      },
      {
        "title": "Can I make a premature withdrawal?",
        "description": "Premature withdrawal is permitted after the minimum lock-in period (7 days for banks, 3 months for NBFCs). A minor penalty on the interest rate may apply."
      }
    ],
    "tenure_mappings": [
      {
        "label": "At Maturity",
        "default": true,
        "frequency": "CUMULATIVE",
        "tenure_mapping": [
          {
            "year": "7 Days",
            "rates": "4.00%",
            "tenure": 7,
            "default": false,
            "display": "7D",
            "annualizedYield": "4.00%"
          },
          {
            "year": "1 Month",
            "rates": "4.25%",
            "tenure": 30,
            "default": false,
            "display": "1M",
            "annualizedYield": "4.25%"
          },
          {
            "year": "91 Days",
            "rates": "5.00%",
            "tenure": 91,
            "default": false,
            "display": "91D",
            "annualizedYield": "5.00%"
          },
          {
            "year": "6 Months 1 Day",
            "rates": "6.50%",
            "tenure": 185,
            "default": false,
            "display": "6M1D",
            "annualizedYield": "6.55%"
          },
          {
            "year": "1 Year",
            "rates": "7.25%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "7.45%"
          },
          {
            "max": true,
            "year": "1 Year 6 Months",
            "rates": "7.60%",
            "tenure": 549,
            "default": true,
            "display": "1Y 6M",
            "annualizedYield": "7.92%"
          },
          {
            "year": "2 Years",
            "rates": "7.25%",
            "tenure": 730,
            "default": true,
            "display": "2Y",
            "annualizedYield": "7.73%"
          },
          {
            "year": "2 Years 6 Months",
            "rates": "7.25%",
            "tenure": 910,
            "default": false,
            "display": "2Y 6M",
            "annualizedYield": "7.87%"
          },
          {
            "year": "3 Years",
            "rates": "7.25%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "8.02%"
          },
          {
            "year": "3 Years 6 Months",
            "rates": "6.75%",
            "tenure": 1275,
            "default": false,
            "display": "3Y 6M",
            "annualizedYield": "7.54%"
          },
          {
            "year": "4 Years",
            "rates": "6.75%",
            "tenure": 1460,
            "default": false,
            "display": "4Y",
            "annualizedYield": "7.68%"
          },
          {
            "year": "5 Years",
            "rates": "7.90%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "9.57%"
          },
          {
            "year": "5 Years",
            "rates": "7.90%",
            "tenure": 1826,
            "default": false,
            "display": "5Y",
            "taxSaver": true,
            "maxAmount": 150000,
            "minAmount": 1000,
            "annualizedYield": "9.57%"
          }
        ],
        "isSeniorCitizen": false
      },
      {
        "label": "At Maturity",
        "default": true,
        "frequency": "CUMULATIVE",
        "tenure_mapping": [
          {
            "year": "7 Days",
            "rates": "4.20%",
            "tenure": 7,
            "default": false,
            "display": "7D",
            "annualizedYield": "4.20%"
          },
          {
            "year": "1 Month",
            "rates": "4.45%",
            "tenure": 30,
            "default": false,
            "display": "1M",
            "annualizedYield": "4.45%"
          },
          {
            "year": "91 Days",
            "rates": "5.20%",
            "tenure": 91,
            "default": false,
            "display": "91D",
            "annualizedYield": "5.20%"
          },
          {
            "year": "6 Months 1 Day",
            "rates": "6.70%",
            "tenure": 185,
            "default": false,
            "display": "6M1D",
            "annualizedYield": "6.76%"
          },
          {
            "year": "1 Year",
            "rates": "7.45%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "7.66%"
          },
          {
            "max": true,
            "year": "1 Years 6 Months",
            "rates": "7.95%",
            "tenure": 549,
            "default": true,
            "display": "1Y 6M",
            "annualizedYield": "8.36%"
          },
          {
            "year": "2 Years",
            "rates": "7.45%",
            "tenure": 730,
            "default": true,
            "display": "2Y",
            "annualizedYield": "7.95%"
          },
          {
            "year": "2 Years 6 Months",
            "rates": "7.45%",
            "tenure": 910,
            "default": false,
            "display": "2Y 6M",
            "annualizedYield": "8.10%"
          },
          {
            "year": "3 Years",
            "rates": "7.45%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "8.26%"
          },
          {
            "year": "3 Years 6 Months",
            "rates": "6.95%",
            "tenure": 1275,
            "default": false,
            "display": "3Y 6M",
            "annualizedYield": "7.79%"
          },
          {
            "year": "4 Years",
            "rates": "6.95%",
            "tenure": 1460,
            "default": false,
            "display": "4Y",
            "annualizedYield": "7.93%"
          },
          {
            "year": "5 Years",
            "rates": "8.10%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "9.87%"
          },
          {
            "year": "5 Years",
            "rates": "8.10%",
            "tenure": 1826,
            "default": false,
            "display": "5Y",
            "taxSaver": true,
            "maxAmount": 150000,
            "minAmount": 1000,
            "annualizedYield": "9.87%"
          }
        ],
        "isSeniorCitizen": true
      }
    ],
    "logo": "https://www.suryodaybank.com/assets/images/logo.png",
    "senior_citizen_benefit": "Extra 0.50% p.a. for Senior Citizens",
    "premature_withdrawal": "Withdraw anytime after lock-in period",
    "taxability": "Taxable as per your Income Tax Slab. TDS applicable if interest exceeds ₹40,000 (₹50,000 for Senior Citizens)."
  },
  {
    "id": "utkarsh_sfb",
    "name": "Utkarsh Small Finance Bank",
    "minAmount": 1000,
    "maxAmount": 30000000,
    "type": "BANK",
    "rates_range": "4.00% - 8.00%",
    "tenures_range": "7 Days - 60 Months",
    "ratings": [
      {
        "text": "ICRA: A1+",
        "color": "#333074",
        "textColor": "#FFFFFF"
      },
      {
        "text": "ICRA: A-",
        "color": "#333074",
        "textColor": "#FFFFFF"
      }
    ],
    "about": "Trusted financial service provider regulated by the Reserve Bank of India (RBI).",
    "keyPoints": [
      "Highest Interest Rates",
      "DICGC Insured (for Banks)",
      "No Hidden Charges"
    ],
    "faqs": [
      {
        "title": "Is my investment in Utkarsh Small Finance Bank safe?",
        "description": "Yes, investments are highly secure. Bank deposits are insured by DICGC up to ₹5 Lakhs per depositor, and NBFC deposits carry top ratings like CRISIL AAA/Stable."
      },
      {
        "title": "Can I make a premature withdrawal?",
        "description": "Premature withdrawal is permitted after the minimum lock-in period (7 days for banks, 3 months for NBFCs). A minor penalty on the interest rate may apply."
      }
    ],
    "tenure_mappings": [
      {
        "label": "At Maturity",
        "default": true,
        "frequency": "CUMULATIVE",
        "tenure_mapping": [
          {
            "year": "7 Days",
            "rates": "4.00%",
            "tenure": 7,
            "default": false,
            "display": "7D",
            "annualizedYield": "4.0%"
          },
          {
            "year": "31 Days",
            "rates": "4.00%",
            "tenure": 31,
            "default": false,
            "display": "31D",
            "annualizedYield": "4.0%"
          },
          {
            "max": true,
            "year": "90 Days",
            "rates": "4.50%",
            "tenure": 90,
            "default": false,
            "display": "90D",
            "annualizedYield": "4.5%"
          },
          {
            "year": "181 Days",
            "rates": "6.00%",
            "tenure": 181,
            "default": true,
            "display": "181D",
            "annualizedYield": "6.04%"
          },
          {
            "year": "365 Days",
            "rates": "6.00%",
            "tenure": 365,
            "default": false,
            "display": "365D",
            "annualizedYield": "6.14%"
          },
          {
            "year": "700 Days",
            "rates": "7.25%",
            "tenure": 700,
            "default": false,
            "display": "700D",
            "annualizedYield": "7.7%"
          },
          {
            "year": "2 Years",
            "rates": "7.50%",
            "tenure": 730,
            "default": false,
            "display": "2Y",
            "annualizedYield": "8.01%"
          },
          {
            "year": "2 Year 6 Months",
            "rates": "7.50%",
            "tenure": 913,
            "default": false,
            "display": "2Y 6M",
            "annualizedYield": "8.17%"
          },
          {
            "year": "3 Years",
            "rates": "7.50%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "8.32%"
          },
          {
            "year": "5 Years",
            "rates": "7.00%",
            "tenure": 1826,
            "default": false,
            "display": "5Y",
            "annualizedYield": "8.3%"
          }
        ],
        "isSeniorCitizen": false
      },
      {
        "label": "At Maturity",
        "default": true,
        "frequency": "CUMULATIVE",
        "tenure_mapping": [
          {
            "year": "7 Days",
            "rates": "4.50%",
            "tenure": 7,
            "default": false,
            "display": "7D",
            "annualizedYield": "4.5%"
          },
          {
            "year": "31 Days",
            "rates": "4.50%",
            "tenure": 31,
            "default": false,
            "display": "31D",
            "annualizedYield": "4.5%"
          },
          {
            "max": true,
            "year": "90 Days",
            "rates": "5.00%",
            "tenure": 90,
            "default": false,
            "display": "90D",
            "annualizedYield": "5.0%"
          },
          {
            "year": "181 Days",
            "rates": "6.50%",
            "tenure": 181,
            "default": true,
            "display": "181D",
            "annualizedYield": "6.55%"
          },
          {
            "year": "365 Days",
            "rates": "6.50%",
            "tenure": 365,
            "default": false,
            "display": "365D",
            "annualizedYield": "6.66%"
          },
          {
            "year": "700 Days",
            "rates": "7.75%",
            "tenure": 700,
            "default": false,
            "display": "700D",
            "annualizedYield": "8.27%"
          },
          {
            "year": "2 Years",
            "rates": "8.00%",
            "tenure": 730,
            "default": false,
            "display": "2Y",
            "annualizedYield": "8.58%"
          },
          {
            "year": "2 Year 6 Months",
            "rates": "8.00%",
            "tenure": 913,
            "default": false,
            "display": "2Y 6M",
            "annualizedYield": "8.76%"
          },
          {
            "year": "3 Years",
            "rates": "8.00%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "8.94%"
          },
          {
            "year": "5 Years",
            "rates": "7.50%",
            "tenure": 1826,
            "default": false,
            "display": "5Y",
            "annualizedYield": "9.0%"
          }
        ],
        "isSeniorCitizen": true
      }
    ],
    "logo": "https://www.utkarsh.bank/assets/images/logo.png",
    "senior_citizen_benefit": "Extra 0.50% p.a. for Senior Citizens",
    "premature_withdrawal": "Withdraw anytime after lock-in period",
    "taxability": "Taxable as per your Income Tax Slab. TDS applicable if interest exceeds ₹40,000 (₹50,000 for Senior Citizens)."
  },
  {
    "id": "bajaj_finance",
    "name": "Bajaj Finance Ltd",
    "minAmount": 15000,
    "maxAmount": 30000000,
    "type": "NBFC",
    "rates_range": "7.16% - 8.45%",
    "tenures_range": "12 - 60 Months",
    "ratings": [
      {
        "text": "CRISIL: AAA/Stable",
        "color": "#333074",
        "textColor": "#FFFFFF"
      },
      {
        "text": "ICRA: AAA [stable]",
        "color": "#333074",
        "textColor": "#FFFFFF"
      }
    ],
    "about": "Trusted financial service provider regulated by the Reserve Bank of India (RBI).",
    "keyPoints": [
      "Highest Interest Rates",
      "DICGC Insured (for Banks)",
      "No Hidden Charges"
    ],
    "faqs": [
      {
        "title": "Is my investment in Bajaj Finance Ltd safe?",
        "description": "Yes, investments are highly secure. Bank deposits are insured by DICGC up to ₹5 Lakhs per depositor, and NBFC deposits carry top ratings like CRISIL AAA/Stable."
      },
      {
        "title": "Can I make a premature withdrawal?",
        "description": "Premature withdrawal is permitted after the minimum lock-in period (7 days for banks, 3 months for NBFCs). A minor penalty on the interest rate may apply."
      }
    ],
    "tenure_mappings": [
      {
        "label": "At Maturity",
        "default": true,
        "frequency": "CUMULATIVE",
        "tenure_mapping": [
          {
            "year": "12 Month",
            "rates": "6.60%",
            "tenure": 12,
            "default": false,
            "display": "1 Y",
            "annualizedYield": "6.60%"
          },
          {
            "year": "18 Months",
            "rates": "6.75%",
            "tenure": 18,
            "default": false,
            "display": "18 M",
            "annualizedYield": "6.75%"
          },
          {
            "year": "22 Months",
            "rates": "6.75%",
            "tenure": 22,
            "default": true,
            "display": "22 M",
            "annualizedYield": "6.75%"
          },
          {
            "year": "2 years",
            "rates": "6.95%",
            "tenure": 24,
            "default": false,
            "display": "2 Y",
            "annualizedYield": "6.95%"
          },
          {
            "year": "33 Months",
            "rates": "6.95%",
            "tenure": 33,
            "default": false,
            "display": "33 M",
            "annualizedYield": "6.95%"
          },
          {
            "max": true,
            "year": "42 Months",
            "rates": "6.95%",
            "tenure": 42,
            "default": false,
            "display": "42 M",
            "annualizedYield": "6.95%"
          },
          {
            "year": "44 Months",
            "rates": "6.95%",
            "tenure": 44,
            "default": false,
            "display": "44 M",
            "annualizedYield": "6.95%"
          },
          {
            "year": "60 Months",
            "rates": "6.95%",
            "tenure": 60,
            "default": false,
            "display": "5 Y",
            "annualizedYield": "6.95%"
          }
        ],
        "isSeniorCitizen": false
      },
      {
        "label": "At Maturity",
        "default": true,
        "frequency": "CUMULATIVE",
        "tenure_mapping": [
          {
            "year": "12 Month",
            "rates": "6.95%",
            "tenure": 12,
            "default": false,
            "display": "1 Y",
            "annualizedYield": "6.95%"
          },
          {
            "year": "18 Months",
            "rates": "7.10%",
            "tenure": 18,
            "default": false,
            "display": "18 M",
            "annualizedYield": "7.10%"
          },
          {
            "year": "22 Months",
            "rates": "7.10%",
            "tenure": 22,
            "default": true,
            "display": "22 M",
            "annualizedYield": "7.10%"
          },
          {
            "year": "2 years",
            "rates": "7.30%",
            "tenure": 24,
            "default": false,
            "display": "2 Y",
            "annualizedYield": "7.30%"
          },
          {
            "year": "33 Months",
            "rates": "7.30%",
            "tenure": 33,
            "default": false,
            "display": "33 M",
            "annualizedYield": "7.30%"
          },
          {
            "max": true,
            "year": "42 Months",
            "rates": "7.30%",
            "tenure": 42,
            "default": false,
            "display": "42 M",
            "annualizedYield": "7.30%"
          },
          {
            "year": "44 Months",
            "rates": "7.30%",
            "tenure": 44,
            "default": false,
            "display": "44 M",
            "annualizedYield": "7.30%"
          },
          {
            "year": "60 Months",
            "rates": "7.30%",
            "tenure": 60,
            "default": false,
            "display": "5 Y",
            "annualizedYield": "7.30%"
          }
        ],
        "isSeniorCitizen": true
      },
      {
        "label": "Monthly",
        "default": true,
        "frequency": "MONTHLY",
        "tenure_mapping": [
          {
            "year": "12 Month",
            "rates": "6.41%",
            "tenure": 12,
            "default": false,
            "display": "1 Y",
            "annualizedYield": "6.41%"
          },
          {
            "year": "18 Months",
            "rates": "6.55%",
            "tenure": 18,
            "default": false,
            "display": "18 M",
            "annualizedYield": "6.55%"
          },
          {
            "year": "22 Months",
            "rates": "6.55%",
            "tenure": 22,
            "default": true,
            "display": "22 M",
            "annualizedYield": "6.55%"
          },
          {
            "year": "2 years",
            "rates": "6.74%",
            "tenure": 24,
            "default": false,
            "display": "2 Y",
            "annualizedYield": "6.74%"
          },
          {
            "year": "33 Months",
            "rates": "6.74%",
            "tenure": 33,
            "default": false,
            "display": "33 M",
            "annualizedYield": "6.74%"
          },
          {
            "max": true,
            "year": "42 Months",
            "rates": "6.74%",
            "tenure": 42,
            "default": false,
            "display": "42 M",
            "annualizedYield": "6.74%"
          },
          {
            "year": "44 Months",
            "rates": "6.74%",
            "tenure": 44,
            "default": false,
            "display": "44 M",
            "annualizedYield": "6.74%"
          },
          {
            "year": "60 Months",
            "rates": "6.74%",
            "tenure": 60,
            "default": false,
            "display": "5 Y",
            "annualizedYield": "6.74%"
          }
        ],
        "isSeniorCitizen": false
      },
      {
        "label": "Monthly",
        "default": true,
        "frequency": "MONTHLY",
        "tenure_mapping": [
          {
            "year": "12 Month",
            "rates": "6.74%",
            "tenure": 12,
            "default": false,
            "display": "1 Y",
            "annualizedYield": "6.74%"
          },
          {
            "year": "18 Months",
            "rates": "6.88%",
            "tenure": 18,
            "default": false,
            "display": "18 M",
            "annualizedYield": "6.88%"
          },
          {
            "year": "22 Months",
            "rates": "6.88%",
            "tenure": 22,
            "default": true,
            "display": "22 M",
            "annualizedYield": "6.88%"
          },
          {
            "year": "2 years",
            "rates": "7.07%",
            "tenure": 24,
            "default": false,
            "display": "2 Y",
            "annualizedYield": "7.07%"
          },
          {
            "year": "33 Months",
            "rates": "7.07%",
            "tenure": 33,
            "default": false,
            "display": "33 M",
            "annualizedYield": "7.07%"
          },
          {
            "max": true,
            "year": "42 Months",
            "rates": "7.07%",
            "tenure": 42,
            "default": false,
            "display": "42 M",
            "annualizedYield": "7.07%"
          },
          {
            "year": "44 Months",
            "rates": "7.07%",
            "tenure": 44,
            "default": false,
            "display": "44 M",
            "annualizedYield": "7.07%"
          },
          {
            "year": "60 Months",
            "rates": "7.07%",
            "tenure": 60,
            "default": false,
            "display": "5 Y",
            "annualizedYield": "7.07%"
          }
        ],
        "isSeniorCitizen": true
      },
      {
        "label": "Quarterly",
        "default": true,
        "frequency": "QUARTERLY",
        "tenure_mapping": [
          {
            "year": "12 Month",
            "rates": "6.44%",
            "tenure": 12,
            "default": false,
            "display": "1 Y",
            "annualizedYield": "6.44%"
          },
          {
            "year": "18 Months",
            "rates": "6.59%",
            "tenure": 18,
            "default": false,
            "display": "18 M",
            "annualizedYield": "6.59%"
          },
          {
            "year": "22 Months",
            "rates": "6.59%",
            "tenure": 22,
            "default": true,
            "display": "22 M",
            "annualizedYield": "6.59%"
          },
          {
            "year": "2 years",
            "rates": "6.78%",
            "tenure": 24,
            "default": false,
            "display": "2 Y",
            "annualizedYield": "6.78%"
          },
          {
            "year": "33 Months",
            "rates": "6.78%",
            "tenure": 33,
            "default": false,
            "display": "33 M",
            "annualizedYield": "6.78%"
          },
          {
            "max": true,
            "year": "42 Months",
            "rates": "6.78%",
            "tenure": 42,
            "default": false,
            "display": "42 M",
            "annualizedYield": "6.78%"
          },
          {
            "year": "44 Months",
            "rates": "6.78%",
            "tenure": 44,
            "default": false,
            "display": "44 M",
            "annualizedYield": "6.78%"
          },
          {
            "year": "60 Months",
            "rates": "6.78%",
            "tenure": 60,
            "default": false,
            "display": "5 Y",
            "annualizedYield": "6.78%"
          }
        ],
        "isSeniorCitizen": false
      },
      {
        "label": "Quarterly",
        "default": true,
        "frequency": "QUARTERLY",
        "tenure_mapping": [
          {
            "year": "12 Month",
            "rates": "6.78%",
            "tenure": 12,
            "default": false,
            "display": "1 Y",
            "annualizedYield": "6.78%"
          },
          {
            "year": "18 Months",
            "rates": "6.92%",
            "tenure": 18,
            "default": false,
            "display": "18 M",
            "annualizedYield": "6.92%"
          },
          {
            "year": "22 Months",
            "rates": "6.92%",
            "tenure": 22,
            "default": true,
            "display": "22 M",
            "annualizedYield": "6.92%"
          },
          {
            "year": "2 years",
            "rates": "7.11%",
            "tenure": 24,
            "default": false,
            "display": "2 Y",
            "annualizedYield": "7.11%"
          },
          {
            "year": "33 Months",
            "rates": "7.11%",
            "tenure": 33,
            "default": false,
            "display": "33 M",
            "annualizedYield": "7.11%"
          },
          {
            "max": true,
            "year": "42 Months",
            "rates": "7.11%",
            "tenure": 42,
            "default": false,
            "display": "42 M",
            "annualizedYield": "7.11%"
          },
          {
            "year": "44 Months",
            "rates": "7.11%",
            "tenure": 44,
            "default": false,
            "display": "44 M",
            "annualizedYield": "7.11%"
          },
          {
            "year": "60 Months",
            "rates": "7.11%",
            "tenure": 60,
            "default": false,
            "display": "5 Y",
            "annualizedYield": "7.11%"
          }
        ],
        "isSeniorCitizen": true
      },
      {
        "label": "Half Yearly",
        "default": true,
        "frequency": "HALF_YEARLY",
        "tenure_mapping": [
          {
            "year": "12 Month",
            "rates": "6.49%",
            "tenure": 12,
            "default": false,
            "display": "1 Y",
            "annualizedYield": "6.49%"
          },
          {
            "year": "18 Months",
            "rates": "6.64%",
            "tenure": 18,
            "default": false,
            "display": "18 M",
            "annualizedYield": "6.64%"
          },
          {
            "year": "22 Months",
            "rates": "6.64%",
            "tenure": 22,
            "default": true,
            "display": "22 M",
            "annualizedYield": "6.64%"
          },
          {
            "year": "2 years",
            "rates": "6.83%",
            "tenure": 24,
            "default": false,
            "display": "2 Y",
            "annualizedYield": "6.83%"
          },
          {
            "year": "33 Months",
            "rates": "6.83%",
            "tenure": 33,
            "default": false,
            "display": "33 M",
            "annualizedYield": "6.83%"
          },
          {
            "max": true,
            "year": "42 Months",
            "rates": "6.83%",
            "tenure": 42,
            "default": false,
            "display": "42 M",
            "annualizedYield": "6.83%"
          },
          {
            "year": "44 Months",
            "rates": "6.83%",
            "tenure": 44,
            "default": false,
            "display": "44 M",
            "annualizedYield": "6.83%"
          },
          {
            "year": "60 Months",
            "rates": "6.83%",
            "tenure": 60,
            "default": false,
            "display": "5 Y",
            "annualizedYield": "6.83%"
          }
        ],
        "isSeniorCitizen": false
      },
      {
        "label": "Half Yearly",
        "default": true,
        "frequency": "HALF_YEARLY",
        "tenure_mapping": [
          {
            "year": "12 Month",
            "rates": "6.83%",
            "tenure": 12,
            "default": false,
            "display": "1 Y",
            "annualizedYield": "6.83%"
          },
          {
            "year": "18 Months",
            "rates": "6.98%",
            "tenure": 18,
            "default": false,
            "display": "18 M",
            "annualizedYield": "6.98%"
          },
          {
            "year": "22 Months",
            "rates": "6.98%",
            "tenure": 22,
            "default": true,
            "display": "22 M",
            "annualizedYield": "6.98%"
          },
          {
            "year": "2 years",
            "rates": "7.17%",
            "tenure": 24,
            "default": false,
            "display": "2 Y",
            "annualizedYield": "7.17%"
          },
          {
            "year": "33 Months",
            "rates": "7.17%",
            "tenure": 33,
            "default": false,
            "display": "33 M",
            "annualizedYield": "7.17%"
          },
          {
            "max": true,
            "year": "42 Months",
            "rates": "7.17%",
            "tenure": 42,
            "default": false,
            "display": "42 M",
            "annualizedYield": "7.17%"
          },
          {
            "year": "44 Months",
            "rates": "7.17%",
            "tenure": 44,
            "default": false,
            "display": "44 M",
            "annualizedYield": "7.17%"
          },
          {
            "year": "60 Months",
            "rates": "7.17%",
            "tenure": 60,
            "default": false,
            "display": "5 Y",
            "annualizedYield": "7.17%"
          }
        ],
        "isSeniorCitizen": true
      },
      {
        "label": "Annually",
        "default": true,
        "frequency": "ANNUALY",
        "tenure_mapping": [
          {
            "year": "12 Month",
            "rates": "6.60%",
            "tenure": 12,
            "default": false,
            "display": "1 Y",
            "annualizedYield": "6.60%"
          },
          {
            "year": "18 Months",
            "rates": "6.75%",
            "tenure": 18,
            "default": false,
            "display": "18 M",
            "annualizedYield": "6.75%"
          },
          {
            "year": "22 Months",
            "rates": "6.75%",
            "tenure": 22,
            "default": true,
            "display": "22 M",
            "annualizedYield": "6.75%"
          },
          {
            "year": "2 years",
            "rates": "6.95%",
            "tenure": 24,
            "default": false,
            "display": "2 Y",
            "annualizedYield": "6.95%"
          },
          {
            "year": "33 Months",
            "rates": "6.95%",
            "tenure": 33,
            "default": false,
            "display": "33 M",
            "annualizedYield": "6.95%"
          },
          {
            "max": true,
            "year": "42 Months",
            "rates": "6.95%",
            "tenure": 42,
            "default": false,
            "display": "42 M",
            "annualizedYield": "6.95%"
          },
          {
            "year": "44 Months",
            "rates": "6.95%",
            "tenure": 44,
            "default": false,
            "display": "44 M",
            "annualizedYield": "6.95%"
          },
          {
            "year": "60 Months",
            "rates": "6.95%",
            "tenure": 60,
            "default": false,
            "display": "5 Y",
            "annualizedYield": "6.95%"
          }
        ],
        "isSeniorCitizen": false
      },
      {
        "label": "Annually",
        "default": true,
        "frequency": "ANNUALY",
        "tenure_mapping": [
          {
            "year": "12 Month",
            "rates": "6.95%",
            "tenure": 12,
            "default": false,
            "display": "1 Y",
            "annualizedYield": "6.95%"
          },
          {
            "year": "18 Months",
            "rates": "7.10%",
            "tenure": 18,
            "default": false,
            "display": "18 M",
            "annualizedYield": "7.10%"
          },
          {
            "year": "22 Months",
            "rates": "7.10%",
            "tenure": 22,
            "default": true,
            "display": "22 M",
            "annualizedYield": "7.10%"
          },
          {
            "year": "2 years",
            "rates": "7.30%",
            "tenure": 24,
            "default": false,
            "display": "2 Y",
            "annualizedYield": "7.30%"
          },
          {
            "year": "33 Months",
            "rates": "7.30%",
            "tenure": 33,
            "default": false,
            "display": "33 M",
            "annualizedYield": "7.30%"
          },
          {
            "max": true,
            "year": "42 Months",
            "rates": "7.30%",
            "tenure": 42,
            "default": false,
            "display": "42 M",
            "annualizedYield": "7.30%"
          },
          {
            "year": "44 Months",
            "rates": "7.30%",
            "tenure": 44,
            "default": false,
            "display": "44 M",
            "annualizedYield": "7.30%"
          },
          {
            "year": "60 Months",
            "rates": "7.30%",
            "tenure": 60,
            "default": false,
            "display": "5 Y",
            "annualizedYield": "7.30%"
          }
        ],
        "isSeniorCitizen": true
      }
    ],
    "logo": "https://www.bajajfinserv.in/content/dam/bajajfinserv/header/header-logo.png",
    "senior_citizen_benefit": "Extra 0.50% p.a. for Senior Citizens",
    "premature_withdrawal": "Withdraw anytime after lock-in period",
    "taxability": "Taxable as per your Income Tax Slab. TDS applicable if interest exceeds ₹40,000 (₹50,000 for Senior Citizens)."
  },
  {
    "id": "shriram_finance",
    "name": "Shriram Finance",
    "minAmount": 5000,
    "maxAmount": 20000000,
    "type": "NBFC",
    "rates_range": "7.39% - 10.77%",
    "tenures_range": "12 - 60 Months",
    "ratings": [
      {
        "text": "[ICRA]AA+ (Stable)",
        "color": "#333074",
        "textColor": "#FFFFFF"
      },
      {
        "text": "IND AA+/Stable",
        "color": "#333074",
        "textColor": "#FFFFFF"
      }
    ],
    "about": "Trusted by millions of customers, Shriram Fixed Deposit is the safest investment option with attractive interest rates. Rated '[ICRA]AA+ (Stable)' by ICRA and 'IND AA+/Stable' by India Ratings and Research.",
    "keyPoints": [
      "Highest Interest Rates",
      "DICGC Insured (for Banks)",
      "No Hidden Charges"
    ],
    "faqs": [
      {
        "title": "Is it safe to invest in Shriram Finance?",
        "description": "Yes, it is safe to invest in Shriram Finance FD. Shriram is an RBI registered NBFC with annual profits of Rs. 6000+ crores."
      },
      {
        "title": "Can I withdraw my money anytime?",
        "description": "Yes, Shriram Finance permits premature withdrawal on fixed deposits. There is a <i>3-month lock-in period</i>. Note that no interest is payable on the deposit if Fixed Deposit is closed prematurely after 3 months but before 6 months from the date of the Fixed Deposit booking. If it is prematurely closed after 6 months of the Fixed Deposit booking but before the maturity period then the interest payable shall be 2% lower than the interest rate applicable to a deposit for the period for which the deposit has run."
      },
      {
        "title": "Is Video KYC needed for this FD?",
        "description": "Video KYC is not required for booking any FD with Shriram Finance. After you have paid for your FD, Shriram Finance will review your details and approve it within 2 working days."
      },
      {
        "title": "Can I invest without opening a bank account?",
        "description": "Yes, you can open Shriram FD without opening a new bank account. The process is 100% digital and takes less than 3 minutes."
      },
      {
        "title": "What is the minimum and maximum tenure in an FD with Shriram finance?",
        "description": "The minimum tenure in FD with Shriram Finance is 12 months and the maximum tenure is 60 months."
      },
      {
        "title": "What is the difference between a Non-cumulative Fixed deposit and a Cumulative deposit?",
        "description": "For Non-Cumulative Fixed Deposits, the interest is payable on Monthly, Quarterly, Half yearly & Yearly basis. For <i>Cumulative Deposits</i>, the interest is payable at the time of maturity together with the principal amount."
      },
      {
        "title": "How are returns from FDs Taxed?",
        "description": "Returns from FDs are taxed at your overall slab rate. Therefore, if you are in the 30% tax bracket, then the interest from your FD will also be taxed at 30%."
      },
      {
        "title": "Isn’t the provision of fixed deposit schemes limited only to banks in India?",
        "description": "No, the provision of fixed deposit schemes is not limited only to banks in India. Non-banking financial companies (NBFCs) are also authorized by the Reserve Bank of India (RBI) to accept fixed deposits from customers. Shriram Transport Finance Limited’s fixed deposits are regulated by the Reserve Bank of India (RBI) and are rated by credit rating agencies, ensuring transparency and reliability for customers. These deposits are called <i>Corporate FDs</i>."
      }
    ],
    "tenure_mappings": [
      {
        "label": "At Maturity",
        "default": true,
        "frequency": "CUMULATIVE",
        "tenure_mapping": [
          {
            "year": "12 Month",
            "rates": "6.90%",
            "tenure": 12,
            "default": true,
            "display": "1 Y",
            "annualizedYield": "6.75%"
          },
          {
            "year": "18 Months",
            "rates": "7.28%",
            "tenure": 18,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.13%"
          },
          {
            "year": "24 Months",
            "rates": "7.46%",
            "tenure": 24,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.30%"
          },
          {
            "year": "36 Months",
            "rates": "7.96%",
            "tenure": 36,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.79%"
          },
          {
            "year": "50 Months",
            "rates": "8.31%",
            "tenure": 50,
            "default": false,
            "display": "4Y 2M",
            "annualizedYield": "8.13%"
          },
          {
            "year": "60 Months",
            "rates": "8.58%",
            "tenure": 60,
            "default": false,
            "display": "5Y",
            "annualizedYield": "8.38%"
          }
        ],
        "isSeniorCitizen": false
      },
      {
        "label": "At Maturity",
        "default": true,
        "frequency": "CUMULATIVE",
        "tenure_mapping": [
          {
            "year": "12 Month",
            "rates": "7.40%",
            "tenure": 12,
            "default": true,
            "display": "1 Y",
            "annualizedYield": "7.25%"
          },
          {
            "year": "18 Months",
            "rates": "7.79%",
            "tenure": 18,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.63%"
          },
          {
            "year": "24 Months",
            "rates": "8.00%",
            "tenure": 24,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.83%"
          },
          {
            "year": "36 Months",
            "rates": "8.54%",
            "tenure": 36,
            "default": false,
            "display": "3Y",
            "annualizedYield": "8.37%"
          },
          {
            "year": "50 Months",
            "rates": "8.95%",
            "tenure": 50,
            "default": false,
            "display": "4Y 2M",
            "annualizedYield": "8.76%"
          },
          {
            "year": "60 Months",
            "rates": "9.25%",
            "tenure": 60,
            "default": false,
            "display": "5Y",
            "annualizedYield": "9.05%"
          }
        ],
        "isSeniorCitizen": true
      },
      {
        "label": "At Maturity",
        "default": true,
        "isFemale": true,
        "frequency": "CUMULATIVE",
        "tenure_mapping": [
          {
            "year": "12 Month",
            "rates": "6.95%",
            "tenure": 12,
            "default": true,
            "display": "1 Y",
            "annualizedYield": "6.80%"
          },
          {
            "year": "18 Months",
            "rates": "7.33%",
            "tenure": 18,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.17%"
          },
          {
            "year": "24 Months",
            "rates": "7.51%",
            "tenure": 24,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.35%"
          },
          {
            "year": "36 Months",
            "rates": "8.02%",
            "tenure": 36,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.85%"
          },
          {
            "year": "50 Months",
            "rates": "8.38%",
            "tenure": 50,
            "default": false,
            "display": "4Y 2M",
            "annualizedYield": "8.19%"
          },
          {
            "year": "60 Months",
            "rates": "8.65%",
            "tenure": 60,
            "default": false,
            "display": "5Y",
            "annualizedYield": "8.45%"
          }
        ],
        "isSeniorCitizen": false
      },
      {
        "label": "At Maturity",
        "default": true,
        "isFemale": true,
        "frequency": "CUMULATIVE",
        "tenure_mapping": [
          {
            "year": "12 Month",
            "rates": "7.45%",
            "tenure": 12,
            "default": true,
            "display": "1 Y",
            "annualizedYield": "7.30%"
          },
          {
            "year": "18 Months",
            "rates": "7.85%",
            "tenure": 18,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.69%"
          },
          {
            "year": "24 Months",
            "rates": "8.05%",
            "tenure": 24,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.89%"
          },
          {
            "year": "36 Months",
            "rates": "8.59%",
            "tenure": 36,
            "default": false,
            "display": "3Y",
            "annualizedYield": "8.42%"
          },
          {
            "year": "50 Months",
            "rates": "9.00%",
            "tenure": 50,
            "default": false,
            "display": "4Y 2M",
            "annualizedYield": "8.81%"
          },
          {
            "year": "60 Months",
            "rates": "9.31%",
            "tenure": 60,
            "default": false,
            "display": "5Y",
            "annualizedYield": "9.11%"
          }
        ],
        "isSeniorCitizen": true
      },
      {
        "label": "Monthly",
        "default": true,
        "frequency": "MONTHLY",
        "tenure_mapping": [
          {
            "year": "12 Month",
            "rates": "6.55%",
            "tenure": 12,
            "default": true,
            "display": "1 Y",
            "annualizedYield": "6.55%"
          },
          {
            "year": "18 Months",
            "rates": "6.79%",
            "tenure": 18,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "6.79%"
          },
          {
            "year": "24 Months",
            "rates": "6.83%",
            "tenure": 24,
            "default": false,
            "display": "2Y",
            "annualizedYield": "6.83%"
          },
          {
            "year": "36 Months",
            "rates": "7.02%",
            "tenure": 36,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.02%"
          },
          {
            "year": "50 Months",
            "rates": "7.02%",
            "tenure": 50,
            "default": false,
            "display": "4Y 2M",
            "annualizedYield": "7.02%"
          },
          {
            "year": "60 Months",
            "rates": "7.02%",
            "tenure": 60,
            "default": false,
            "display": "5Y",
            "annualizedYield": "7.02%"
          }
        ],
        "isSeniorCitizen": false
      },
      {
        "label": "Monthly",
        "default": true,
        "frequency": "MONTHLY",
        "tenure_mapping": [
          {
            "year": "12 Month",
            "rates": "7.02%",
            "tenure": 12,
            "default": true,
            "display": "1 Y",
            "annualizedYield": "7.02%"
          },
          {
            "year": "18 Months",
            "rates": "7.25%",
            "tenure": 18,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.25%"
          },
          {
            "year": "24 Months",
            "rates": "7.30%",
            "tenure": 24,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.30%"
          },
          {
            "year": "36 Months",
            "rates": "7.49%",
            "tenure": 36,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.49%"
          },
          {
            "year": "50 Months",
            "rates": "7.49%",
            "tenure": 50,
            "default": false,
            "display": "4Y 2M",
            "annualizedYield": "7.49%"
          },
          {
            "year": "60 Months",
            "rates": "7.49%",
            "tenure": 60,
            "default": false,
            "display": "5Y",
            "annualizedYield": "7.49%"
          }
        ],
        "isSeniorCitizen": true
      },
      {
        "label": "Monthly",
        "default": true,
        "isFemale": true,
        "frequency": "MONTHLY",
        "tenure_mapping": [
          {
            "year": "12 Month",
            "rates": "6.60%",
            "tenure": 12,
            "default": true,
            "display": "1 Y",
            "annualizedYield": "6.60%"
          },
          {
            "year": "18 Months",
            "rates": "6.83%",
            "tenure": 18,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "6.83%"
          },
          {
            "year": "24 Months",
            "rates": "6.88%",
            "tenure": 24,
            "default": false,
            "display": "2Y",
            "annualizedYield": "6.88%"
          },
          {
            "year": "36 Months",
            "rates": "7.07%",
            "tenure": 36,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.07%"
          },
          {
            "year": "50 Months",
            "rates": "7.07%",
            "tenure": 50,
            "default": false,
            "display": "4Y 2M",
            "annualizedYield": "7.07%"
          },
          {
            "year": "60 Months",
            "rates": "7.07%",
            "tenure": 60,
            "default": false,
            "display": "5Y",
            "annualizedYield": "7.07%"
          }
        ],
        "isSeniorCitizen": false
      },
      {
        "label": "Monthly",
        "default": true,
        "isFemale": true,
        "frequency": "MONTHLY",
        "tenure_mapping": [
          {
            "year": "12 Month",
            "rates": "7.07%",
            "tenure": 12,
            "default": true,
            "display": "1 Y",
            "annualizedYield": "7.07%"
          },
          {
            "year": "18 Months",
            "rates": "7.30%",
            "tenure": 18,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.30%"
          },
          {
            "year": "24 Months",
            "rates": "7.35%",
            "tenure": 24,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.35%"
          },
          {
            "year": "36 Months",
            "rates": "7.53%",
            "tenure": 36,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.53%"
          },
          {
            "year": "50 Months",
            "rates": "7.53%",
            "tenure": 50,
            "default": false,
            "display": "4Y 2M",
            "annualizedYield": "7.53%"
          },
          {
            "year": "60 Months",
            "rates": "7.53%",
            "tenure": 60,
            "default": false,
            "display": "5Y",
            "annualizedYield": "7.53%"
          }
        ],
        "isSeniorCitizen": true
      },
      {
        "label": "Quarterly",
        "default": true,
        "frequency": "QUARTERLY",
        "tenure_mapping": [
          {
            "year": "12 Month",
            "rates": "6.59%",
            "tenure": 12,
            "default": true,
            "display": "1 Y",
            "annualizedYield": "6.59%"
          },
          {
            "year": "18 Months",
            "rates": "6.82%",
            "tenure": 18,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "6.82%"
          },
          {
            "year": "24 Months",
            "rates": "6.87%",
            "tenure": 24,
            "default": false,
            "display": "2Y",
            "annualizedYield": "6.87%"
          },
          {
            "year": "36 Months",
            "rates": "7.06%",
            "tenure": 36,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.06%"
          },
          {
            "year": "50 Months",
            "rates": "7.06%",
            "tenure": 50,
            "default": false,
            "display": "4Y 2M",
            "annualizedYield": "7.06%"
          },
          {
            "year": "60 Months",
            "rates": "7.06%",
            "tenure": 60,
            "default": false,
            "display": "5Y",
            "annualizedYield": "7.06%"
          }
        ],
        "isSeniorCitizen": false
      },
      {
        "label": "Quarterly",
        "default": true,
        "frequency": "QUARTERLY",
        "tenure_mapping": [
          {
            "year": "12 Month",
            "rates": "7.06%",
            "tenure": 12,
            "default": true,
            "display": "1 Y",
            "annualizedYield": "7.06%"
          },
          {
            "year": "18 Months",
            "rates": "7.30%",
            "tenure": 18,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.30%"
          },
          {
            "year": "24 Months",
            "rates": "7.35%",
            "tenure": 24,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.35%"
          },
          {
            "year": "36 Months",
            "rates": "7.53%",
            "tenure": 36,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.53%"
          },
          {
            "year": "50 Months",
            "rates": "7.53%",
            "tenure": 50,
            "default": false,
            "display": "4Y 2M",
            "annualizedYield": "7.53%"
          },
          {
            "year": "60 Months",
            "rates": "7.53%",
            "tenure": 60,
            "default": false,
            "display": "5Y",
            "annualizedYield": "7.53%"
          }
        ],
        "isSeniorCitizen": true
      },
      {
        "label": "Quarterly",
        "default": true,
        "isFemale": true,
        "frequency": "QUARTERLY",
        "tenure_mapping": [
          {
            "year": "12 Month",
            "rates": "6.63%",
            "tenure": 12,
            "default": true,
            "display": "1 Y",
            "annualizedYield": "6.63%"
          },
          {
            "year": "18 Months",
            "rates": "6.87%",
            "tenure": 18,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "6.87%"
          },
          {
            "year": "24 Months",
            "rates": "6.92%",
            "tenure": 24,
            "default": false,
            "display": "2Y",
            "annualizedYield": "6.92%"
          },
          {
            "year": "36 Months",
            "rates": "7.11%",
            "tenure": 36,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.11%"
          },
          {
            "year": "50 Months",
            "rates": "7.11%",
            "tenure": 50,
            "default": false,
            "display": "4Y 2M",
            "annualizedYield": "7.11%"
          },
          {
            "year": "60 Months",
            "rates": "7.11%",
            "tenure": 60,
            "default": false,
            "display": "5Y",
            "annualizedYield": "7.11%"
          }
        ],
        "isSeniorCitizen": false
      },
      {
        "label": "Quarterly",
        "default": true,
        "isFemale": true,
        "frequency": "QUARTERLY",
        "tenure_mapping": [
          {
            "year": "12 Month",
            "rates": "7.11%",
            "tenure": 12,
            "default": true,
            "display": "1 Y",
            "annualizedYield": "7.11%"
          },
          {
            "year": "18 Months",
            "rates": "7.35%",
            "tenure": 18,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.35%"
          },
          {
            "year": "24 Months",
            "rates": "7.39%",
            "tenure": 24,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.39%"
          },
          {
            "year": "36 Months",
            "rates": "7.58%",
            "tenure": 36,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.58%"
          },
          {
            "year": "50 Months",
            "rates": "7.58%",
            "tenure": 50,
            "default": false,
            "display": "4Y 2M",
            "annualizedYield": "7.58%"
          },
          {
            "year": "60 Months",
            "rates": "7.58%",
            "tenure": 60,
            "default": false,
            "display": "5Y",
            "annualizedYield": "7.58%"
          }
        ],
        "isSeniorCitizen": true
      },
      {
        "label": "Half Yearly",
        "default": true,
        "frequency": "HALF_YEARLY",
        "tenure_mapping": [
          {
            "year": "12 Month",
            "rates": "6.64%",
            "tenure": 12,
            "default": true,
            "display": "1 Y",
            "annualizedYield": "6.64%"
          },
          {
            "year": "18 Months",
            "rates": "6.88%",
            "tenure": 18,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "6.88%"
          },
          {
            "year": "24 Months",
            "rates": "6.93%",
            "tenure": 24,
            "default": false,
            "display": "2Y",
            "annualizedYield": "6.93%"
          },
          {
            "year": "36 Months",
            "rates": "7.12%",
            "tenure": 36,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.12%"
          },
          {
            "year": "50 Months",
            "rates": "7.12%",
            "tenure": 50,
            "default": false,
            "display": "4Y 2M",
            "annualizedYield": "7.12%"
          },
          {
            "year": "60 Months",
            "rates": "7.12%",
            "tenure": 60,
            "default": false,
            "display": "5Y",
            "annualizedYield": "7.12%"
          }
        ],
        "isSeniorCitizen": false
      },
      {
        "label": "Half Yearly",
        "default": true,
        "frequency": "HALF_YEARLY",
        "tenure_mapping": [
          {
            "year": "12 Month",
            "rates": "7.12%",
            "tenure": 12,
            "default": true,
            "display": "1 Y",
            "annualizedYield": "7.12%"
          },
          {
            "year": "18 Months",
            "rates": "7.36%",
            "tenure": 18,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.36%"
          },
          {
            "year": "24 Months",
            "rates": "7.41%",
            "tenure": 24,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.41%"
          },
          {
            "year": "36 Months",
            "rates": "7.61%",
            "tenure": 36,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.61%"
          },
          {
            "year": "50 Months",
            "rates": "7.61%",
            "tenure": 50,
            "default": false,
            "display": "4Y 2M",
            "annualizedYield": "7.61%"
          },
          {
            "year": "60 Months",
            "rates": "7.61%",
            "tenure": 60,
            "default": false,
            "display": "5Y",
            "annualizedYield": "7.61%"
          }
        ],
        "isSeniorCitizen": true
      },
      {
        "label": "Half Yearly",
        "default": true,
        "isFemale": true,
        "frequency": "HALF_YEARLY",
        "tenure_mapping": [
          {
            "year": "12 Month",
            "rates": "6.69%",
            "tenure": 12,
            "default": true,
            "display": "1 Y",
            "annualizedYield": "6.69%"
          },
          {
            "year": "18 Months",
            "rates": "6.93%",
            "tenure": 18,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "6.93%"
          },
          {
            "year": "24 Months",
            "rates": "6.98%",
            "tenure": 24,
            "default": false,
            "display": "2Y",
            "annualizedYield": "6.98%"
          },
          {
            "year": "36 Months",
            "rates": "7.17%",
            "tenure": 36,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.17%"
          },
          {
            "year": "50 Months",
            "rates": "7.17%",
            "tenure": 50,
            "default": false,
            "display": "4Y 2M",
            "annualizedYield": "7.17%"
          },
          {
            "year": "60 Months",
            "rates": "7.17%",
            "tenure": 60,
            "default": false,
            "display": "5Y",
            "annualizedYield": "7.17%"
          }
        ],
        "isSeniorCitizen": false
      },
      {
        "label": "Half Yearly",
        "default": true,
        "isFemale": true,
        "frequency": "HALF_YEARLY",
        "tenure_mapping": [
          {
            "year": "12 Month",
            "rates": "7.17%",
            "tenure": 12,
            "default": true,
            "display": "1 Y",
            "annualizedYield": "7.17%"
          },
          {
            "year": "18 Months",
            "rates": "7.41%",
            "tenure": 18,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.41%"
          },
          {
            "year": "24 Months",
            "rates": "7.46%",
            "tenure": 24,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.46%"
          },
          {
            "year": "36 Months",
            "rates": "7.65%",
            "tenure": 36,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.65%"
          },
          {
            "year": "50 Months",
            "rates": "7.65%",
            "tenure": 50,
            "default": false,
            "display": "4Y 2M",
            "annualizedYield": "7.65%"
          },
          {
            "year": "60 Months",
            "rates": "7.65%",
            "tenure": 60,
            "default": false,
            "display": "5Y",
            "annualizedYield": "7.65%"
          }
        ],
        "isSeniorCitizen": true
      },
      {
        "label": "Annually",
        "default": true,
        "frequency": "ANNUALY",
        "tenure_mapping": [
          {
            "year": "12 Month",
            "rates": "6.75%",
            "tenure": 12,
            "default": true,
            "display": "1 Y",
            "annualizedYield": "6.75%"
          },
          {
            "year": "18 Months",
            "rates": "7.00%",
            "tenure": 18,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.00%"
          },
          {
            "year": "24 Months",
            "rates": "7.05%",
            "tenure": 24,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.05%"
          },
          {
            "year": "36 Months",
            "rates": "7.25%",
            "tenure": 36,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.25%"
          },
          {
            "year": "50 Months",
            "rates": "7.25%",
            "tenure": 50,
            "default": false,
            "display": "4Y 2M",
            "annualizedYield": "7.25%"
          },
          {
            "year": "60 Months",
            "rates": "7.25%",
            "tenure": 60,
            "default": false,
            "display": "5Y",
            "annualizedYield": "7.25%"
          }
        ],
        "isSeniorCitizen": false
      },
      {
        "label": "Annually",
        "default": true,
        "frequency": "ANNUALY",
        "tenure_mapping": [
          {
            "year": "12 Month",
            "rates": "7.25%",
            "tenure": 12,
            "default": true,
            "display": "1 Y",
            "annualizedYield": "7.25%"
          },
          {
            "year": "18 Months",
            "rates": "7.50%",
            "tenure": 18,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.50%"
          },
          {
            "year": "24 Months",
            "rates": "7.55%",
            "tenure": 24,
            "default": false,
            "display": "2 Y",
            "annualizedYield": "7.55%"
          },
          {
            "year": "36 Months",
            "rates": "7.75%",
            "tenure": 36,
            "default": false,
            "display": "3 Y",
            "annualizedYield": "7.75%"
          },
          {
            "year": "50 Months",
            "rates": "7.75%",
            "tenure": 50,
            "default": false,
            "display": "4Y 2M",
            "annualizedYield": "7.75%"
          },
          {
            "year": "60 Months",
            "rates": "7.75%",
            "tenure": 60,
            "default": false,
            "display": "5 Y",
            "annualizedYield": "7.75%"
          }
        ],
        "isSeniorCitizen": true
      },
      {
        "label": "Annually",
        "default": true,
        "isFemale": true,
        "frequency": "ANNUALY",
        "tenure_mapping": [
          {
            "year": "12 Month",
            "rates": "6.80%",
            "tenure": 12,
            "default": true,
            "display": "1 Y",
            "annualizedYield": "6.80%"
          },
          {
            "year": "18 Months",
            "rates": "7.05%",
            "tenure": 18,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.05%"
          },
          {
            "year": "24 Months",
            "rates": "7.10%",
            "tenure": 24,
            "default": false,
            "display": "2 Y",
            "annualizedYield": "7.10%"
          },
          {
            "year": "36 Months",
            "rates": "7.30%",
            "tenure": 36,
            "default": false,
            "display": "3 Y",
            "annualizedYield": "7.30%"
          },
          {
            "year": "50 Months",
            "rates": "7.30%",
            "tenure": 50,
            "default": false,
            "display": "4Y 2M",
            "annualizedYield": "7.30%"
          },
          {
            "year": "60 Months",
            "rates": "7.30%",
            "tenure": 60,
            "default": false,
            "display": "5 Y",
            "annualizedYield": "7.30%"
          }
        ],
        "isSeniorCitizen": false
      },
      {
        "label": "Annually",
        "default": true,
        "isFemale": true,
        "frequency": "ANNUALY",
        "tenure_mapping": [
          {
            "year": "12 Month",
            "rates": "7.30%",
            "tenure": 12,
            "default": true,
            "display": "1 Y",
            "annualizedYield": "7.30%"
          },
          {
            "year": "18 Months",
            "rates": "7.55%",
            "tenure": 18,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.55%"
          },
          {
            "year": "24 Months",
            "rates": "7.60%",
            "tenure": 24,
            "default": false,
            "display": "2 Y",
            "annualizedYield": "7.60%"
          },
          {
            "year": "36 Months",
            "rates": "7.80%",
            "tenure": 36,
            "default": false,
            "display": "3 Y",
            "annualizedYield": "7.80%"
          },
          {
            "year": "50 Months",
            "rates": "7.80%",
            "tenure": 50,
            "default": false,
            "display": "4Y 2M",
            "annualizedYield": "7.80%"
          },
          {
            "year": "60 Months",
            "rates": "7.80%",
            "tenure": 60,
            "default": false,
            "display": "5 Y",
            "annualizedYield": "7.80%"
          }
        ],
        "isSeniorCitizen": true
      },
      {
        "label": "At Maturity",
        "default": true,
        "frequency": "CUMULATIVE",
        "tenure_mapping": [
          {
            "year": "12 Month",
            "rates": "6.90%",
            "tenure": 12,
            "default": true,
            "display": "1 Y",
            "annualizedYield": "6.75%"
          },
          {
            "year": "18 Months",
            "rates": "7.15%",
            "tenure": 18,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.13%"
          },
          {
            "year": "24 Months",
            "rates": "7.20%",
            "tenure": 24,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.30%"
          },
          {
            "year": "36 Months",
            "rates": "7.40%",
            "tenure": 36,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.79%"
          },
          {
            "year": "50 Months",
            "rates": "7.40%",
            "tenure": 50,
            "default": false,
            "display": "4Y 2M",
            "annualizedYield": "8.13%"
          },
          {
            "year": "60 Months",
            "rates": "7.40%",
            "tenure": 60,
            "default": false,
            "display": "5Y",
            "annualizedYield": "8.38%"
          }
        ],
        "isSeniorCitizen": false
      },
      {
        "label": "At Maturity",
        "default": true,
        "frequency": "CUMULATIVE",
        "tenure_mapping": [
          {
            "year": "12 Month",
            "rates": "7.40%",
            "tenure": 12,
            "default": true,
            "display": "1 Y",
            "annualizedYield": "7.25%"
          },
          {
            "year": "18 Months",
            "rates": "7.65%",
            "tenure": 18,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.63%"
          },
          {
            "year": "24 Months",
            "rates": "7.70%",
            "tenure": 24,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.83%"
          },
          {
            "year": "36 Months",
            "rates": "7.90%",
            "tenure": 36,
            "default": false,
            "display": "3Y",
            "annualizedYield": "8.37%"
          },
          {
            "year": "50 Months",
            "rates": "7.90%",
            "tenure": 50,
            "default": false,
            "display": "4Y 2M",
            "annualizedYield": "8.76%"
          },
          {
            "year": "60 Months",
            "rates": "7.90%",
            "tenure": 60,
            "default": false,
            "display": "5Y",
            "annualizedYield": "9.05%"
          }
        ],
        "isSeniorCitizen": true
      },
      {
        "label": "At Maturity",
        "default": true,
        "isFemale": true,
        "frequency": "CUMULATIVE",
        "tenure_mapping": [
          {
            "year": "12 Month",
            "rates": "6.95%",
            "tenure": 12,
            "default": true,
            "display": "1 Y",
            "annualizedYield": "6.80%"
          },
          {
            "year": "18 Months",
            "rates": "7.20%",
            "tenure": 18,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.17%"
          },
          {
            "year": "24 Months",
            "rates": "7.25%",
            "tenure": 24,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.35%"
          },
          {
            "year": "36 Months",
            "rates": "7.45%",
            "tenure": 36,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.85%"
          },
          {
            "year": "50 Months",
            "rates": "7.45%",
            "tenure": 50,
            "default": false,
            "display": "4Y 2M",
            "annualizedYield": "8.19%"
          },
          {
            "year": "60 Months",
            "rates": "7.45%",
            "tenure": 60,
            "default": false,
            "display": "5Y",
            "annualizedYield": "8.45%"
          }
        ],
        "isSeniorCitizen": false
      },
      {
        "label": "At Maturity",
        "default": true,
        "isFemale": true,
        "frequency": "CUMULATIVE",
        "tenure_mapping": [
          {
            "year": "12 Month",
            "rates": "7.45%",
            "tenure": 12,
            "default": true,
            "display": "1 Y",
            "annualizedYield": "7.30%"
          },
          {
            "year": "18 Months",
            "rates": "7.70%",
            "tenure": 18,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.69%"
          },
          {
            "year": "24 Months",
            "rates": "7.75%",
            "tenure": 24,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.89%"
          },
          {
            "year": "36 Months",
            "rates": "7.95%",
            "tenure": 36,
            "default": false,
            "display": "3Y",
            "annualizedYield": "8.42%"
          },
          {
            "year": "50 Months",
            "rates": "7.95%",
            "tenure": 50,
            "default": false,
            "display": "4Y 2M",
            "annualizedYield": "8.81%"
          },
          {
            "year": "60 Months",
            "rates": "7.95%",
            "tenure": 60,
            "default": false,
            "display": "5Y",
            "annualizedYield": "9.11%"
          }
        ],
        "isSeniorCitizen": true
      },
      {
        "label": "Monthly",
        "default": true,
        "frequency": "MONTHLY",
        "tenure_mapping": [
          {
            "year": "12 Month",
            "rates": "6.69%",
            "tenure": 12,
            "default": true,
            "display": "1 Y",
            "annualizedYield": "6.69%"
          },
          {
            "year": "18 Months",
            "rates": "6.93%",
            "tenure": 18,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "6.93%"
          },
          {
            "year": "24 Months",
            "rates": "6.97%",
            "tenure": 24,
            "default": false,
            "display": "2Y",
            "annualizedYield": "6.97%"
          },
          {
            "year": "36 Months",
            "rates": "7.16%",
            "tenure": 36,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.16%"
          },
          {
            "year": "50 Months",
            "rates": "7.16%",
            "tenure": 50,
            "default": false,
            "display": "4Y 2M",
            "annualizedYield": "7.16%"
          },
          {
            "year": "60 Months",
            "rates": "7.16%",
            "tenure": 60,
            "default": false,
            "display": "5Y",
            "annualizedYield": "7.16%"
          }
        ],
        "isSeniorCitizen": false
      },
      {
        "label": "Monthly",
        "default": true,
        "frequency": "MONTHLY",
        "tenure_mapping": [
          {
            "year": "12 Month",
            "rates": "7.16%",
            "tenure": 12,
            "default": true,
            "display": "1 Y",
            "annualizedYield": "7.16%"
          },
          {
            "year": "18 Months",
            "rates": "7.39%",
            "tenure": 18,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.39%"
          },
          {
            "year": "24 Months",
            "rates": "7.44%",
            "tenure": 24,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.44%"
          },
          {
            "year": "36 Months",
            "rates": "7.63%",
            "tenure": 36,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.63%"
          },
          {
            "year": "50 Months",
            "rates": "7.63%",
            "tenure": 50,
            "default": false,
            "display": "4Y 2M",
            "annualizedYield": "7.63%"
          },
          {
            "year": "60 Months",
            "rates": "7.63%",
            "tenure": 60,
            "default": false,
            "display": "5Y",
            "annualizedYield": "7.63%"
          }
        ],
        "isSeniorCitizen": true
      },
      {
        "label": "Monthly",
        "default": true,
        "isFemale": true,
        "frequency": "MONTHLY",
        "tenure_mapping": [
          {
            "year": "12 Month",
            "rates": "6.74%",
            "tenure": 12,
            "default": true,
            "display": "1 Y",
            "annualizedYield": "6.74%"
          },
          {
            "year": "18 Months",
            "rates": "6.97%",
            "tenure": 18,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "6.97%"
          },
          {
            "year": "24 Months",
            "rates": "7.02%",
            "tenure": 24,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.02%"
          },
          {
            "year": "36 Months",
            "rates": "7.21%",
            "tenure": 36,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.21%"
          },
          {
            "year": "50 Months",
            "rates": "7.21%",
            "tenure": 50,
            "default": false,
            "display": "4Y 2M",
            "annualizedYield": "7.21%"
          },
          {
            "year": "60 Months",
            "rates": "7.21%",
            "tenure": 60,
            "default": false,
            "display": "5Y",
            "annualizedYield": "7.21%"
          }
        ],
        "isSeniorCitizen": false
      },
      {
        "label": "Monthly",
        "default": true,
        "isFemale": true,
        "frequency": "MONTHLY",
        "tenure_mapping": [
          {
            "year": "12 Month",
            "rates": "7.21%",
            "tenure": 12,
            "default": true,
            "display": "1 Y",
            "annualizedYield": "7.21%"
          },
          {
            "year": "18 Months",
            "rates": "7.44%",
            "tenure": 18,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.44%"
          },
          {
            "year": "24 Months",
            "rates": "7.49%",
            "tenure": 24,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.49%"
          },
          {
            "year": "36 Months",
            "rates": "7.67%",
            "tenure": 36,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.67%"
          },
          {
            "year": "50 Months",
            "rates": "7.67%",
            "tenure": 50,
            "default": false,
            "display": "4Y 2M",
            "annualizedYield": "7.67%"
          },
          {
            "year": "60 Months",
            "rates": "7.67%",
            "tenure": 60,
            "default": false,
            "display": "5Y",
            "annualizedYield": "7.67%"
          }
        ],
        "isSeniorCitizen": true
      },
      {
        "label": "Quarterly",
        "default": true,
        "frequency": "QUARTERLY",
        "tenure_mapping": [
          {
            "year": "12 Month",
            "rates": "6.73%",
            "tenure": 12,
            "default": true,
            "display": "1 Y",
            "annualizedYield": "6.73%"
          },
          {
            "year": "18 Months",
            "rates": "6.97%",
            "tenure": 18,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "6.97%"
          },
          {
            "year": "24 Months",
            "rates": "7.01%",
            "tenure": 24,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.01%"
          },
          {
            "year": "36 Months",
            "rates": "7.20%",
            "tenure": 36,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.20%"
          },
          {
            "year": "50 Months",
            "rates": "7.20%",
            "tenure": 50,
            "default": false,
            "display": "4Y 2M",
            "annualizedYield": "7.20%"
          },
          {
            "year": "60 Months",
            "rates": "7.20%",
            "tenure": 60,
            "default": false,
            "display": "5Y",
            "annualizedYield": "7.20%"
          }
        ],
        "isSeniorCitizen": false
      },
      {
        "label": "Quarterly",
        "default": true,
        "frequency": "QUARTERLY",
        "tenure_mapping": [
          {
            "year": "12 Month",
            "rates": "7.20%",
            "tenure": 12,
            "default": true,
            "display": "1 Y",
            "annualizedYield": "7.20%"
          },
          {
            "year": "18 Months",
            "rates": "7.44%",
            "tenure": 18,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.44%"
          },
          {
            "year": "24 Months",
            "rates": "7.49%",
            "tenure": 24,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.49%"
          },
          {
            "year": "36 Months",
            "rates": "7.68%",
            "tenure": 36,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.68%"
          },
          {
            "year": "50 Months",
            "rates": "7.68%",
            "tenure": 50,
            "default": false,
            "display": "4Y 2M",
            "annualizedYield": "7.68%"
          },
          {
            "year": "60 Months",
            "rates": "7.68%",
            "tenure": 60,
            "default": false,
            "display": "5Y",
            "annualizedYield": "7.68%"
          }
        ],
        "isSeniorCitizen": true
      },
      {
        "label": "Quarterly",
        "default": true,
        "isFemale": true,
        "frequency": "QUARTERLY",
        "tenure_mapping": [
          {
            "year": "12 Month",
            "rates": "6.78%",
            "tenure": 12,
            "default": true,
            "display": "1 Y",
            "annualizedYield": "6.78%"
          },
          {
            "year": "18 Months",
            "rates": "7.01%",
            "tenure": 18,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.01%"
          },
          {
            "year": "24 Months",
            "rates": "7.06%",
            "tenure": 24,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.06%"
          },
          {
            "year": "36 Months",
            "rates": "7.25%",
            "tenure": 36,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.25%"
          },
          {
            "year": "50 Months",
            "rates": "7.25%",
            "tenure": 50,
            "default": false,
            "display": "4Y 2M",
            "annualizedYield": "7.25%"
          },
          {
            "year": "60 Months",
            "rates": "7.25%",
            "tenure": 60,
            "default": false,
            "display": "5Y",
            "annualizedYield": "7.25%"
          }
        ],
        "isSeniorCitizen": false
      },
      {
        "label": "Quarterly",
        "default": true,
        "isFemale": true,
        "frequency": "QUARTERLY",
        "tenure_mapping": [
          {
            "year": "12 Month",
            "rates": "7.25%",
            "tenure": 12,
            "default": true,
            "display": "1 Y",
            "annualizedYield": "7.25%"
          },
          {
            "year": "18 Months",
            "rates": "7.49%",
            "tenure": 18,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.49%"
          },
          {
            "year": "24 Months",
            "rates": "7.53%",
            "tenure": 24,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.53%"
          },
          {
            "year": "36 Months",
            "rates": "7.72%",
            "tenure": 36,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.72%"
          },
          {
            "year": "50 Months",
            "rates": "7.72%",
            "tenure": 50,
            "default": false,
            "display": "4Y 2M",
            "annualizedYield": "7.72%"
          },
          {
            "year": "60 Months",
            "rates": "7.72%",
            "tenure": 60,
            "default": false,
            "display": "5Y",
            "annualizedYield": "7.72%"
          }
        ],
        "isSeniorCitizen": true
      },
      {
        "label": "Half Yearly",
        "default": true,
        "frequency": "HALF_YEARLY",
        "tenure_mapping": [
          {
            "year": "12 Month",
            "rates": "6.78%",
            "tenure": 12,
            "default": true,
            "display": "1 Y",
            "annualizedYield": "6.78%"
          },
          {
            "year": "18 Months",
            "rates": "7.03%",
            "tenure": 18,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.03%"
          },
          {
            "year": "24 Months",
            "rates": "7.07%",
            "tenure": 24,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.07%"
          },
          {
            "year": "36 Months",
            "rates": "7.27%",
            "tenure": 36,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.27%"
          },
          {
            "year": "50 Months",
            "rates": "7.27%",
            "tenure": 50,
            "default": false,
            "display": "4Y 2M",
            "annualizedYield": "7.27%"
          },
          {
            "year": "60 Months",
            "rates": "7.27%",
            "tenure": 60,
            "default": false,
            "display": "5Y",
            "annualizedYield": "7.27%"
          }
        ],
        "isSeniorCitizen": false
      },
      {
        "label": "Half Yearly",
        "default": true,
        "frequency": "HALF_YEARLY",
        "tenure_mapping": [
          {
            "year": "12 Month",
            "rates": "7.27%",
            "tenure": 12,
            "default": true,
            "display": "1 Y",
            "annualizedYield": "7.27%"
          },
          {
            "year": "18 Months",
            "rates": "7.51%",
            "tenure": 18,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.51%"
          },
          {
            "year": "24 Months",
            "rates": "7.56%",
            "tenure": 24,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.56%"
          },
          {
            "year": "36 Months",
            "rates": "7.75%",
            "tenure": 36,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.75%"
          },
          {
            "year": "50 Months",
            "rates": "7.75%",
            "tenure": 50,
            "default": false,
            "display": "4Y 2M",
            "annualizedYield": "7.75%"
          },
          {
            "year": "60 Months",
            "rates": "7.75%",
            "tenure": 60,
            "default": false,
            "display": "5Y",
            "annualizedYield": "7.75%"
          }
        ],
        "isSeniorCitizen": true
      },
      {
        "label": "Half Yearly",
        "default": true,
        "isFemale": true,
        "frequency": "HALF_YEARLY",
        "tenure_mapping": [
          {
            "year": "12 Month",
            "rates": "6.83%",
            "tenure": 12,
            "default": true,
            "display": "1 Y",
            "annualizedYield": "6.83%"
          },
          {
            "year": "18 Months",
            "rates": "7.07%",
            "tenure": 18,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.07%"
          },
          {
            "year": "24 Months",
            "rates": "7.12%",
            "tenure": 24,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.12%"
          },
          {
            "year": "36 Months",
            "rates": "7.32%",
            "tenure": 36,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.32%"
          },
          {
            "year": "50 Months",
            "rates": "7.32%",
            "tenure": 50,
            "default": false,
            "display": "4Y 2M",
            "annualizedYield": "7.32%"
          },
          {
            "year": "60 Months",
            "rates": "7.32%",
            "tenure": 60,
            "default": false,
            "display": "5Y",
            "annualizedYield": "7.32%"
          }
        ],
        "isSeniorCitizen": false
      },
      {
        "label": "Half Yearly",
        "default": true,
        "isFemale": true,
        "frequency": "HALF_YEARLY",
        "tenure_mapping": [
          {
            "year": "12 Month",
            "rates": "7.32%",
            "tenure": 12,
            "default": true,
            "display": "1 Y",
            "annualizedYield": "7.32%"
          },
          {
            "year": "18 Months",
            "rates": "7.56%",
            "tenure": 18,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.56%"
          },
          {
            "year": "24 Months",
            "rates": "7.61%",
            "tenure": 24,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.61%"
          },
          {
            "year": "36 Months",
            "rates": "7.80%",
            "tenure": 36,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.80%"
          },
          {
            "year": "50 Months",
            "rates": "7.80%",
            "tenure": 50,
            "default": false,
            "display": "4Y 2M",
            "annualizedYield": "7.80%"
          },
          {
            "year": "60 Months",
            "rates": "7.80%",
            "tenure": 60,
            "default": false,
            "display": "5Y",
            "annualizedYield": "7.80%"
          }
        ],
        "isSeniorCitizen": true
      },
      {
        "label": "Annually",
        "default": true,
        "frequency": "ANNUALY",
        "tenure_mapping": [
          {
            "year": "12 Month",
            "rates": "6.90%",
            "tenure": 12,
            "default": true,
            "display": "1 Y",
            "annualizedYield": "6.90%"
          },
          {
            "year": "18 Months",
            "rates": "7.15%",
            "tenure": 18,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.15%"
          },
          {
            "year": "24 Months",
            "rates": "7.20%",
            "tenure": 24,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.20%"
          },
          {
            "year": "36 Months",
            "rates": "7.40%",
            "tenure": 36,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.40%"
          },
          {
            "year": "50 Months",
            "rates": "7.40%",
            "tenure": 50,
            "default": false,
            "display": "4Y 2M",
            "annualizedYield": "7.40%"
          },
          {
            "year": "60 Months",
            "rates": "7.40%",
            "tenure": 60,
            "default": false,
            "display": "5Y",
            "annualizedYield": "7.40%"
          }
        ],
        "isSeniorCitizen": false
      },
      {
        "label": "Annually",
        "default": true,
        "frequency": "ANNUALY",
        "tenure_mapping": [
          {
            "year": "12 Month",
            "rates": "7.40%",
            "tenure": 12,
            "default": true,
            "display": "1 Y",
            "annualizedYield": "7.40%"
          },
          {
            "year": "18 Months",
            "rates": "7.65%",
            "tenure": 18,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.65%"
          },
          {
            "year": "24 Months",
            "rates": "7.70%",
            "tenure": 24,
            "default": false,
            "display": "2 Y",
            "annualizedYield": "7.70%"
          },
          {
            "year": "36 Months",
            "rates": "7.90%",
            "tenure": 36,
            "default": false,
            "display": "3 Y",
            "annualizedYield": "7.90%"
          },
          {
            "year": "50 Months",
            "rates": "7.90%",
            "tenure": 50,
            "default": false,
            "display": "4Y 2M",
            "annualizedYield": "7.90%"
          },
          {
            "year": "60 Months",
            "rates": "7.90%",
            "tenure": 60,
            "default": false,
            "display": "5 Y",
            "annualizedYield": "7.90%"
          }
        ],
        "isSeniorCitizen": true
      },
      {
        "label": "Annually",
        "default": true,
        "isFemale": true,
        "frequency": "ANNUALY",
        "tenure_mapping": [
          {
            "year": "12 Month",
            "rates": "6.95%",
            "tenure": 12,
            "default": true,
            "display": "1 Y",
            "annualizedYield": "6.95%"
          },
          {
            "year": "18 Months",
            "rates": "7.20%",
            "tenure": 18,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.20%"
          },
          {
            "year": "24 Months",
            "rates": "7.25%",
            "tenure": 24,
            "default": false,
            "display": "2 Y",
            "annualizedYield": "7.25%"
          },
          {
            "year": "36 Months",
            "rates": "7.45%",
            "tenure": 36,
            "default": false,
            "display": "3 Y",
            "annualizedYield": "7.45%"
          },
          {
            "year": "50 Months",
            "rates": "7.45%",
            "tenure": 50,
            "default": false,
            "display": "4Y 2M",
            "annualizedYield": "7.45%"
          },
          {
            "year": "60 Months",
            "rates": "7.45%",
            "tenure": 60,
            "default": false,
            "display": "5 Y",
            "annualizedYield": "7.45%"
          }
        ],
        "isSeniorCitizen": false
      },
      {
        "label": "Annually",
        "default": true,
        "isFemale": true,
        "frequency": "ANNUALY",
        "tenure_mapping": [
          {
            "year": "12 Month",
            "rates": "7.45%",
            "tenure": 12,
            "default": true,
            "display": "1 Y",
            "annualizedYield": "7.45%"
          },
          {
            "year": "18 Months",
            "rates": "7.70%",
            "tenure": 18,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.70%"
          },
          {
            "year": "24 Months",
            "rates": "7.75%",
            "tenure": 24,
            "default": false,
            "display": "2 Y",
            "annualizedYield": "7.75%"
          },
          {
            "year": "36 Months",
            "rates": "7.95%",
            "tenure": 36,
            "default": false,
            "display": "3 Y",
            "annualizedYield": "7.95%"
          },
          {
            "year": "50 Months",
            "rates": "7.95%",
            "tenure": 50,
            "default": false,
            "display": "4Y 2M",
            "annualizedYield": "7.95%"
          },
          {
            "year": "60 Months",
            "rates": "7.95%",
            "tenure": 60,
            "default": false,
            "display": "5 Y",
            "annualizedYield": "7.95%"
          }
        ],
        "isSeniorCitizen": true
      }
    ],
    "logo": "https://www.shriramfinance.in/assets/images/logo.png",
    "senior_citizen_benefit": "Individuals above the age of 60 are eligible to receive an extra 0.50% (over and above the standard rate).",
    "premature_withdrawal": "Withdraw your FD anytime after 3 months lock-in period",
    "taxability": "Taxable as per your Income Tax Slab. TDS applicable if interest exceeds ₹40,000 (₹50,000 for Senior Citizens)."
  },
  {
    "id": "unity_sfb",
    "name": "Unity Small Finance Bank",
    "minAmount": 1000,
    "maxAmount": 19999999,
    "type": "BANK",
    "rates_range": "4.5% - 9.1%",
    "tenures_range": "7 Days - 60 Months",
    "ratings": [
      {
        "text": "CRISIL AAA (Stable)",
        "color": "#333074",
        "textColor": "#FFFFFF"
      },
      {
        "text": "ICRA AAA (Stable)",
        "color": "#333074",
        "textColor": "#FFFFFF"
      }
    ],
    "about": "Trusted financial service provider regulated by the Reserve Bank of India (RBI).",
    "keyPoints": [
      "Highest Interest Rates",
      "DICGC Insured (for Banks)",
      "No Hidden Charges"
    ],
    "faqs": [
      {
        "title": "Is my investment in Unity Small Finance Bank safe?",
        "description": "Yes, investments are highly secure. Bank deposits are insured by DICGC up to ₹5 Lakhs per depositor, and NBFC deposits carry top ratings like CRISIL AAA/Stable."
      },
      {
        "title": "Can I make a premature withdrawal?",
        "description": "Premature withdrawal is permitted after the minimum lock-in period (7 days for banks, 3 months for NBFCs). A minor penalty on the interest rate may apply."
      }
    ],
    "tenure_mappings": [
      {
        "label": "At Maturity",
        "default": true,
        "frequency": "CUMULATIVE",
        "tenure_mapping": [
          {
            "year": "7D",
            "rates": "4.00%",
            "tenure": 7,
            "display": "7D",
            "annualizedYield": "4.00%"
          },
          {
            "year": "3M",
            "rates": "5.00%",
            "tenure": 90,
            "display": "3M",
            "annualizedYield": "5.00%"
          },
          {
            "year": "6M 1D",
            "rates": "6.25%",
            "tenure": 181,
            "display": "6M 1D",
            "annualizedYield": "6.30%"
          },
          {
            "year": "1Y",
            "rates": "7.50%",
            "tenure": 365,
            "display": "1Y",
            "annualizedYield": "7.71%"
          },
          {
            "year": "1Y 6M",
            "rates": "6.75%",
            "tenure": 547,
            "display": "1Y 6M",
            "annualizedYield": "7.04%"
          },
          {
            "year": "501D",
            "rates": "6.75%",
            "tenure": 501,
            "display": "501D",
            "annualizedYield": "7.01%"
          },
          {
            "year": "2Y",
            "rates": "6.75%",
            "tenure": 730,
            "display": "2Y",
            "annualizedYield": "7.16%"
          },
          {
            "year": "2Y 6M",
            "rates": "6.75%",
            "tenure": 913,
            "display": "2Y 6M",
            "annualizedYield": "7.29%"
          },
          {
            "year": "3Y",
            "rates": "6.75%",
            "tenure": 1095,
            "display": "3Y",
            "annualizedYield": "7.41%"
          },
          {
            "year": "4Y",
            "rates": "6.75%",
            "tenure": 1460,
            "display": "4Y",
            "annualizedYield": "7.68%"
          },
          {
            "year": "5Y",
            "rates": "6.75%",
            "tenure": 1825,
            "default": true,
            "display": "5Y",
            "annualizedYield": "7.95%"
          }
        ],
        "isSeniorCitizen": false
      },
      {
        "label": "At Maturity",
        "default": true,
        "frequency": "CUMULATIVE",
        "tenure_mapping": [
          {
            "year": "7D",
            "rates": "4.00%",
            "tenure": 7,
            "display": "7D",
            "annualizedYield": "4.00%"
          },
          {
            "year": "3M",
            "rates": "5.50%",
            "tenure": 90,
            "display": "3M",
            "annualizedYield": "5.50%"
          },
          {
            "year": "6M 1D",
            "rates": "6.75%",
            "tenure": 181,
            "display": "6M 1D",
            "annualizedYield": "6.81%"
          },
          {
            "year": "1Y",
            "rates": "8.00%",
            "tenure": 365,
            "display": "1Y",
            "annualizedYield": "8.24%"
          },
          {
            "year": "1Y 6M",
            "rates": "7.25%",
            "tenure": 547,
            "display": "1Y 6M",
            "annualizedYield": "7.59%"
          },
          {
            "year": "501D",
            "rates": "7.25%",
            "tenure": 501,
            "display": "501D",
            "annualizedYield": "7.55%"
          },
          {
            "year": "2Y",
            "rates": "7.25%",
            "tenure": 730,
            "display": "2Y",
            "annualizedYield": "7.73%"
          },
          {
            "year": "2Y 6M",
            "rates": "7.25%",
            "tenure": 913,
            "display": "2Y 6M",
            "annualizedYield": "7.87%"
          },
          {
            "year": "3Y",
            "rates": "7.25%",
            "tenure": 1095,
            "display": "3Y",
            "annualizedYield": "8.02%"
          },
          {
            "year": "4Y",
            "rates": "7.25%",
            "tenure": 1460,
            "display": "4Y",
            "annualizedYield": "8.32%"
          },
          {
            "year": "5Y",
            "rates": "7.25%",
            "tenure": 1825,
            "default": true,
            "display": "5Y",
            "annualizedYield": "8.65%"
          }
        ],
        "isSeniorCitizen": true
      },
      {
        "label": "Monthly",
        "default": true,
        "frequency": "MONTHLY",
        "tenure_mapping": [
          {
            "year": "6M 1D",
            "rates": "6.25%",
            "tenure": 181,
            "display": "6M 1D",
            "annualizedYield": "6.30%"
          },
          {
            "year": "1Y",
            "rates": "7.50%",
            "tenure": 365,
            "display": "1Y",
            "annualizedYield": "7.71%"
          },
          {
            "year": "1Y 6M",
            "rates": "6.75%",
            "tenure": 547,
            "display": "1Y 6M",
            "annualizedYield": "7.04%"
          },
          {
            "year": "501D",
            "rates": "6.75%",
            "tenure": 501,
            "display": "501D",
            "annualizedYield": "7.01%"
          },
          {
            "year": "2Y",
            "rates": "6.75%",
            "tenure": 730,
            "display": "2Y",
            "annualizedYield": "7.16%"
          },
          {
            "year": "2Y 6M",
            "rates": "6.75%",
            "tenure": 913,
            "display": "2Y 6M",
            "annualizedYield": "7.29%"
          },
          {
            "year": "3Y",
            "rates": "6.75%",
            "tenure": 1095,
            "display": "3Y",
            "annualizedYield": "7.41%"
          },
          {
            "year": "4Y",
            "rates": "6.75%",
            "tenure": 1460,
            "display": "4Y",
            "annualizedYield": "7.68%"
          },
          {
            "year": "5Y",
            "rates": "6.75%",
            "tenure": 1825,
            "default": true,
            "display": "5Y",
            "annualizedYield": "7.95%"
          }
        ],
        "isSeniorCitizen": false
      },
      {
        "label": "Monthly",
        "default": true,
        "frequency": "MONTHLY",
        "tenure_mapping": [
          {
            "year": "6M 1D",
            "rates": "6.75%",
            "tenure": 181,
            "display": "6M 1D",
            "annualizedYield": "6.81%"
          },
          {
            "year": "1Y",
            "rates": "8.00%",
            "tenure": 365,
            "display": "1Y",
            "annualizedYield": "8.24%"
          },
          {
            "year": "1Y 6M",
            "rates": "7.25%",
            "tenure": 547,
            "display": "1Y 6M",
            "annualizedYield": "7.59%"
          },
          {
            "year": "501D",
            "rates": "7.25%",
            "tenure": 501,
            "display": "501D",
            "annualizedYield": "7.55%"
          },
          {
            "year": "2Y",
            "rates": "7.25%",
            "tenure": 730,
            "display": "2Y",
            "annualizedYield": "7.73%"
          },
          {
            "year": "2Y 6M",
            "rates": "7.25%",
            "tenure": 913,
            "display": "2Y 6M",
            "annualizedYield": "7.87%"
          },
          {
            "year": "3Y",
            "rates": "7.25%",
            "tenure": 1095,
            "display": "3Y",
            "annualizedYield": "8.02%"
          },
          {
            "year": "4Y",
            "rates": "7.25%",
            "tenure": 1460,
            "display": "4Y",
            "annualizedYield": "8.32%"
          },
          {
            "year": "5Y",
            "rates": "7.25%",
            "tenure": 1825,
            "default": true,
            "display": "5Y",
            "annualizedYield": "8.65%"
          }
        ],
        "isSeniorCitizen": true
      },
      {
        "label": "Quarterly",
        "default": true,
        "frequency": "QUARTERLY",
        "tenure_mapping": [
          {
            "year": "6M 1D",
            "rates": "6.25%",
            "tenure": 181,
            "display": "6M 1D",
            "annualizedYield": "6.30%"
          },
          {
            "year": "1Y",
            "rates": "7.50%",
            "tenure": 365,
            "display": "1Y",
            "annualizedYield": "7.71%"
          },
          {
            "year": "1Y 6M",
            "rates": "6.75%",
            "tenure": 547,
            "display": "1Y 6M",
            "annualizedYield": "7.04%"
          },
          {
            "year": "501D",
            "rates": "6.75%",
            "tenure": 501,
            "display": "501D",
            "annualizedYield": "7.01%"
          },
          {
            "year": "2Y",
            "rates": "6.75%",
            "tenure": 730,
            "display": "2Y",
            "annualizedYield": "7.16%"
          },
          {
            "year": "2Y 6M",
            "rates": "6.75%",
            "tenure": 913,
            "display": "2Y 6M",
            "annualizedYield": "7.29%"
          },
          {
            "year": "3Y",
            "rates": "6.75%",
            "tenure": 1095,
            "display": "3Y",
            "annualizedYield": "7.41%"
          },
          {
            "year": "4Y",
            "rates": "6.75%",
            "tenure": 1460,
            "display": "4Y",
            "annualizedYield": "7.68%"
          },
          {
            "year": "5Y",
            "rates": "6.75%",
            "tenure": 1825,
            "default": true,
            "display": "5Y",
            "annualizedYield": "7.95%"
          }
        ],
        "isSeniorCitizen": false
      },
      {
        "label": "Quarterly",
        "default": true,
        "frequency": "QUARTERLY",
        "tenure_mapping": [
          {
            "year": "6M 1D",
            "rates": "6.75%",
            "tenure": 181,
            "display": "6M 1D",
            "annualizedYield": "6.81%"
          },
          {
            "year": "1Y",
            "rates": "8.00%",
            "tenure": 365,
            "display": "1Y",
            "annualizedYield": "8.24%"
          },
          {
            "year": "1Y 6M",
            "rates": "7.25%",
            "tenure": 547,
            "display": "1Y 6M",
            "annualizedYield": "7.59%"
          },
          {
            "year": "501D",
            "rates": "7.25%",
            "tenure": 501,
            "display": "501D",
            "annualizedYield": "7.55%"
          },
          {
            "year": "2Y",
            "rates": "7.25%",
            "tenure": 730,
            "display": "2Y",
            "annualizedYield": "7.73%"
          },
          {
            "year": "2Y 6M",
            "rates": "7.25%",
            "tenure": 913,
            "display": "2Y 6M",
            "annualizedYield": "7.87%"
          },
          {
            "year": "3Y",
            "rates": "7.25%",
            "tenure": 1095,
            "display": "3Y",
            "annualizedYield": "8.02%"
          },
          {
            "year": "4Y",
            "rates": "7.25%",
            "tenure": 1460,
            "display": "4Y",
            "annualizedYield": "8.32%"
          },
          {
            "year": "5Y",
            "rates": "7.25%",
            "tenure": 1825,
            "default": true,
            "display": "5Y",
            "annualizedYield": "8.65%"
          }
        ],
        "isSeniorCitizen": true
      }
    ],
    "logo": "https://www.unitybank.co.in/images/logo.png",
    "senior_citizen_benefit": "Extra 0.50% p.a. for Senior Citizens",
    "premature_withdrawal": "Withdraw anytime after lock-in period",
    "taxability": "Taxable as per your Income Tax Slab. TDS applicable if interest exceeds ₹40,000 (₹50,000 for Senior Citizens)."
  },
  {
    "id": "hdfc_bank",
    "name": "HDFC Bank",
    "minAmount": 5000,
    "maxAmount": 20000000,
    "type": "BANK",
    "rates_range": "3.00% - 7.40%",
    "tenures_range": "7 Days - 120 Months",
    "ratings": [
      {
        "text": "CRISIL: AAA (Stable)",
        "color": "#1a5276",
        "textColor": "#FFFFFF"
      },
      {
        "text": "ICRA: AAA (Stable)",
        "color": "#1a5276",
        "textColor": "#FFFFFF"
      }
    ],
    "about": "HDFC Bank is India's largest private sector bank by market capitalisation, formed after the merger of HDFC Ltd with HDFC Bank in July 2023. It offers a wide range of banking and financial services to over 93 million customers across 8,000+ branches nationwide.",
    "keyPoints": [
      "India's Largest Private Sector Bank",
      "DICGC Insured up to ₹5 Lakhs",
      "Seamless Online FD Booking"
    ],
    "faqs": [
      {
        "title": "What is the minimum amount to open an HDFC Bank FD?",
        "description": "The minimum amount required to open a Fixed Deposit with HDFC Bank is ₹5,000 for regular FDs."
      },
      {
        "title": "Does HDFC Bank offer higher rates for senior citizens?",
        "description": "Yes, HDFC Bank offers an additional 0.50% p.a. on FD interest rates for senior citizens (aged 60 years and above) across all tenures."
      },
      {
        "title": "Can I break my HDFC Bank FD prematurely?",
        "description": "Yes, premature withdrawal is allowed. A penalty of 1% on the applicable interest rate is charged for premature closure of the FD."
      },
      {
        "title": "Is TDS deducted on HDFC Bank FD interest?",
        "description": "Yes, TDS is deducted if the total interest earned in a financial year exceeds ₹40,000 (₹50,000 for senior citizens). You can submit Form 15G/15H to avoid TDS."
      },
      {
        "title": "Does HDFC Bank offer a Tax Saver FD?",
        "description": "Yes, HDFC Bank offers a 5-year Tax Saver FD under Section 80C of the Income Tax Act, with a maximum deduction of ₹1.5 Lakhs per financial year."
      }
    ],
    "tenure_mappings": [
      {
        "label": "Monthly",
        "default": true,
        "frequency": "MONTHLY",
        "tenure_mapping": [
          {
            "year": "7 Days",
            "rates": "3.00%",
            "tenure": 7,
            "default": false,
            "display": "7D",
            "annualizedYield": "3.00%"
          },
          {
            "year": "30 Days",
            "rates": "3.50%",
            "tenure": 30,
            "default": false,
            "display": "30D",
            "annualizedYield": "3.50%"
          },
          {
            "year": "90 Days",
            "rates": "4.50%",
            "tenure": 90,
            "default": false,
            "display": "90D",
            "annualizedYield": "4.50%"
          },
          {
            "year": "6 Months",
            "rates": "5.75%",
            "tenure": 180,
            "default": true,
            "display": "6M",
            "annualizedYield": "5.75%"
          },
          {
            "year": "1 Year",
            "rates": "6.60%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "6.60%"
          },
          {
            "max": true,
            "year": "1 Year 6 Months",
            "rates": "7.40%",
            "tenure": 549,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.40%"
          },
          {
            "year": "2 Years",
            "rates": "7.00%",
            "tenure": 730,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.00%"
          },
          {
            "year": "3 Years",
            "rates": "7.00%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.00%"
          },
          {
            "year": "5 Years",
            "rates": "7.00%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "7.00%",
            "taxSaver": true
          },
          {
            "year": "10 Years",
            "rates": "6.50%",
            "tenure": 3650,
            "default": false,
            "display": "10Y",
            "annualizedYield": "6.50%"
          }
        ],
        "isSeniorCitizen": false
      },
      {
        "label": "Monthly",
        "default": true,
        "frequency": "MONTHLY",
        "tenure_mapping": [
          {
            "year": "7 Days",
            "rates": "3.50%",
            "tenure": 7,
            "default": false,
            "display": "7D",
            "annualizedYield": "3.50%"
          },
          {
            "year": "30 Days",
            "rates": "4.00%",
            "tenure": 30,
            "default": false,
            "display": "30D",
            "annualizedYield": "4.00%"
          },
          {
            "year": "90 Days",
            "rates": "5.00%",
            "tenure": 90,
            "default": false,
            "display": "90D",
            "annualizedYield": "5.00%"
          },
          {
            "year": "6 Months",
            "rates": "6.25%",
            "tenure": 180,
            "default": true,
            "display": "6M",
            "annualizedYield": "6.25%"
          },
          {
            "year": "1 Year",
            "rates": "7.10%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "7.10%"
          },
          {
            "max": true,
            "year": "1 Year 6 Months",
            "rates": "7.90%",
            "tenure": 549,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.90%"
          },
          {
            "year": "2 Years",
            "rates": "7.50%",
            "tenure": 730,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.50%"
          },
          {
            "year": "3 Years",
            "rates": "7.50%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.50%"
          },
          {
            "year": "5 Years",
            "rates": "7.50%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "7.50%",
            "taxSaver": true
          },
          {
            "year": "10 Years",
            "rates": "7.00%",
            "tenure": 3650,
            "default": false,
            "display": "10Y",
            "annualizedYield": "7.00%"
          }
        ],
        "isSeniorCitizen": true
      },
      {
        "label": "Quarterly",
        "default": true,
        "frequency": "QUARTERLY",
        "tenure_mapping": [
          {
            "year": "7 Days",
            "rates": "3.00%",
            "tenure": 7,
            "default": false,
            "display": "7D",
            "annualizedYield": "3.00%"
          },
          {
            "year": "30 Days",
            "rates": "3.50%",
            "tenure": 30,
            "default": false,
            "display": "30D",
            "annualizedYield": "3.50%"
          },
          {
            "year": "90 Days",
            "rates": "4.50%",
            "tenure": 90,
            "default": false,
            "display": "90D",
            "annualizedYield": "4.50%"
          },
          {
            "year": "6 Months",
            "rates": "5.75%",
            "tenure": 180,
            "default": true,
            "display": "6M",
            "annualizedYield": "5.75%"
          },
          {
            "year": "1 Year",
            "rates": "6.60%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "6.60%"
          },
          {
            "max": true,
            "year": "1 Year 6 Months",
            "rates": "7.40%",
            "tenure": 549,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.40%"
          },
          {
            "year": "2 Years",
            "rates": "7.00%",
            "tenure": 730,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.00%"
          },
          {
            "year": "3 Years",
            "rates": "7.00%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.00%"
          },
          {
            "year": "5 Years",
            "rates": "7.00%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "7.00%",
            "taxSaver": true
          },
          {
            "year": "10 Years",
            "rates": "6.50%",
            "tenure": 3650,
            "default": false,
            "display": "10Y",
            "annualizedYield": "6.50%"
          }
        ],
        "isSeniorCitizen": false
      },
      {
        "label": "Quarterly",
        "default": true,
        "frequency": "QUARTERLY",
        "tenure_mapping": [
          {
            "year": "7 Days",
            "rates": "3.50%",
            "tenure": 7,
            "default": false,
            "display": "7D",
            "annualizedYield": "3.50%"
          },
          {
            "year": "30 Days",
            "rates": "4.00%",
            "tenure": 30,
            "default": false,
            "display": "30D",
            "annualizedYield": "4.00%"
          },
          {
            "year": "90 Days",
            "rates": "5.00%",
            "tenure": 90,
            "default": false,
            "display": "90D",
            "annualizedYield": "5.00%"
          },
          {
            "year": "6 Months",
            "rates": "6.25%",
            "tenure": 180,
            "default": true,
            "display": "6M",
            "annualizedYield": "6.25%"
          },
          {
            "year": "1 Year",
            "rates": "7.10%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "7.10%"
          },
          {
            "max": true,
            "year": "1 Year 6 Months",
            "rates": "7.90%",
            "tenure": 549,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.90%"
          },
          {
            "year": "2 Years",
            "rates": "7.50%",
            "tenure": 730,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.50%"
          },
          {
            "year": "3 Years",
            "rates": "7.50%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.50%"
          },
          {
            "year": "5 Years",
            "rates": "7.50%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "7.50%",
            "taxSaver": true
          },
          {
            "year": "10 Years",
            "rates": "7.00%",
            "tenure": 3650,
            "default": false,
            "display": "10Y",
            "annualizedYield": "7.00%"
          }
        ],
        "isSeniorCitizen": true
      },
      {
        "label": "Maturity",
        "default": true,
        "frequency": "CUMULATIVE",
        "tenure_mapping": [
          {
            "year": "7 Days",
            "rates": "3.00%",
            "tenure": 7,
            "default": false,
            "display": "7D",
            "annualizedYield": "3.00%"
          },
          {
            "year": "30 Days",
            "rates": "3.50%",
            "tenure": 30,
            "default": false,
            "display": "30D",
            "annualizedYield": "3.50%"
          },
          {
            "year": "90 Days",
            "rates": "4.50%",
            "tenure": 90,
            "default": false,
            "display": "90D",
            "annualizedYield": "4.50%"
          },
          {
            "year": "6 Months",
            "rates": "5.75%",
            "tenure": 180,
            "default": true,
            "display": "6M",
            "annualizedYield": "5.79%"
          },
          {
            "year": "1 Year",
            "rates": "6.60%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "6.77%"
          },
          {
            "max": true,
            "year": "1 Year 6 Months",
            "rates": "7.40%",
            "tenure": 549,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.69%"
          },
          {
            "year": "2 Years",
            "rates": "7.00%",
            "tenure": 730,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.42%"
          },
          {
            "year": "3 Years",
            "rates": "7.00%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.69%"
          },
          {
            "year": "5 Years",
            "rates": "7.00%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "8.19%",
            "taxSaver": true
          },
          {
            "year": "10 Years",
            "rates": "6.50%",
            "tenure": 3650,
            "default": false,
            "display": "10Y",
            "annualizedYield": "8.55%"
          }
        ],
        "isSeniorCitizen": false
      },
      {
        "label": "Maturity",
        "default": true,
        "frequency": "CUMULATIVE",
        "tenure_mapping": [
          {
            "year": "7 Days",
            "rates": "3.50%",
            "tenure": 7,
            "default": false,
            "display": "7D",
            "annualizedYield": "3.50%"
          },
          {
            "year": "30 Days",
            "rates": "4.00%",
            "tenure": 30,
            "default": false,
            "display": "30D",
            "annualizedYield": "4.00%"
          },
          {
            "year": "90 Days",
            "rates": "5.00%",
            "tenure": 90,
            "default": false,
            "display": "90D",
            "annualizedYield": "5.00%"
          },
          {
            "year": "6 Months",
            "rates": "6.25%",
            "tenure": 180,
            "default": true,
            "display": "6M",
            "annualizedYield": "6.30%"
          },
          {
            "year": "1 Year",
            "rates": "7.10%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "7.30%"
          },
          {
            "max": true,
            "year": "1 Year 6 Months",
            "rates": "7.90%",
            "tenure": 549,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "8.23%"
          },
          {
            "year": "2 Years",
            "rates": "7.50%",
            "tenure": 730,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.97%"
          },
          {
            "year": "3 Years",
            "rates": "7.50%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "8.28%"
          },
          {
            "year": "5 Years",
            "rates": "7.50%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "8.85%",
            "taxSaver": true
          },
          {
            "year": "10 Years",
            "rates": "7.00%",
            "tenure": 3650,
            "default": false,
            "display": "10Y",
            "annualizedYield": "9.22%"
          }
        ],
        "isSeniorCitizen": true
      }
    ],
    "logo": "https://via.placeholder.com/80?text=HDFC",
    "senior_citizen_benefit": "Senior citizens (60 years and above) get an additional 0.50% p.a. on all FD tenures.",
    "premature_withdrawal": "Premature withdrawal allowed with a penalty of 1% on the applicable interest rate. No lock-in for regular FDs.",
    "taxability": "Taxable as per your Income Tax Slab. TDS applicable if interest exceeds ₹40,000 (₹50,000 for Senior Citizens)."
  },
  {
    "id": "icici_bank",
    "name": "ICICI Bank",
    "minAmount": 10000,
    "maxAmount": 20000000,
    "type": "BANK",
    "rates_range": "3.00% - 7.25%",
    "tenures_range": "7 Days - 120 Months",
    "ratings": [
      {
        "text": "CRISIL: AAA (Stable)",
        "color": "#1a5276",
        "textColor": "#FFFFFF"
      },
      {
        "text": "ICRA: AAA (Stable)",
        "color": "#1a5276",
        "textColor": "#FFFFFF"
      }
    ],
    "about": "ICICI Bank is India's second-largest private sector bank with a consolidated total asset base of over ₹24 lakh crore. It offers a comprehensive suite of financial products and services through its vast network of 6,000+ branches and 17,000+ ATMs across India.",
    "keyPoints": [
      "Second Largest Private Sector Bank",
      "DICGC Insured up to ₹5 Lakhs",
      "Instant Online FD Booking via iMobile"
    ],
    "faqs": [
      {
        "title": "What is the minimum amount to open an ICICI Bank FD?",
        "description": "The minimum amount required to open a Fixed Deposit with ICICI Bank is ₹10,000 for regular FDs booked online."
      },
      {
        "title": "Does ICICI Bank offer higher FD rates for senior citizens?",
        "description": "Yes, ICICI Bank offers an additional 0.50% p.a. over the regular FD interest rates for senior citizens aged 60 years and above."
      },
      {
        "title": "Can I break my ICICI Bank FD before maturity?",
        "description": "Yes, premature withdrawal is allowed. A penalty of 0.50% to 1% on the applicable interest rate is levied for premature closure."
      },
      {
        "title": "Does ICICI Bank offer Tax Saving FDs?",
        "description": "Yes, ICICI Bank offers a 5-year Tax Saver FD under Section 80C with a lock-in period of 5 years. Maximum deduction is ₹1.5 Lakhs per financial year."
      },
      {
        "title": "How is TDS deducted on ICICI Bank FD?",
        "description": "TDS at 10% is deducted if interest earned exceeds ₹40,000 in a financial year (₹50,000 for senior citizens). Submit Form 15G/15H to avoid TDS if your total income is below taxable limit."
      }
    ],
    "tenure_mappings": [
      {
        "label": "Monthly",
        "default": true,
        "frequency": "MONTHLY",
        "tenure_mapping": [
          {
            "year": "7 Days",
            "rates": "3.00%",
            "tenure": 7,
            "default": false,
            "display": "7D",
            "annualizedYield": "3.00%"
          },
          {
            "year": "30 Days",
            "rates": "3.50%",
            "tenure": 30,
            "default": false,
            "display": "30D",
            "annualizedYield": "3.50%"
          },
          {
            "year": "90 Days",
            "rates": "4.25%",
            "tenure": 90,
            "default": false,
            "display": "90D",
            "annualizedYield": "4.25%"
          },
          {
            "year": "6 Months",
            "rates": "5.50%",
            "tenure": 180,
            "default": true,
            "display": "6M",
            "annualizedYield": "5.50%"
          },
          {
            "year": "1 Year",
            "rates": "6.70%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "6.70%"
          },
          {
            "max": true,
            "year": "1 Year 3 Months",
            "rates": "7.25%",
            "tenure": 456,
            "default": false,
            "display": "1Y 3M",
            "annualizedYield": "7.25%"
          },
          {
            "year": "2 Years",
            "rates": "7.00%",
            "tenure": 730,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.00%"
          },
          {
            "year": "3 Years",
            "rates": "7.00%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.00%"
          },
          {
            "year": "5 Years",
            "rates": "6.90%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "6.90%",
            "taxSaver": true
          },
          {
            "year": "10 Years",
            "rates": "6.50%",
            "tenure": 3650,
            "default": false,
            "display": "10Y",
            "annualizedYield": "6.50%"
          }
        ],
        "isSeniorCitizen": false
      },
      {
        "label": "Monthly",
        "default": true,
        "frequency": "MONTHLY",
        "tenure_mapping": [
          {
            "year": "7 Days",
            "rates": "3.50%",
            "tenure": 7,
            "default": false,
            "display": "7D",
            "annualizedYield": "3.50%"
          },
          {
            "year": "30 Days",
            "rates": "4.00%",
            "tenure": 30,
            "default": false,
            "display": "30D",
            "annualizedYield": "4.00%"
          },
          {
            "year": "90 Days",
            "rates": "4.75%",
            "tenure": 90,
            "default": false,
            "display": "90D",
            "annualizedYield": "4.75%"
          },
          {
            "year": "6 Months",
            "rates": "6.00%",
            "tenure": 180,
            "default": true,
            "display": "6M",
            "annualizedYield": "6.00%"
          },
          {
            "year": "1 Year",
            "rates": "7.20%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "7.20%"
          },
          {
            "max": true,
            "year": "1 Year 3 Months",
            "rates": "7.75%",
            "tenure": 456,
            "default": false,
            "display": "1Y 3M",
            "annualizedYield": "7.75%"
          },
          {
            "year": "2 Years",
            "rates": "7.50%",
            "tenure": 730,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.50%"
          },
          {
            "year": "3 Years",
            "rates": "7.50%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.50%"
          },
          {
            "year": "5 Years",
            "rates": "7.40%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "7.40%",
            "taxSaver": true
          },
          {
            "year": "10 Years",
            "rates": "7.00%",
            "tenure": 3650,
            "default": false,
            "display": "10Y",
            "annualizedYield": "7.00%"
          }
        ],
        "isSeniorCitizen": true
      },
      {
        "label": "Quarterly",
        "default": true,
        "frequency": "QUARTERLY",
        "tenure_mapping": [
          {
            "year": "7 Days",
            "rates": "3.00%",
            "tenure": 7,
            "default": false,
            "display": "7D",
            "annualizedYield": "3.00%"
          },
          {
            "year": "30 Days",
            "rates": "3.50%",
            "tenure": 30,
            "default": false,
            "display": "30D",
            "annualizedYield": "3.50%"
          },
          {
            "year": "90 Days",
            "rates": "4.25%",
            "tenure": 90,
            "default": false,
            "display": "90D",
            "annualizedYield": "4.25%"
          },
          {
            "year": "6 Months",
            "rates": "5.50%",
            "tenure": 180,
            "default": true,
            "display": "6M",
            "annualizedYield": "5.50%"
          },
          {
            "year": "1 Year",
            "rates": "6.70%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "6.70%"
          },
          {
            "max": true,
            "year": "1 Year 3 Months",
            "rates": "7.25%",
            "tenure": 456,
            "default": false,
            "display": "1Y 3M",
            "annualizedYield": "7.25%"
          },
          {
            "year": "2 Years",
            "rates": "7.00%",
            "tenure": 730,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.00%"
          },
          {
            "year": "3 Years",
            "rates": "7.00%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.00%"
          },
          {
            "year": "5 Years",
            "rates": "6.90%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "6.90%",
            "taxSaver": true
          },
          {
            "year": "10 Years",
            "rates": "6.50%",
            "tenure": 3650,
            "default": false,
            "display": "10Y",
            "annualizedYield": "6.50%"
          }
        ],
        "isSeniorCitizen": false
      },
      {
        "label": "Quarterly",
        "default": true,
        "frequency": "QUARTERLY",
        "tenure_mapping": [
          {
            "year": "7 Days",
            "rates": "3.50%",
            "tenure": 7,
            "default": false,
            "display": "7D",
            "annualizedYield": "3.50%"
          },
          {
            "year": "30 Days",
            "rates": "4.00%",
            "tenure": 30,
            "default": false,
            "display": "30D",
            "annualizedYield": "4.00%"
          },
          {
            "year": "90 Days",
            "rates": "4.75%",
            "tenure": 90,
            "default": false,
            "display": "90D",
            "annualizedYield": "4.75%"
          },
          {
            "year": "6 Months",
            "rates": "6.00%",
            "tenure": 180,
            "default": true,
            "display": "6M",
            "annualizedYield": "6.00%"
          },
          {
            "year": "1 Year",
            "rates": "7.20%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "7.20%"
          },
          {
            "max": true,
            "year": "1 Year 3 Months",
            "rates": "7.75%",
            "tenure": 456,
            "default": false,
            "display": "1Y 3M",
            "annualizedYield": "7.75%"
          },
          {
            "year": "2 Years",
            "rates": "7.50%",
            "tenure": 730,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.50%"
          },
          {
            "year": "3 Years",
            "rates": "7.50%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.50%"
          },
          {
            "year": "5 Years",
            "rates": "7.40%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "7.40%",
            "taxSaver": true
          },
          {
            "year": "10 Years",
            "rates": "7.00%",
            "tenure": 3650,
            "default": false,
            "display": "10Y",
            "annualizedYield": "7.00%"
          }
        ],
        "isSeniorCitizen": true
      },
      {
        "label": "Maturity",
        "default": true,
        "frequency": "CUMULATIVE",
        "tenure_mapping": [
          {
            "year": "7 Days",
            "rates": "3.00%",
            "tenure": 7,
            "default": false,
            "display": "7D",
            "annualizedYield": "3.00%"
          },
          {
            "year": "30 Days",
            "rates": "3.50%",
            "tenure": 30,
            "default": false,
            "display": "30D",
            "annualizedYield": "3.50%"
          },
          {
            "year": "90 Days",
            "rates": "4.25%",
            "tenure": 90,
            "default": false,
            "display": "90D",
            "annualizedYield": "4.25%"
          },
          {
            "year": "6 Months",
            "rates": "5.50%",
            "tenure": 180,
            "default": true,
            "display": "6M",
            "annualizedYield": "5.54%"
          },
          {
            "year": "1 Year",
            "rates": "6.70%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "6.87%"
          },
          {
            "max": true,
            "year": "1 Year 3 Months",
            "rates": "7.25%",
            "tenure": 456,
            "default": false,
            "display": "1Y 3M",
            "annualizedYield": "7.51%"
          },
          {
            "year": "2 Years",
            "rates": "7.00%",
            "tenure": 730,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.42%"
          },
          {
            "year": "3 Years",
            "rates": "7.00%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.69%"
          },
          {
            "year": "5 Years",
            "rates": "6.90%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "8.06%",
            "taxSaver": true
          },
          {
            "year": "10 Years",
            "rates": "6.50%",
            "tenure": 3650,
            "default": false,
            "display": "10Y",
            "annualizedYield": "8.55%"
          }
        ],
        "isSeniorCitizen": false
      },
      {
        "label": "Maturity",
        "default": true,
        "frequency": "CUMULATIVE",
        "tenure_mapping": [
          {
            "year": "7 Days",
            "rates": "3.50%",
            "tenure": 7,
            "default": false,
            "display": "7D",
            "annualizedYield": "3.50%"
          },
          {
            "year": "30 Days",
            "rates": "4.00%",
            "tenure": 30,
            "default": false,
            "display": "30D",
            "annualizedYield": "4.00%"
          },
          {
            "year": "90 Days",
            "rates": "4.75%",
            "tenure": 90,
            "default": false,
            "display": "90D",
            "annualizedYield": "4.75%"
          },
          {
            "year": "6 Months",
            "rates": "6.00%",
            "tenure": 180,
            "default": true,
            "display": "6M",
            "annualizedYield": "6.05%"
          },
          {
            "year": "1 Year",
            "rates": "7.20%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "7.40%"
          },
          {
            "max": true,
            "year": "1 Year 3 Months",
            "rates": "7.75%",
            "tenure": 456,
            "default": false,
            "display": "1Y 3M",
            "annualizedYield": "8.05%"
          },
          {
            "year": "2 Years",
            "rates": "7.50%",
            "tenure": 730,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.97%"
          },
          {
            "year": "3 Years",
            "rates": "7.50%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "8.28%"
          },
          {
            "year": "5 Years",
            "rates": "7.40%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "8.72%",
            "taxSaver": true
          },
          {
            "year": "10 Years",
            "rates": "7.00%",
            "tenure": 3650,
            "default": false,
            "display": "10Y",
            "annualizedYield": "9.22%"
          }
        ],
        "isSeniorCitizen": true
      }
    ],
    "logo": "https://via.placeholder.com/80?text=ICICI",
    "senior_citizen_benefit": "Senior citizens (60 years and above) get an additional 0.50% p.a. on FD interest rates across all tenures.",
    "premature_withdrawal": "Premature withdrawal allowed with a penalty of 0.50% to 1% on the applicable interest rate.",
    "taxability": "Taxable as per your Income Tax Slab. TDS applicable if interest exceeds ₹40,000 (₹50,000 for Senior Citizens)."
  },
  {
    "id": "sbi",
    "name": "State Bank of India",
    "minAmount": 1000,
    "maxAmount": 20000000,
    "type": "BANK",
    "rates_range": "3.50% - 7.10%",
    "tenures_range": "7 Days - 120 Months",
    "ratings": [
      {
        "text": "CRISIL: AAA (Stable)",
        "color": "#1a5276",
        "textColor": "#FFFFFF"
      },
      {
        "text": "CARE: AAA (Stable)",
        "color": "#1a5276",
        "textColor": "#FFFFFF"
      }
    ],
    "about": "State Bank of India is India's largest public sector bank and the country's oldest commercial bank with over 200 years of legacy. With 22,000+ branches and 65,000+ ATMs, SBI serves over 50 crore customers and is backed by the sovereign guarantee of the Government of India.",
    "keyPoints": [
      "India's Largest Public Sector Bank",
      "DICGC Insured up to ₹5 Lakhs",
      "Government of India Backed"
    ],
    "faqs": [
      {
        "title": "What is the minimum deposit for SBI Fixed Deposit?",
        "description": "The minimum deposit amount for SBI Fixed Deposit is ₹1,000. There is no maximum limit for regular FDs."
      },
      {
        "title": "Does SBI offer special FD rates for senior citizens?",
        "description": "Yes, SBI offers an additional 0.50% p.a. for senior citizens (60-79 years) and 0.80% for super senior citizens (80 years and above) on FD interest rates."
      },
      {
        "title": "Can I withdraw my SBI FD before maturity?",
        "description": "Yes, SBI allows premature withdrawal of FDs. A penalty of 0.50% is applicable on the interest rate for premature closure."
      },
      {
        "title": "What is SBI Amrit Vrishti FD scheme?",
        "description": "SBI Amrit Vrishti is a special limited-period FD scheme offering higher interest rates for a specific tenure. Check the latest SBI website for current availability."
      },
      {
        "title": "Is SBI FD safe for investment?",
        "description": "SBI FD is considered one of the safest investments in India. Being a government-owned bank, deposits are insured by DICGC up to ₹5 Lakhs, and SBI carries the highest credit ratings."
      }
    ],
    "tenure_mappings": [
      {
        "label": "Monthly",
        "default": true,
        "frequency": "MONTHLY",
        "tenure_mapping": [
          {
            "year": "7 Days",
            "rates": "3.50%",
            "tenure": 7,
            "default": false,
            "display": "7D",
            "annualizedYield": "3.50%"
          },
          {
            "year": "45 Days",
            "rates": "4.50%",
            "tenure": 45,
            "default": false,
            "display": "45D",
            "annualizedYield": "4.50%"
          },
          {
            "year": "90 Days",
            "rates": "5.00%",
            "tenure": 90,
            "default": false,
            "display": "90D",
            "annualizedYield": "5.00%"
          },
          {
            "year": "6 Months",
            "rates": "5.75%",
            "tenure": 180,
            "default": true,
            "display": "6M",
            "annualizedYield": "5.75%"
          },
          {
            "year": "1 Year",
            "rates": "6.80%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "6.80%"
          },
          {
            "max": true,
            "year": "1 Year 6 Months",
            "rates": "7.10%",
            "tenure": 549,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.10%"
          },
          {
            "year": "2 Years",
            "rates": "7.00%",
            "tenure": 730,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.00%"
          },
          {
            "year": "3 Years",
            "rates": "6.75%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "6.75%"
          },
          {
            "year": "5 Years",
            "rates": "6.50%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "6.50%",
            "taxSaver": true
          },
          {
            "year": "10 Years",
            "rates": "6.50%",
            "tenure": 3650,
            "default": false,
            "display": "10Y",
            "annualizedYield": "6.50%"
          }
        ],
        "isSeniorCitizen": false
      },
      {
        "label": "Monthly",
        "default": true,
        "frequency": "MONTHLY",
        "tenure_mapping": [
          {
            "year": "7 Days",
            "rates": "4.00%",
            "tenure": 7,
            "default": false,
            "display": "7D",
            "annualizedYield": "4.00%"
          },
          {
            "year": "45 Days",
            "rates": "5.00%",
            "tenure": 45,
            "default": false,
            "display": "45D",
            "annualizedYield": "5.00%"
          },
          {
            "year": "90 Days",
            "rates": "5.50%",
            "tenure": 90,
            "default": false,
            "display": "90D",
            "annualizedYield": "5.50%"
          },
          {
            "year": "6 Months",
            "rates": "6.25%",
            "tenure": 180,
            "default": true,
            "display": "6M",
            "annualizedYield": "6.25%"
          },
          {
            "year": "1 Year",
            "rates": "7.30%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "7.30%"
          },
          {
            "max": true,
            "year": "1 Year 6 Months",
            "rates": "7.60%",
            "tenure": 549,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.60%"
          },
          {
            "year": "2 Years",
            "rates": "7.50%",
            "tenure": 730,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.50%"
          },
          {
            "year": "3 Years",
            "rates": "7.25%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.25%"
          },
          {
            "year": "5 Years",
            "rates": "7.00%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "7.00%",
            "taxSaver": true
          },
          {
            "year": "10 Years",
            "rates": "7.00%",
            "tenure": 3650,
            "default": false,
            "display": "10Y",
            "annualizedYield": "7.00%"
          }
        ],
        "isSeniorCitizen": true
      },
      {
        "label": "Quarterly",
        "default": true,
        "frequency": "QUARTERLY",
        "tenure_mapping": [
          {
            "year": "7 Days",
            "rates": "3.50%",
            "tenure": 7,
            "default": false,
            "display": "7D",
            "annualizedYield": "3.50%"
          },
          {
            "year": "45 Days",
            "rates": "4.50%",
            "tenure": 45,
            "default": false,
            "display": "45D",
            "annualizedYield": "4.50%"
          },
          {
            "year": "90 Days",
            "rates": "5.00%",
            "tenure": 90,
            "default": false,
            "display": "90D",
            "annualizedYield": "5.00%"
          },
          {
            "year": "6 Months",
            "rates": "5.75%",
            "tenure": 180,
            "default": true,
            "display": "6M",
            "annualizedYield": "5.75%"
          },
          {
            "year": "1 Year",
            "rates": "6.80%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "6.80%"
          },
          {
            "max": true,
            "year": "1 Year 6 Months",
            "rates": "7.10%",
            "tenure": 549,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.10%"
          },
          {
            "year": "2 Years",
            "rates": "7.00%",
            "tenure": 730,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.00%"
          },
          {
            "year": "3 Years",
            "rates": "6.75%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "6.75%"
          },
          {
            "year": "5 Years",
            "rates": "6.50%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "6.50%",
            "taxSaver": true
          },
          {
            "year": "10 Years",
            "rates": "6.50%",
            "tenure": 3650,
            "default": false,
            "display": "10Y",
            "annualizedYield": "6.50%"
          }
        ],
        "isSeniorCitizen": false
      },
      {
        "label": "Quarterly",
        "default": true,
        "frequency": "QUARTERLY",
        "tenure_mapping": [
          {
            "year": "7 Days",
            "rates": "4.00%",
            "tenure": 7,
            "default": false,
            "display": "7D",
            "annualizedYield": "4.00%"
          },
          {
            "year": "45 Days",
            "rates": "5.00%",
            "tenure": 45,
            "default": false,
            "display": "45D",
            "annualizedYield": "5.00%"
          },
          {
            "year": "90 Days",
            "rates": "5.50%",
            "tenure": 90,
            "default": false,
            "display": "90D",
            "annualizedYield": "5.50%"
          },
          {
            "year": "6 Months",
            "rates": "6.25%",
            "tenure": 180,
            "default": true,
            "display": "6M",
            "annualizedYield": "6.25%"
          },
          {
            "year": "1 Year",
            "rates": "7.30%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "7.30%"
          },
          {
            "max": true,
            "year": "1 Year 6 Months",
            "rates": "7.60%",
            "tenure": 549,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.60%"
          },
          {
            "year": "2 Years",
            "rates": "7.50%",
            "tenure": 730,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.50%"
          },
          {
            "year": "3 Years",
            "rates": "7.25%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.25%"
          },
          {
            "year": "5 Years",
            "rates": "7.00%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "7.00%",
            "taxSaver": true
          },
          {
            "year": "10 Years",
            "rates": "7.00%",
            "tenure": 3650,
            "default": false,
            "display": "10Y",
            "annualizedYield": "7.00%"
          }
        ],
        "isSeniorCitizen": true
      },
      {
        "label": "Maturity",
        "default": true,
        "frequency": "CUMULATIVE",
        "tenure_mapping": [
          {
            "year": "7 Days",
            "rates": "3.50%",
            "tenure": 7,
            "default": false,
            "display": "7D",
            "annualizedYield": "3.50%"
          },
          {
            "year": "45 Days",
            "rates": "4.50%",
            "tenure": 45,
            "default": false,
            "display": "45D",
            "annualizedYield": "4.50%"
          },
          {
            "year": "90 Days",
            "rates": "5.00%",
            "tenure": 90,
            "default": false,
            "display": "90D",
            "annualizedYield": "5.00%"
          },
          {
            "year": "6 Months",
            "rates": "5.75%",
            "tenure": 180,
            "default": true,
            "display": "6M",
            "annualizedYield": "5.79%"
          },
          {
            "year": "1 Year",
            "rates": "6.80%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "6.98%"
          },
          {
            "max": true,
            "year": "1 Year 6 Months",
            "rates": "7.10%",
            "tenure": 549,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.38%"
          },
          {
            "year": "2 Years",
            "rates": "7.00%",
            "tenure": 730,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.42%"
          },
          {
            "year": "3 Years",
            "rates": "6.75%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.41%"
          },
          {
            "year": "5 Years",
            "rates": "6.50%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "7.62%",
            "taxSaver": true
          },
          {
            "year": "10 Years",
            "rates": "6.50%",
            "tenure": 3650,
            "default": false,
            "display": "10Y",
            "annualizedYield": "8.55%"
          }
        ],
        "isSeniorCitizen": false
      },
      {
        "label": "Maturity",
        "default": true,
        "frequency": "CUMULATIVE",
        "tenure_mapping": [
          {
            "year": "7 Days",
            "rates": "4.00%",
            "tenure": 7,
            "default": false,
            "display": "7D",
            "annualizedYield": "4.00%"
          },
          {
            "year": "45 Days",
            "rates": "5.00%",
            "tenure": 45,
            "default": false,
            "display": "45D",
            "annualizedYield": "5.00%"
          },
          {
            "year": "90 Days",
            "rates": "5.50%",
            "tenure": 90,
            "default": false,
            "display": "90D",
            "annualizedYield": "5.50%"
          },
          {
            "year": "6 Months",
            "rates": "6.25%",
            "tenure": 180,
            "default": true,
            "display": "6M",
            "annualizedYield": "6.30%"
          },
          {
            "year": "1 Year",
            "rates": "7.30%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "7.51%"
          },
          {
            "max": true,
            "year": "1 Year 6 Months",
            "rates": "7.60%",
            "tenure": 549,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.92%"
          },
          {
            "year": "2 Years",
            "rates": "7.50%",
            "tenure": 730,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.97%"
          },
          {
            "year": "3 Years",
            "rates": "7.25%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "8.01%"
          },
          {
            "year": "5 Years",
            "rates": "7.00%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "8.19%",
            "taxSaver": true
          },
          {
            "year": "10 Years",
            "rates": "7.00%",
            "tenure": 3650,
            "default": false,
            "display": "10Y",
            "annualizedYield": "9.22%"
          }
        ],
        "isSeniorCitizen": true
      }
    ],
    "logo": "https://via.placeholder.com/80?text=SBI",
    "senior_citizen_benefit": "Senior citizens (60-79 years) get additional 0.50% p.a. Super senior citizens (80+ years) get additional 0.80% p.a. on FD rates.",
    "premature_withdrawal": "Premature withdrawal allowed with a penalty of 0.50% on the applicable interest rate.",
    "taxability": "Taxable as per your Income Tax Slab. TDS applicable if interest exceeds ₹40,000 (₹50,000 for Senior Citizens)."
  },
  {
    "id": "axis_bank",
    "name": "Axis Bank",
    "minAmount": 5000,
    "maxAmount": 20000000,
    "type": "BANK",
    "rates_range": "3.00% - 7.25%",
    "tenures_range": "7 Days - 120 Months",
    "ratings": [
      {
        "text": "CRISIL: AAA (Stable)",
        "color": "#1a5276",
        "textColor": "#FFFFFF"
      },
      {
        "text": "ICRA: AAA (Stable)",
        "color": "#1a5276",
        "textColor": "#FFFFFF"
      }
    ],
    "about": "Axis Bank is India's third-largest private sector bank with a robust presence across the country with 5,000+ branches. Known for its digital-first approach, Axis Bank offers competitive FD rates and seamless online FD booking through its mobile app and internet banking.",
    "keyPoints": [
      "Third Largest Private Sector Bank",
      "DICGC Insured up to ₹5 Lakhs",
      "Digital-First FD Booking Experience"
    ],
    "faqs": [
      {
        "title": "What is the minimum amount to open an Axis Bank FD?",
        "description": "The minimum amount required to open a Fixed Deposit with Axis Bank is ₹5,000."
      },
      {
        "title": "Does Axis Bank offer higher rates for senior citizens?",
        "description": "Yes, Axis Bank provides an additional 0.50% p.a. on FD interest rates for senior citizens (60 years and above) for tenures of 6 months to 10 years."
      },
      {
        "title": "Can I prematurely close my Axis Bank FD?",
        "description": "Yes, premature closure is allowed. A penalty of 1% on the applicable rate is charged for FDs closed before maturity."
      },
      {
        "title": "Does Axis Bank offer Tax Saving FD?",
        "description": "Yes, Axis Bank offers a 5-year Tax Saver FD under Section 80C with a lock-in period. Maximum investment eligible for deduction is ₹1.5 Lakhs."
      }
    ],
    "tenure_mappings": [
      {
        "label": "Monthly",
        "default": true,
        "frequency": "MONTHLY",
        "tenure_mapping": [
          {
            "year": "7 Days",
            "rates": "3.00%",
            "tenure": 7,
            "default": false,
            "display": "7D",
            "annualizedYield": "3.00%"
          },
          {
            "year": "30 Days",
            "rates": "3.50%",
            "tenure": 30,
            "default": false,
            "display": "30D",
            "annualizedYield": "3.50%"
          },
          {
            "year": "90 Days",
            "rates": "4.50%",
            "tenure": 90,
            "default": false,
            "display": "90D",
            "annualizedYield": "4.50%"
          },
          {
            "year": "6 Months",
            "rates": "5.75%",
            "tenure": 180,
            "default": true,
            "display": "6M",
            "annualizedYield": "5.75%"
          },
          {
            "year": "1 Year",
            "rates": "6.70%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "6.70%"
          },
          {
            "max": true,
            "year": "1 Year 3 Months",
            "rates": "7.25%",
            "tenure": 456,
            "default": false,
            "display": "1Y 3M",
            "annualizedYield": "7.25%"
          },
          {
            "year": "2 Years",
            "rates": "7.10%",
            "tenure": 730,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.10%"
          },
          {
            "year": "3 Years",
            "rates": "7.10%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.10%"
          },
          {
            "year": "5 Years",
            "rates": "7.00%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "7.00%",
            "taxSaver": true
          },
          {
            "year": "10 Years",
            "rates": "6.50%",
            "tenure": 3650,
            "default": false,
            "display": "10Y",
            "annualizedYield": "6.50%"
          }
        ],
        "isSeniorCitizen": false
      },
      {
        "label": "Monthly",
        "default": true,
        "frequency": "MONTHLY",
        "tenure_mapping": [
          {
            "year": "7 Days",
            "rates": "3.50%",
            "tenure": 7,
            "default": false,
            "display": "7D",
            "annualizedYield": "3.50%"
          },
          {
            "year": "30 Days",
            "rates": "4.00%",
            "tenure": 30,
            "default": false,
            "display": "30D",
            "annualizedYield": "4.00%"
          },
          {
            "year": "90 Days",
            "rates": "5.00%",
            "tenure": 90,
            "default": false,
            "display": "90D",
            "annualizedYield": "5.00%"
          },
          {
            "year": "6 Months",
            "rates": "6.25%",
            "tenure": 180,
            "default": true,
            "display": "6M",
            "annualizedYield": "6.25%"
          },
          {
            "year": "1 Year",
            "rates": "7.20%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "7.20%"
          },
          {
            "max": true,
            "year": "1 Year 3 Months",
            "rates": "7.75%",
            "tenure": 456,
            "default": false,
            "display": "1Y 3M",
            "annualizedYield": "7.75%"
          },
          {
            "year": "2 Years",
            "rates": "7.60%",
            "tenure": 730,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.60%"
          },
          {
            "year": "3 Years",
            "rates": "7.60%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.60%"
          },
          {
            "year": "5 Years",
            "rates": "7.50%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "7.50%",
            "taxSaver": true
          },
          {
            "year": "10 Years",
            "rates": "7.00%",
            "tenure": 3650,
            "default": false,
            "display": "10Y",
            "annualizedYield": "7.00%"
          }
        ],
        "isSeniorCitizen": true
      },
      {
        "label": "Quarterly",
        "default": true,
        "frequency": "QUARTERLY",
        "tenure_mapping": [
          {
            "year": "7 Days",
            "rates": "3.00%",
            "tenure": 7,
            "default": false,
            "display": "7D",
            "annualizedYield": "3.00%"
          },
          {
            "year": "30 Days",
            "rates": "3.50%",
            "tenure": 30,
            "default": false,
            "display": "30D",
            "annualizedYield": "3.50%"
          },
          {
            "year": "90 Days",
            "rates": "4.50%",
            "tenure": 90,
            "default": false,
            "display": "90D",
            "annualizedYield": "4.50%"
          },
          {
            "year": "6 Months",
            "rates": "5.75%",
            "tenure": 180,
            "default": true,
            "display": "6M",
            "annualizedYield": "5.75%"
          },
          {
            "year": "1 Year",
            "rates": "6.70%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "6.70%"
          },
          {
            "max": true,
            "year": "1 Year 3 Months",
            "rates": "7.25%",
            "tenure": 456,
            "default": false,
            "display": "1Y 3M",
            "annualizedYield": "7.25%"
          },
          {
            "year": "2 Years",
            "rates": "7.10%",
            "tenure": 730,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.10%"
          },
          {
            "year": "3 Years",
            "rates": "7.10%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.10%"
          },
          {
            "year": "5 Years",
            "rates": "7.00%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "7.00%",
            "taxSaver": true
          },
          {
            "year": "10 Years",
            "rates": "6.50%",
            "tenure": 3650,
            "default": false,
            "display": "10Y",
            "annualizedYield": "6.50%"
          }
        ],
        "isSeniorCitizen": false
      },
      {
        "label": "Quarterly",
        "default": true,
        "frequency": "QUARTERLY",
        "tenure_mapping": [
          {
            "year": "7 Days",
            "rates": "3.50%",
            "tenure": 7,
            "default": false,
            "display": "7D",
            "annualizedYield": "3.50%"
          },
          {
            "year": "30 Days",
            "rates": "4.00%",
            "tenure": 30,
            "default": false,
            "display": "30D",
            "annualizedYield": "4.00%"
          },
          {
            "year": "90 Days",
            "rates": "5.00%",
            "tenure": 90,
            "default": false,
            "display": "90D",
            "annualizedYield": "5.00%"
          },
          {
            "year": "6 Months",
            "rates": "6.25%",
            "tenure": 180,
            "default": true,
            "display": "6M",
            "annualizedYield": "6.25%"
          },
          {
            "year": "1 Year",
            "rates": "7.20%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "7.20%"
          },
          {
            "max": true,
            "year": "1 Year 3 Months",
            "rates": "7.75%",
            "tenure": 456,
            "default": false,
            "display": "1Y 3M",
            "annualizedYield": "7.75%"
          },
          {
            "year": "2 Years",
            "rates": "7.60%",
            "tenure": 730,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.60%"
          },
          {
            "year": "3 Years",
            "rates": "7.60%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.60%"
          },
          {
            "year": "5 Years",
            "rates": "7.50%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "7.50%",
            "taxSaver": true
          },
          {
            "year": "10 Years",
            "rates": "7.00%",
            "tenure": 3650,
            "default": false,
            "display": "10Y",
            "annualizedYield": "7.00%"
          }
        ],
        "isSeniorCitizen": true
      },
      {
        "label": "Maturity",
        "default": true,
        "frequency": "CUMULATIVE",
        "tenure_mapping": [
          {
            "year": "7 Days",
            "rates": "3.00%",
            "tenure": 7,
            "default": false,
            "display": "7D",
            "annualizedYield": "3.00%"
          },
          {
            "year": "30 Days",
            "rates": "3.50%",
            "tenure": 30,
            "default": false,
            "display": "30D",
            "annualizedYield": "3.50%"
          },
          {
            "year": "90 Days",
            "rates": "4.50%",
            "tenure": 90,
            "default": false,
            "display": "90D",
            "annualizedYield": "4.50%"
          },
          {
            "year": "6 Months",
            "rates": "5.75%",
            "tenure": 180,
            "default": true,
            "display": "6M",
            "annualizedYield": "5.79%"
          },
          {
            "year": "1 Year",
            "rates": "6.70%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "6.87%"
          },
          {
            "max": true,
            "year": "1 Year 3 Months",
            "rates": "7.25%",
            "tenure": 456,
            "default": false,
            "display": "1Y 3M",
            "annualizedYield": "7.51%"
          },
          {
            "year": "2 Years",
            "rates": "7.10%",
            "tenure": 730,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.53%"
          },
          {
            "year": "3 Years",
            "rates": "7.10%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.82%"
          },
          {
            "year": "5 Years",
            "rates": "7.00%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "8.19%",
            "taxSaver": true
          },
          {
            "year": "10 Years",
            "rates": "6.50%",
            "tenure": 3650,
            "default": false,
            "display": "10Y",
            "annualizedYield": "8.55%"
          }
        ],
        "isSeniorCitizen": false
      },
      {
        "label": "Maturity",
        "default": true,
        "frequency": "CUMULATIVE",
        "tenure_mapping": [
          {
            "year": "7 Days",
            "rates": "3.50%",
            "tenure": 7,
            "default": false,
            "display": "7D",
            "annualizedYield": "3.50%"
          },
          {
            "year": "30 Days",
            "rates": "4.00%",
            "tenure": 30,
            "default": false,
            "display": "30D",
            "annualizedYield": "4.00%"
          },
          {
            "year": "90 Days",
            "rates": "5.00%",
            "tenure": 90,
            "default": false,
            "display": "90D",
            "annualizedYield": "5.00%"
          },
          {
            "year": "6 Months",
            "rates": "6.25%",
            "tenure": 180,
            "default": true,
            "display": "6M",
            "annualizedYield": "6.30%"
          },
          {
            "year": "1 Year",
            "rates": "7.20%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "7.40%"
          },
          {
            "max": true,
            "year": "1 Year 3 Months",
            "rates": "7.75%",
            "tenure": 456,
            "default": false,
            "display": "1Y 3M",
            "annualizedYield": "8.05%"
          },
          {
            "year": "2 Years",
            "rates": "7.60%",
            "tenure": 730,
            "default": false,
            "display": "2Y",
            "annualizedYield": "8.08%"
          },
          {
            "year": "3 Years",
            "rates": "7.60%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "8.42%"
          },
          {
            "year": "5 Years",
            "rates": "7.50%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "8.85%",
            "taxSaver": true
          },
          {
            "year": "10 Years",
            "rates": "7.00%",
            "tenure": 3650,
            "default": false,
            "display": "10Y",
            "annualizedYield": "9.22%"
          }
        ],
        "isSeniorCitizen": true
      }
    ],
    "logo": "https://via.placeholder.com/80?text=Axis",
    "senior_citizen_benefit": "Senior citizens (60 years and above) get an additional 0.50% p.a. on FD rates for tenures of 6 months to 10 years.",
    "premature_withdrawal": "Premature withdrawal allowed with a penalty of 1% on the applicable interest rate.",
    "taxability": "Taxable as per your Income Tax Slab. TDS applicable if interest exceeds ₹40,000 (₹50,000 for Senior Citizens)."
  },
  {
    "id": "kotak_mahindra_bank",
    "name": "Kotak Mahindra Bank",
    "minAmount": 5000,
    "maxAmount": 20000000,
    "type": "BANK",
    "rates_range": "2.75% - 7.40%",
    "tenures_range": "7 Days - 120 Months",
    "ratings": [
      {
        "text": "CRISIL: AAA (Stable)",
        "color": "#1a5276",
        "textColor": "#FFFFFF"
      },
      {
        "text": "ICRA: AAA (Stable)",
        "color": "#1a5276",
        "textColor": "#FFFFFF"
      }
    ],
    "about": "Kotak Mahindra Bank is one of India's leading private sector banks, established in 2003 after the conversion of Kotak Mahindra Finance Ltd into a full-service bank. With 1,900+ branches and a strong digital presence, Kotak offers competitive FD rates and innovative banking products.",
    "keyPoints": [
      "Leading Private Sector Bank",
      "DICGC Insured up to ₹5 Lakhs",
      "Attractive Rates for Special Tenures"
    ],
    "faqs": [
      {
        "title": "What is the minimum FD amount at Kotak Mahindra Bank?",
        "description": "The minimum amount to open a Fixed Deposit with Kotak Mahindra Bank is ₹5,000."
      },
      {
        "title": "Does Kotak Mahindra Bank give extra interest to senior citizens?",
        "description": "Yes, Kotak Mahindra Bank offers an additional 0.50% p.a. on FD rates for senior citizens aged 60 years and above."
      },
      {
        "title": "Can I withdraw my Kotak FD early?",
        "description": "Yes, premature withdrawal is allowed. A penalty of 0.50% to 1% may be charged depending on the tenure and amount."
      },
      {
        "title": "What is Kotak Bank's Tax Saver FD?",
        "description": "Kotak Mahindra Bank offers a 5-year Tax Saver FD under Section 80C. The lock-in period is 5 years and maximum investment eligible for tax deduction is ₹1.5 Lakhs."
      },
      {
        "title": "Is Kotak Mahindra Bank FD safe?",
        "description": "Yes, Kotak Mahindra Bank FDs are very safe. The bank holds the highest credit ratings (CRISIL AAA/Stable) and deposits are insured by DICGC up to ₹5 Lakhs."
      }
    ],
    "tenure_mappings": [
      {
        "label": "Monthly",
        "default": true,
        "frequency": "MONTHLY",
        "tenure_mapping": [
          {
            "year": "7 Days",
            "rates": "2.75%",
            "tenure": 7,
            "default": false,
            "display": "7D",
            "annualizedYield": "2.75%"
          },
          {
            "year": "30 Days",
            "rates": "3.25%",
            "tenure": 30,
            "default": false,
            "display": "30D",
            "annualizedYield": "3.25%"
          },
          {
            "year": "90 Days",
            "rates": "4.50%",
            "tenure": 90,
            "default": false,
            "display": "90D",
            "annualizedYield": "4.50%"
          },
          {
            "year": "6 Months",
            "rates": "5.75%",
            "tenure": 180,
            "default": true,
            "display": "6M",
            "annualizedYield": "5.75%"
          },
          {
            "year": "1 Year",
            "rates": "7.10%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "7.10%"
          },
          {
            "max": true,
            "year": "1 Year 5 Months",
            "rates": "7.40%",
            "tenure": 515,
            "default": false,
            "display": "1Y 5M",
            "annualizedYield": "7.40%"
          },
          {
            "year": "2 Years",
            "rates": "7.15%",
            "tenure": 730,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.15%"
          },
          {
            "year": "3 Years",
            "rates": "7.10%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.10%"
          },
          {
            "year": "5 Years",
            "rates": "6.50%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "6.50%",
            "taxSaver": true
          },
          {
            "year": "10 Years",
            "rates": "6.20%",
            "tenure": 3650,
            "default": false,
            "display": "10Y",
            "annualizedYield": "6.20%"
          }
        ],
        "isSeniorCitizen": false
      },
      {
        "label": "Monthly",
        "default": true,
        "frequency": "MONTHLY",
        "tenure_mapping": [
          {
            "year": "7 Days",
            "rates": "3.25%",
            "tenure": 7,
            "default": false,
            "display": "7D",
            "annualizedYield": "3.25%"
          },
          {
            "year": "30 Days",
            "rates": "3.75%",
            "tenure": 30,
            "default": false,
            "display": "30D",
            "annualizedYield": "3.75%"
          },
          {
            "year": "90 Days",
            "rates": "5.00%",
            "tenure": 90,
            "default": false,
            "display": "90D",
            "annualizedYield": "5.00%"
          },
          {
            "year": "6 Months",
            "rates": "6.25%",
            "tenure": 180,
            "default": true,
            "display": "6M",
            "annualizedYield": "6.25%"
          },
          {
            "year": "1 Year",
            "rates": "7.60%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "7.60%"
          },
          {
            "max": true,
            "year": "1 Year 5 Months",
            "rates": "7.90%",
            "tenure": 515,
            "default": false,
            "display": "1Y 5M",
            "annualizedYield": "7.90%"
          },
          {
            "year": "2 Years",
            "rates": "7.65%",
            "tenure": 730,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.65%"
          },
          {
            "year": "3 Years",
            "rates": "7.60%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.60%"
          },
          {
            "year": "5 Years",
            "rates": "7.00%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "7.00%",
            "taxSaver": true
          },
          {
            "year": "10 Years",
            "rates": "6.70%",
            "tenure": 3650,
            "default": false,
            "display": "10Y",
            "annualizedYield": "6.70%"
          }
        ],
        "isSeniorCitizen": true
      },
      {
        "label": "Quarterly",
        "default": true,
        "frequency": "QUARTERLY",
        "tenure_mapping": [
          {
            "year": "7 Days",
            "rates": "2.75%",
            "tenure": 7,
            "default": false,
            "display": "7D",
            "annualizedYield": "2.75%"
          },
          {
            "year": "30 Days",
            "rates": "3.25%",
            "tenure": 30,
            "default": false,
            "display": "30D",
            "annualizedYield": "3.25%"
          },
          {
            "year": "90 Days",
            "rates": "4.50%",
            "tenure": 90,
            "default": false,
            "display": "90D",
            "annualizedYield": "4.50%"
          },
          {
            "year": "6 Months",
            "rates": "5.75%",
            "tenure": 180,
            "default": true,
            "display": "6M",
            "annualizedYield": "5.75%"
          },
          {
            "year": "1 Year",
            "rates": "7.10%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "7.10%"
          },
          {
            "max": true,
            "year": "1 Year 5 Months",
            "rates": "7.40%",
            "tenure": 515,
            "default": false,
            "display": "1Y 5M",
            "annualizedYield": "7.40%"
          },
          {
            "year": "2 Years",
            "rates": "7.15%",
            "tenure": 730,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.15%"
          },
          {
            "year": "3 Years",
            "rates": "7.10%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.10%"
          },
          {
            "year": "5 Years",
            "rates": "6.50%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "6.50%",
            "taxSaver": true
          },
          {
            "year": "10 Years",
            "rates": "6.20%",
            "tenure": 3650,
            "default": false,
            "display": "10Y",
            "annualizedYield": "6.20%"
          }
        ],
        "isSeniorCitizen": false
      },
      {
        "label": "Quarterly",
        "default": true,
        "frequency": "QUARTERLY",
        "tenure_mapping": [
          {
            "year": "7 Days",
            "rates": "3.25%",
            "tenure": 7,
            "default": false,
            "display": "7D",
            "annualizedYield": "3.25%"
          },
          {
            "year": "30 Days",
            "rates": "3.75%",
            "tenure": 30,
            "default": false,
            "display": "30D",
            "annualizedYield": "3.75%"
          },
          {
            "year": "90 Days",
            "rates": "5.00%",
            "tenure": 90,
            "default": false,
            "display": "90D",
            "annualizedYield": "5.00%"
          },
          {
            "year": "6 Months",
            "rates": "6.25%",
            "tenure": 180,
            "default": true,
            "display": "6M",
            "annualizedYield": "6.25%"
          },
          {
            "year": "1 Year",
            "rates": "7.60%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "7.60%"
          },
          {
            "max": true,
            "year": "1 Year 5 Months",
            "rates": "7.90%",
            "tenure": 515,
            "default": false,
            "display": "1Y 5M",
            "annualizedYield": "7.90%"
          },
          {
            "year": "2 Years",
            "rates": "7.65%",
            "tenure": 730,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.65%"
          },
          {
            "year": "3 Years",
            "rates": "7.60%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.60%"
          },
          {
            "year": "5 Years",
            "rates": "7.00%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "7.00%",
            "taxSaver": true
          },
          {
            "year": "10 Years",
            "rates": "6.70%",
            "tenure": 3650,
            "default": false,
            "display": "10Y",
            "annualizedYield": "6.70%"
          }
        ],
        "isSeniorCitizen": true
      },
      {
        "label": "Maturity",
        "default": true,
        "frequency": "CUMULATIVE",
        "tenure_mapping": [
          {
            "year": "7 Days",
            "rates": "2.75%",
            "tenure": 7,
            "default": false,
            "display": "7D",
            "annualizedYield": "2.75%"
          },
          {
            "year": "30 Days",
            "rates": "3.25%",
            "tenure": 30,
            "default": false,
            "display": "30D",
            "annualizedYield": "3.25%"
          },
          {
            "year": "90 Days",
            "rates": "4.50%",
            "tenure": 90,
            "default": false,
            "display": "90D",
            "annualizedYield": "4.50%"
          },
          {
            "year": "6 Months",
            "rates": "5.75%",
            "tenure": 180,
            "default": true,
            "display": "6M",
            "annualizedYield": "5.79%"
          },
          {
            "year": "1 Year",
            "rates": "7.10%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "7.29%"
          },
          {
            "max": true,
            "year": "1 Year 5 Months",
            "rates": "7.40%",
            "tenure": 515,
            "default": false,
            "display": "1Y 5M",
            "annualizedYield": "7.72%"
          },
          {
            "year": "2 Years",
            "rates": "7.15%",
            "tenure": 730,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.59%"
          },
          {
            "year": "3 Years",
            "rates": "7.10%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.82%"
          },
          {
            "year": "5 Years",
            "rates": "6.50%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "7.62%",
            "taxSaver": true
          },
          {
            "year": "10 Years",
            "rates": "6.20%",
            "tenure": 3650,
            "default": false,
            "display": "10Y",
            "annualizedYield": "8.12%"
          }
        ],
        "isSeniorCitizen": false
      },
      {
        "label": "Maturity",
        "default": true,
        "frequency": "CUMULATIVE",
        "tenure_mapping": [
          {
            "year": "7 Days",
            "rates": "3.25%",
            "tenure": 7,
            "default": false,
            "display": "7D",
            "annualizedYield": "3.25%"
          },
          {
            "year": "30 Days",
            "rates": "3.75%",
            "tenure": 30,
            "default": false,
            "display": "30D",
            "annualizedYield": "3.75%"
          },
          {
            "year": "90 Days",
            "rates": "5.00%",
            "tenure": 90,
            "default": false,
            "display": "90D",
            "annualizedYield": "5.00%"
          },
          {
            "year": "6 Months",
            "rates": "6.25%",
            "tenure": 180,
            "default": true,
            "display": "6M",
            "annualizedYield": "6.30%"
          },
          {
            "year": "1 Year",
            "rates": "7.60%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "7.82%"
          },
          {
            "max": true,
            "year": "1 Year 5 Months",
            "rates": "7.90%",
            "tenure": 515,
            "default": false,
            "display": "1Y 5M",
            "annualizedYield": "8.27%"
          },
          {
            "year": "2 Years",
            "rates": "7.65%",
            "tenure": 730,
            "default": false,
            "display": "2Y",
            "annualizedYield": "8.14%"
          },
          {
            "year": "3 Years",
            "rates": "7.60%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "8.42%"
          },
          {
            "year": "5 Years",
            "rates": "7.00%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "8.19%",
            "taxSaver": true
          },
          {
            "year": "10 Years",
            "rates": "6.70%",
            "tenure": 3650,
            "default": false,
            "display": "10Y",
            "annualizedYield": "8.82%"
          }
        ],
        "isSeniorCitizen": true
      }
    ],
    "logo": "https://via.placeholder.com/80?text=Kotak",
    "senior_citizen_benefit": "Senior citizens (60 years and above) get an additional 0.50% p.a. on FD interest rates across all tenures.",
    "premature_withdrawal": "Premature withdrawal allowed with a penalty of 0.50% to 1% on the applicable interest rate.",
    "taxability": "Taxable as per your Income Tax Slab. TDS applicable if interest exceeds ₹40,000 (₹50,000 for Senior Citizens)."
  },
  {
    "id": "pnb",
    "name": "Punjab National Bank",
    "minAmount": 1000,
    "maxAmount": 20000000,
    "type": "BANK",
    "rates_range": "3.50% - 7.25%",
    "tenures_range": "7 Days - 120 Months",
    "ratings": [
      {
        "text": "CRISIL: AA+ (Stable)",
        "color": "#1a5276",
        "textColor": "#FFFFFF"
      },
      {
        "text": "CARE: AA+ (Stable)",
        "color": "#1a5276",
        "textColor": "#FFFFFF"
      }
    ],
    "about": "Punjab National Bank (PNB) is India's second-largest public sector bank, established in 1894. With a network of 10,000+ branches across India, PNB provides comprehensive banking services and is backed by the Government of India. PNB merged with Oriental Bank of Commerce and United Bank of India in 2020.",
    "keyPoints": [
      "Second Largest Public Sector Bank",
      "DICGC Insured up to ₹5 Lakhs",
      "Government of India Owned"
    ],
    "faqs": [
      {
        "title": "What is the minimum deposit for PNB FD?",
        "description": "The minimum deposit amount for Punjab National Bank Fixed Deposit is ₹1,000."
      },
      {
        "title": "Does PNB offer extra rates for senior citizens?",
        "description": "Yes, PNB offers an additional 0.50% p.a. on FD interest rates for senior citizens (60 years and above)."
      },
      {
        "title": "Can I break my PNB FD before maturity?",
        "description": "Yes, premature withdrawal is allowed at PNB. A penalty of 1% on the applicable interest rate is charged for premature closure."
      },
      {
        "title": "Does PNB offer Tax Saving FD?",
        "description": "Yes, PNB offers a 5-year Tax Saver FD scheme under Section 80C of the Income Tax Act. The lock-in period is 5 years."
      }
    ],
    "tenure_mappings": [
      {
        "label": "Monthly",
        "default": true,
        "frequency": "MONTHLY",
        "tenure_mapping": [
          {
            "year": "7 Days",
            "rates": "3.50%",
            "tenure": 7,
            "default": false,
            "display": "7D",
            "annualizedYield": "3.50%"
          },
          {
            "year": "30 Days",
            "rates": "3.50%",
            "tenure": 30,
            "default": false,
            "display": "30D",
            "annualizedYield": "3.50%"
          },
          {
            "year": "90 Days",
            "rates": "4.50%",
            "tenure": 90,
            "default": false,
            "display": "90D",
            "annualizedYield": "4.50%"
          },
          {
            "year": "6 Months",
            "rates": "5.50%",
            "tenure": 180,
            "default": true,
            "display": "6M",
            "annualizedYield": "5.50%"
          },
          {
            "year": "1 Year",
            "rates": "6.80%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "6.80%"
          },
          {
            "max": true,
            "year": "1 Year 6 Months",
            "rates": "7.25%",
            "tenure": 549,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.25%"
          },
          {
            "year": "2 Years",
            "rates": "7.00%",
            "tenure": 730,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.00%"
          },
          {
            "year": "3 Years",
            "rates": "6.75%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "6.75%"
          },
          {
            "year": "5 Years",
            "rates": "6.50%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "6.50%",
            "taxSaver": true
          },
          {
            "year": "10 Years",
            "rates": "6.50%",
            "tenure": 3650,
            "default": false,
            "display": "10Y",
            "annualizedYield": "6.50%"
          }
        ],
        "isSeniorCitizen": false
      },
      {
        "label": "Monthly",
        "default": true,
        "frequency": "MONTHLY",
        "tenure_mapping": [
          {
            "year": "7 Days",
            "rates": "4.00%",
            "tenure": 7,
            "default": false,
            "display": "7D",
            "annualizedYield": "4.00%"
          },
          {
            "year": "30 Days",
            "rates": "4.00%",
            "tenure": 30,
            "default": false,
            "display": "30D",
            "annualizedYield": "4.00%"
          },
          {
            "year": "90 Days",
            "rates": "5.00%",
            "tenure": 90,
            "default": false,
            "display": "90D",
            "annualizedYield": "5.00%"
          },
          {
            "year": "6 Months",
            "rates": "6.00%",
            "tenure": 180,
            "default": true,
            "display": "6M",
            "annualizedYield": "6.00%"
          },
          {
            "year": "1 Year",
            "rates": "7.30%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "7.30%"
          },
          {
            "max": true,
            "year": "1 Year 6 Months",
            "rates": "7.75%",
            "tenure": 549,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.75%"
          },
          {
            "year": "2 Years",
            "rates": "7.50%",
            "tenure": 730,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.50%"
          },
          {
            "year": "3 Years",
            "rates": "7.25%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.25%"
          },
          {
            "year": "5 Years",
            "rates": "7.00%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "7.00%",
            "taxSaver": true
          },
          {
            "year": "10 Years",
            "rates": "7.00%",
            "tenure": 3650,
            "default": false,
            "display": "10Y",
            "annualizedYield": "7.00%"
          }
        ],
        "isSeniorCitizen": true
      },
      {
        "label": "Quarterly",
        "default": true,
        "frequency": "QUARTERLY",
        "tenure_mapping": [
          {
            "year": "7 Days",
            "rates": "3.50%",
            "tenure": 7,
            "default": false,
            "display": "7D",
            "annualizedYield": "3.50%"
          },
          {
            "year": "30 Days",
            "rates": "3.50%",
            "tenure": 30,
            "default": false,
            "display": "30D",
            "annualizedYield": "3.50%"
          },
          {
            "year": "90 Days",
            "rates": "4.50%",
            "tenure": 90,
            "default": false,
            "display": "90D",
            "annualizedYield": "4.50%"
          },
          {
            "year": "6 Months",
            "rates": "5.50%",
            "tenure": 180,
            "default": true,
            "display": "6M",
            "annualizedYield": "5.50%"
          },
          {
            "year": "1 Year",
            "rates": "6.80%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "6.80%"
          },
          {
            "max": true,
            "year": "1 Year 6 Months",
            "rates": "7.25%",
            "tenure": 549,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.25%"
          },
          {
            "year": "2 Years",
            "rates": "7.00%",
            "tenure": 730,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.00%"
          },
          {
            "year": "3 Years",
            "rates": "6.75%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "6.75%"
          },
          {
            "year": "5 Years",
            "rates": "6.50%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "6.50%",
            "taxSaver": true
          },
          {
            "year": "10 Years",
            "rates": "6.50%",
            "tenure": 3650,
            "default": false,
            "display": "10Y",
            "annualizedYield": "6.50%"
          }
        ],
        "isSeniorCitizen": false
      },
      {
        "label": "Quarterly",
        "default": true,
        "frequency": "QUARTERLY",
        "tenure_mapping": [
          {
            "year": "7 Days",
            "rates": "4.00%",
            "tenure": 7,
            "default": false,
            "display": "7D",
            "annualizedYield": "4.00%"
          },
          {
            "year": "30 Days",
            "rates": "4.00%",
            "tenure": 30,
            "default": false,
            "display": "30D",
            "annualizedYield": "4.00%"
          },
          {
            "year": "90 Days",
            "rates": "5.00%",
            "tenure": 90,
            "default": false,
            "display": "90D",
            "annualizedYield": "5.00%"
          },
          {
            "year": "6 Months",
            "rates": "6.00%",
            "tenure": 180,
            "default": true,
            "display": "6M",
            "annualizedYield": "6.00%"
          },
          {
            "year": "1 Year",
            "rates": "7.30%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "7.30%"
          },
          {
            "max": true,
            "year": "1 Year 6 Months",
            "rates": "7.75%",
            "tenure": 549,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.75%"
          },
          {
            "year": "2 Years",
            "rates": "7.50%",
            "tenure": 730,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.50%"
          },
          {
            "year": "3 Years",
            "rates": "7.25%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.25%"
          },
          {
            "year": "5 Years",
            "rates": "7.00%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "7.00%",
            "taxSaver": true
          },
          {
            "year": "10 Years",
            "rates": "7.00%",
            "tenure": 3650,
            "default": false,
            "display": "10Y",
            "annualizedYield": "7.00%"
          }
        ],
        "isSeniorCitizen": true
      },
      {
        "label": "Maturity",
        "default": true,
        "frequency": "CUMULATIVE",
        "tenure_mapping": [
          {
            "year": "7 Days",
            "rates": "3.50%",
            "tenure": 7,
            "default": false,
            "display": "7D",
            "annualizedYield": "3.50%"
          },
          {
            "year": "30 Days",
            "rates": "3.50%",
            "tenure": 30,
            "default": false,
            "display": "30D",
            "annualizedYield": "3.50%"
          },
          {
            "year": "90 Days",
            "rates": "4.50%",
            "tenure": 90,
            "default": false,
            "display": "90D",
            "annualizedYield": "4.50%"
          },
          {
            "year": "6 Months",
            "rates": "5.50%",
            "tenure": 180,
            "default": true,
            "display": "6M",
            "annualizedYield": "5.54%"
          },
          {
            "year": "1 Year",
            "rates": "6.80%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "6.98%"
          },
          {
            "max": true,
            "year": "1 Year 6 Months",
            "rates": "7.25%",
            "tenure": 549,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.53%"
          },
          {
            "year": "2 Years",
            "rates": "7.00%",
            "tenure": 730,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.42%"
          },
          {
            "year": "3 Years",
            "rates": "6.75%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.41%"
          },
          {
            "year": "5 Years",
            "rates": "6.50%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "7.62%",
            "taxSaver": true
          },
          {
            "year": "10 Years",
            "rates": "6.50%",
            "tenure": 3650,
            "default": false,
            "display": "10Y",
            "annualizedYield": "8.55%"
          }
        ],
        "isSeniorCitizen": false
      },
      {
        "label": "Maturity",
        "default": true,
        "frequency": "CUMULATIVE",
        "tenure_mapping": [
          {
            "year": "7 Days",
            "rates": "4.00%",
            "tenure": 7,
            "default": false,
            "display": "7D",
            "annualizedYield": "4.00%"
          },
          {
            "year": "30 Days",
            "rates": "4.00%",
            "tenure": 30,
            "default": false,
            "display": "30D",
            "annualizedYield": "4.00%"
          },
          {
            "year": "90 Days",
            "rates": "5.00%",
            "tenure": 90,
            "default": false,
            "display": "90D",
            "annualizedYield": "5.00%"
          },
          {
            "year": "6 Months",
            "rates": "6.00%",
            "tenure": 180,
            "default": true,
            "display": "6M",
            "annualizedYield": "6.05%"
          },
          {
            "year": "1 Year",
            "rates": "7.30%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "7.51%"
          },
          {
            "max": true,
            "year": "1 Year 6 Months",
            "rates": "7.75%",
            "tenure": 549,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "8.08%"
          },
          {
            "year": "2 Years",
            "rates": "7.50%",
            "tenure": 730,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.97%"
          },
          {
            "year": "3 Years",
            "rates": "7.25%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "8.01%"
          },
          {
            "year": "5 Years",
            "rates": "7.00%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "8.19%",
            "taxSaver": true
          },
          {
            "year": "10 Years",
            "rates": "7.00%",
            "tenure": 3650,
            "default": false,
            "display": "10Y",
            "annualizedYield": "9.22%"
          }
        ],
        "isSeniorCitizen": true
      }
    ],
    "logo": "https://via.placeholder.com/80?text=PNB",
    "senior_citizen_benefit": "Senior citizens (60 years and above) get an additional 0.50% p.a. on FD interest rates across all tenures.",
    "premature_withdrawal": "Premature withdrawal allowed with a penalty of 1% on the applicable interest rate.",
    "taxability": "Taxable as per your Income Tax Slab. TDS applicable if interest exceeds ₹40,000 (₹50,000 for Senior Citizens)."
  },
  {
    "id": "bank_of_baroda",
    "name": "Bank of Baroda",
    "minAmount": 1000,
    "maxAmount": 20000000,
    "type": "BANK",
    "rates_range": "3.00% - 7.15%",
    "tenures_range": "7 Days - 120 Months",
    "ratings": [
      {
        "text": "CRISIL: AA+ (Stable)",
        "color": "#1a5276",
        "textColor": "#FFFFFF"
      },
      {
        "text": "CARE: AA+ (Stable)",
        "color": "#1a5276",
        "textColor": "#FFFFFF"
      }
    ],
    "about": "Bank of Baroda is India's third-largest public sector bank, established in 1908. With over 8,200 branches in India and a strong international presence across 17 countries, Bank of Baroda offers reliable and competitive FD rates backed by the Government of India.",
    "keyPoints": [
      "Third Largest Public Sector Bank",
      "DICGC Insured up to ₹5 Lakhs",
      "Strong International Presence"
    ],
    "faqs": [
      {
        "title": "What is the minimum FD amount at Bank of Baroda?",
        "description": "The minimum amount to open a Fixed Deposit with Bank of Baroda is ₹1,000."
      },
      {
        "title": "Does Bank of Baroda offer special rates for senior citizens?",
        "description": "Yes, Bank of Baroda offers an additional 0.50% p.a. on FD interest rates for senior citizens aged 60 years and above."
      },
      {
        "title": "Can I prematurely close my BOB FD?",
        "description": "Yes, premature withdrawal is allowed. A penalty of 1% on the applicable interest rate is charged for premature closure."
      },
      {
        "title": "Does Bank of Baroda have Tax Saving FD?",
        "description": "Yes, Bank of Baroda offers a 5-year Tax Saver FD under Section 80C. The minimum deposit is ₹1,000 and maximum is ₹1.5 Lakhs per financial year."
      },
      {
        "title": "What is BOB's Baroda Tiranga Plus FD?",
        "description": "Baroda Tiranga Plus is a special FD scheme offered by Bank of Baroda with higher interest rates for specific tenures. Check BOB website for current availability."
      }
    ],
    "tenure_mappings": [
      {
        "label": "Monthly",
        "default": true,
        "frequency": "MONTHLY",
        "tenure_mapping": [
          {
            "year": "7 Days",
            "rates": "3.00%",
            "tenure": 7,
            "default": false,
            "display": "7D",
            "annualizedYield": "3.00%"
          },
          {
            "year": "30 Days",
            "rates": "3.50%",
            "tenure": 30,
            "default": false,
            "display": "30D",
            "annualizedYield": "3.50%"
          },
          {
            "year": "90 Days",
            "rates": "4.50%",
            "tenure": 90,
            "default": false,
            "display": "90D",
            "annualizedYield": "4.50%"
          },
          {
            "year": "6 Months",
            "rates": "5.50%",
            "tenure": 180,
            "default": true,
            "display": "6M",
            "annualizedYield": "5.50%"
          },
          {
            "year": "1 Year",
            "rates": "6.85%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "6.85%"
          },
          {
            "max": true,
            "year": "1 Year 6 Months",
            "rates": "7.15%",
            "tenure": 549,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.15%"
          },
          {
            "year": "2 Years",
            "rates": "6.90%",
            "tenure": 730,
            "default": false,
            "display": "2Y",
            "annualizedYield": "6.90%"
          },
          {
            "year": "3 Years",
            "rates": "6.75%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "6.75%"
          },
          {
            "year": "5 Years",
            "rates": "6.50%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "6.50%",
            "taxSaver": true
          },
          {
            "year": "10 Years",
            "rates": "6.50%",
            "tenure": 3650,
            "default": false,
            "display": "10Y",
            "annualizedYield": "6.50%"
          }
        ],
        "isSeniorCitizen": false
      },
      {
        "label": "Monthly",
        "default": true,
        "frequency": "MONTHLY",
        "tenure_mapping": [
          {
            "year": "7 Days",
            "rates": "3.50%",
            "tenure": 7,
            "default": false,
            "display": "7D",
            "annualizedYield": "3.50%"
          },
          {
            "year": "30 Days",
            "rates": "4.00%",
            "tenure": 30,
            "default": false,
            "display": "30D",
            "annualizedYield": "4.00%"
          },
          {
            "year": "90 Days",
            "rates": "5.00%",
            "tenure": 90,
            "default": false,
            "display": "90D",
            "annualizedYield": "5.00%"
          },
          {
            "year": "6 Months",
            "rates": "6.00%",
            "tenure": 180,
            "default": true,
            "display": "6M",
            "annualizedYield": "6.00%"
          },
          {
            "year": "1 Year",
            "rates": "7.35%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "7.35%"
          },
          {
            "max": true,
            "year": "1 Year 6 Months",
            "rates": "7.65%",
            "tenure": 549,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.65%"
          },
          {
            "year": "2 Years",
            "rates": "7.40%",
            "tenure": 730,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.40%"
          },
          {
            "year": "3 Years",
            "rates": "7.25%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.25%"
          },
          {
            "year": "5 Years",
            "rates": "7.00%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "7.00%",
            "taxSaver": true
          },
          {
            "year": "10 Years",
            "rates": "7.00%",
            "tenure": 3650,
            "default": false,
            "display": "10Y",
            "annualizedYield": "7.00%"
          }
        ],
        "isSeniorCitizen": true
      },
      {
        "label": "Quarterly",
        "default": true,
        "frequency": "QUARTERLY",
        "tenure_mapping": [
          {
            "year": "7 Days",
            "rates": "3.00%",
            "tenure": 7,
            "default": false,
            "display": "7D",
            "annualizedYield": "3.00%"
          },
          {
            "year": "30 Days",
            "rates": "3.50%",
            "tenure": 30,
            "default": false,
            "display": "30D",
            "annualizedYield": "3.50%"
          },
          {
            "year": "90 Days",
            "rates": "4.50%",
            "tenure": 90,
            "default": false,
            "display": "90D",
            "annualizedYield": "4.50%"
          },
          {
            "year": "6 Months",
            "rates": "5.50%",
            "tenure": 180,
            "default": true,
            "display": "6M",
            "annualizedYield": "5.50%"
          },
          {
            "year": "1 Year",
            "rates": "6.85%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "6.85%"
          },
          {
            "max": true,
            "year": "1 Year 6 Months",
            "rates": "7.15%",
            "tenure": 549,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.15%"
          },
          {
            "year": "2 Years",
            "rates": "6.90%",
            "tenure": 730,
            "default": false,
            "display": "2Y",
            "annualizedYield": "6.90%"
          },
          {
            "year": "3 Years",
            "rates": "6.75%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "6.75%"
          },
          {
            "year": "5 Years",
            "rates": "6.50%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "6.50%",
            "taxSaver": true
          },
          {
            "year": "10 Years",
            "rates": "6.50%",
            "tenure": 3650,
            "default": false,
            "display": "10Y",
            "annualizedYield": "6.50%"
          }
        ],
        "isSeniorCitizen": false
      },
      {
        "label": "Quarterly",
        "default": true,
        "frequency": "QUARTERLY",
        "tenure_mapping": [
          {
            "year": "7 Days",
            "rates": "3.50%",
            "tenure": 7,
            "default": false,
            "display": "7D",
            "annualizedYield": "3.50%"
          },
          {
            "year": "30 Days",
            "rates": "4.00%",
            "tenure": 30,
            "default": false,
            "display": "30D",
            "annualizedYield": "4.00%"
          },
          {
            "year": "90 Days",
            "rates": "5.00%",
            "tenure": 90,
            "default": false,
            "display": "90D",
            "annualizedYield": "5.00%"
          },
          {
            "year": "6 Months",
            "rates": "6.00%",
            "tenure": 180,
            "default": true,
            "display": "6M",
            "annualizedYield": "6.00%"
          },
          {
            "year": "1 Year",
            "rates": "7.35%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "7.35%"
          },
          {
            "max": true,
            "year": "1 Year 6 Months",
            "rates": "7.65%",
            "tenure": 549,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.65%"
          },
          {
            "year": "2 Years",
            "rates": "7.40%",
            "tenure": 730,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.40%"
          },
          {
            "year": "3 Years",
            "rates": "7.25%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.25%"
          },
          {
            "year": "5 Years",
            "rates": "7.00%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "7.00%",
            "taxSaver": true
          },
          {
            "year": "10 Years",
            "rates": "7.00%",
            "tenure": 3650,
            "default": false,
            "display": "10Y",
            "annualizedYield": "7.00%"
          }
        ],
        "isSeniorCitizen": true
      },
      {
        "label": "Maturity",
        "default": true,
        "frequency": "CUMULATIVE",
        "tenure_mapping": [
          {
            "year": "7 Days",
            "rates": "3.00%",
            "tenure": 7,
            "default": false,
            "display": "7D",
            "annualizedYield": "3.00%"
          },
          {
            "year": "30 Days",
            "rates": "3.50%",
            "tenure": 30,
            "default": false,
            "display": "30D",
            "annualizedYield": "3.50%"
          },
          {
            "year": "90 Days",
            "rates": "4.50%",
            "tenure": 90,
            "default": false,
            "display": "90D",
            "annualizedYield": "4.50%"
          },
          {
            "year": "6 Months",
            "rates": "5.50%",
            "tenure": 180,
            "default": true,
            "display": "6M",
            "annualizedYield": "5.54%"
          },
          {
            "year": "1 Year",
            "rates": "6.85%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "7.03%"
          },
          {
            "max": true,
            "year": "1 Year 6 Months",
            "rates": "7.15%",
            "tenure": 549,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.44%"
          },
          {
            "year": "2 Years",
            "rates": "6.90%",
            "tenure": 730,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.31%"
          },
          {
            "year": "3 Years",
            "rates": "6.75%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.41%"
          },
          {
            "year": "5 Years",
            "rates": "6.50%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "7.62%",
            "taxSaver": true
          },
          {
            "year": "10 Years",
            "rates": "6.50%",
            "tenure": 3650,
            "default": false,
            "display": "10Y",
            "annualizedYield": "8.55%"
          }
        ],
        "isSeniorCitizen": false
      },
      {
        "label": "Maturity",
        "default": true,
        "frequency": "CUMULATIVE",
        "tenure_mapping": [
          {
            "year": "7 Days",
            "rates": "3.50%",
            "tenure": 7,
            "default": false,
            "display": "7D",
            "annualizedYield": "3.50%"
          },
          {
            "year": "30 Days",
            "rates": "4.00%",
            "tenure": 30,
            "default": false,
            "display": "30D",
            "annualizedYield": "4.00%"
          },
          {
            "year": "90 Days",
            "rates": "5.00%",
            "tenure": 90,
            "default": false,
            "display": "90D",
            "annualizedYield": "5.00%"
          },
          {
            "year": "6 Months",
            "rates": "6.00%",
            "tenure": 180,
            "default": true,
            "display": "6M",
            "annualizedYield": "6.05%"
          },
          {
            "year": "1 Year",
            "rates": "7.35%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "7.56%"
          },
          {
            "max": true,
            "year": "1 Year 6 Months",
            "rates": "7.65%",
            "tenure": 549,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.98%"
          },
          {
            "year": "2 Years",
            "rates": "7.40%",
            "tenure": 730,
            "default": false,
            "display": "2Y",
            "annualizedYield": "7.86%"
          },
          {
            "year": "3 Years",
            "rates": "7.25%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "8.01%"
          },
          {
            "year": "5 Years",
            "rates": "7.00%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "8.19%",
            "taxSaver": true
          },
          {
            "year": "10 Years",
            "rates": "7.00%",
            "tenure": 3650,
            "default": false,
            "display": "10Y",
            "annualizedYield": "9.22%"
          }
        ],
        "isSeniorCitizen": true
      }
    ],
    "logo": "https://via.placeholder.com/80?text=BOB",
    "senior_citizen_benefit": "Senior citizens (60 years and above) get an additional 0.50% p.a. on FD interest rates.",
    "premature_withdrawal": "Premature withdrawal allowed with a penalty of 1% on the applicable interest rate.",
    "taxability": "Taxable as per your Income Tax Slab. TDS applicable if interest exceeds ₹40,000 (₹50,000 for Senior Citizens)."
  },
  {
    "id": "mahindra_finance",
    "name": "Mahindra Finance",
    "minAmount": 5000,
    "maxAmount": 10000000,
    "type": "NBFC",
    "rates_range": "7.40% - 8.35%",
    "tenures_range": "12 - 60 Months",
    "ratings": [
      {
        "text": "CRISIL: AA+ (Stable)",
        "color": "#333074",
        "textColor": "#FFFFFF"
      },
      {
        "text": "ICRA: AA+ (Stable)",
        "color": "#333074",
        "textColor": "#FFFFFF"
      }
    ],
    "about": "Mahindra & Mahindra Financial Services Limited (Mahindra Finance) is one of India's leading NBFCs and part of the Mahindra Group. It offers fixed deposits with competitive interest rates, backed by its strong parentage and robust financial performance across rural and semi-urban India.",
    "keyPoints": [
      "Part of Mahindra Group",
      "Highest Credit Ratings (AA+)",
      "Attractive NBFC FD Rates"
    ],
    "faqs": [
      {
        "title": "What is the minimum amount for Mahindra Finance FD?",
        "description": "The minimum deposit amount for Mahindra Finance Fixed Deposit is ₹5,000."
      },
      {
        "title": "Does Mahindra Finance offer higher rates for senior citizens?",
        "description": "Yes, Mahindra Finance offers an additional 0.25% p.a. on FD interest rates for senior citizens aged 60 years and above."
      },
      {
        "title": "Is Mahindra Finance FD safe?",
        "description": "Mahindra Finance holds CRISIL AA+/Stable and ICRA AA+/Stable ratings, indicating very high safety. However, NBFC deposits are not covered under DICGC insurance."
      },
      {
        "title": "Can I withdraw Mahindra Finance FD before maturity?",
        "description": "Yes, premature withdrawal is allowed after a minimum lock-in period of 3 months. A penalty may apply on the interest rate."
      },
      {
        "title": "What tenure options are available?",
        "description": "Mahindra Finance offers FD tenures ranging from 12 months to 60 months (5 years)."
      }
    ],
    "tenure_mappings": [
      {
        "label": "Monthly",
        "default": true,
        "frequency": "MONTHLY",
        "tenure_mapping": [
          {
            "year": "1 Year",
            "rates": "7.40%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "7.40%"
          },
          {
            "year": "1 Year 6 Months",
            "rates": "7.60%",
            "tenure": 549,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.60%"
          },
          {
            "max": true,
            "year": "2 Years",
            "rates": "7.90%",
            "tenure": 730,
            "default": true,
            "display": "2Y",
            "annualizedYield": "7.90%"
          },
          {
            "year": "2 Years 6 Months",
            "rates": "7.85%",
            "tenure": 913,
            "default": false,
            "display": "2Y 6M",
            "annualizedYield": "7.85%"
          },
          {
            "year": "3 Years",
            "rates": "7.80%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.80%"
          },
          {
            "year": "4 Years",
            "rates": "7.70%",
            "tenure": 1460,
            "default": false,
            "display": "4Y",
            "annualizedYield": "7.70%"
          },
          {
            "year": "5 Years",
            "rates": "7.60%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "7.60%"
          }
        ],
        "isSeniorCitizen": false
      },
      {
        "label": "Monthly",
        "default": true,
        "frequency": "MONTHLY",
        "tenure_mapping": [
          {
            "year": "1 Year",
            "rates": "7.65%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "7.65%"
          },
          {
            "year": "1 Year 6 Months",
            "rates": "7.85%",
            "tenure": 549,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.85%"
          },
          {
            "max": true,
            "year": "2 Years",
            "rates": "8.15%",
            "tenure": 730,
            "default": true,
            "display": "2Y",
            "annualizedYield": "8.15%"
          },
          {
            "year": "2 Years 6 Months",
            "rates": "8.10%",
            "tenure": 913,
            "default": false,
            "display": "2Y 6M",
            "annualizedYield": "8.10%"
          },
          {
            "year": "3 Years",
            "rates": "8.05%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "8.05%"
          },
          {
            "year": "4 Years",
            "rates": "7.95%",
            "tenure": 1460,
            "default": false,
            "display": "4Y",
            "annualizedYield": "7.95%"
          },
          {
            "year": "5 Years",
            "rates": "7.85%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "7.85%"
          }
        ],
        "isSeniorCitizen": true
      },
      {
        "label": "Quarterly",
        "default": true,
        "frequency": "QUARTERLY",
        "tenure_mapping": [
          {
            "year": "1 Year",
            "rates": "7.40%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "7.40%"
          },
          {
            "year": "1 Year 6 Months",
            "rates": "7.60%",
            "tenure": 549,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.60%"
          },
          {
            "max": true,
            "year": "2 Years",
            "rates": "7.90%",
            "tenure": 730,
            "default": true,
            "display": "2Y",
            "annualizedYield": "7.90%"
          },
          {
            "year": "2 Years 6 Months",
            "rates": "7.85%",
            "tenure": 913,
            "default": false,
            "display": "2Y 6M",
            "annualizedYield": "7.85%"
          },
          {
            "year": "3 Years",
            "rates": "7.80%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.80%"
          },
          {
            "year": "4 Years",
            "rates": "7.70%",
            "tenure": 1460,
            "default": false,
            "display": "4Y",
            "annualizedYield": "7.70%"
          },
          {
            "year": "5 Years",
            "rates": "7.60%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "7.60%"
          }
        ],
        "isSeniorCitizen": false
      },
      {
        "label": "Quarterly",
        "default": true,
        "frequency": "QUARTERLY",
        "tenure_mapping": [
          {
            "year": "1 Year",
            "rates": "7.65%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "7.65%"
          },
          {
            "year": "1 Year 6 Months",
            "rates": "7.85%",
            "tenure": 549,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.85%"
          },
          {
            "max": true,
            "year": "2 Years",
            "rates": "8.15%",
            "tenure": 730,
            "default": true,
            "display": "2Y",
            "annualizedYield": "8.15%"
          },
          {
            "year": "2 Years 6 Months",
            "rates": "8.10%",
            "tenure": 913,
            "default": false,
            "display": "2Y 6M",
            "annualizedYield": "8.10%"
          },
          {
            "year": "3 Years",
            "rates": "8.05%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "8.05%"
          },
          {
            "year": "4 Years",
            "rates": "7.95%",
            "tenure": 1460,
            "default": false,
            "display": "4Y",
            "annualizedYield": "7.95%"
          },
          {
            "year": "5 Years",
            "rates": "7.85%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "7.85%"
          }
        ],
        "isSeniorCitizen": true
      },
      {
        "label": "Maturity",
        "default": true,
        "frequency": "CUMULATIVE",
        "tenure_mapping": [
          {
            "year": "1 Year",
            "rates": "7.50%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "7.71%"
          },
          {
            "year": "1 Year 6 Months",
            "rates": "7.70%",
            "tenure": 549,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "8.02%"
          },
          {
            "max": true,
            "year": "2 Years",
            "rates": "8.05%",
            "tenure": 730,
            "default": true,
            "display": "2Y",
            "annualizedYield": "8.55%"
          },
          {
            "year": "2 Years 6 Months",
            "rates": "8.00%",
            "tenure": 913,
            "default": false,
            "display": "2Y 6M",
            "annualizedYield": "8.58%"
          },
          {
            "year": "3 Years",
            "rates": "7.95%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "8.80%"
          },
          {
            "year": "4 Years",
            "rates": "7.85%",
            "tenure": 1460,
            "default": false,
            "display": "4Y",
            "annualizedYield": "9.05%"
          },
          {
            "year": "5 Years",
            "rates": "7.75%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "9.18%"
          }
        ],
        "isSeniorCitizen": false
      },
      {
        "label": "Maturity",
        "default": true,
        "frequency": "CUMULATIVE",
        "tenure_mapping": [
          {
            "year": "1 Year",
            "rates": "7.75%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "7.97%"
          },
          {
            "year": "1 Year 6 Months",
            "rates": "7.95%",
            "tenure": 549,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "8.29%"
          },
          {
            "max": true,
            "year": "2 Years",
            "rates": "8.35%",
            "tenure": 730,
            "default": true,
            "display": "2Y",
            "annualizedYield": "8.88%"
          },
          {
            "year": "2 Years 6 Months",
            "rates": "8.25%",
            "tenure": 913,
            "default": false,
            "display": "2Y 6M",
            "annualizedYield": "8.86%"
          },
          {
            "year": "3 Years",
            "rates": "8.20%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "9.10%"
          },
          {
            "year": "4 Years",
            "rates": "8.10%",
            "tenure": 1460,
            "default": false,
            "display": "4Y",
            "annualizedYield": "9.37%"
          },
          {
            "year": "5 Years",
            "rates": "8.00%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "9.51%"
          }
        ],
        "isSeniorCitizen": true
      }
    ],
    "logo": "https://via.placeholder.com/80?text=Mahindra",
    "senior_citizen_benefit": "Senior citizens (60 years and above) get an additional 0.25% p.a. on FD interest rates across all tenures.",
    "premature_withdrawal": "Premature withdrawal allowed after 3-month lock-in period. Penalty of 2% on the applicable interest rate for early withdrawal.",
    "taxability": "Taxable as per your Income Tax Slab. TDS applicable if interest exceeds ₹5,000 per financial year for NBFC deposits."
  },
  {
    "id": "pnb_housing_finance",
    "name": "PNB Housing Finance",
    "minAmount": 10000,
    "maxAmount": 10000000,
    "type": "NBFC",
    "rates_range": "7.05% - 7.90%",
    "tenures_range": "12 - 120 Months",
    "ratings": [
      {
        "text": "CRISIL: AA (Stable)",
        "color": "#333074",
        "textColor": "#FFFFFF"
      },
      {
        "text": "CARE: AA (Stable)",
        "color": "#333074",
        "textColor": "#FFFFFF"
      }
    ],
    "about": "PNB Housing Finance Limited is one of India's leading housing finance companies, promoted by Punjab National Bank. It offers competitive fixed deposit schemes with attractive interest rates for both regular and senior citizen investors, backed by its strong parentage and consistent financial performance.",
    "keyPoints": [
      "Promoted by Punjab National Bank",
      "High Credit Rating (AA)",
      "Competitive NBFC FD Rates"
    ],
    "faqs": [
      {
        "title": "What is the minimum deposit for PNB Housing Finance FD?",
        "description": "The minimum deposit amount for PNB Housing Finance Fixed Deposit is ₹10,000."
      },
      {
        "title": "Does PNB Housing Finance offer extra rates for senior citizens?",
        "description": "Yes, PNB Housing Finance offers an additional 0.25% p.a. on FD interest rates for senior citizens aged 60 years and above."
      },
      {
        "title": "Is PNB Housing Finance FD safe?",
        "description": "PNB Housing Finance holds CRISIL AA/Stable and CARE AA/Stable ratings. It is promoted by Punjab National Bank, adding credibility. However, NBFC deposits are not covered under DICGC insurance."
      },
      {
        "title": "Can I withdraw my PNB Housing FD early?",
        "description": "Yes, premature withdrawal is allowed after a lock-in period of 3 months. A penalty on the interest rate may apply."
      }
    ],
    "tenure_mappings": [
      {
        "label": "Monthly",
        "default": true,
        "frequency": "MONTHLY",
        "tenure_mapping": [
          {
            "year": "1 Year",
            "rates": "7.05%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "7.05%"
          },
          {
            "year": "1 Year 6 Months",
            "rates": "7.15%",
            "tenure": 549,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.15%"
          },
          {
            "max": true,
            "year": "2 Years",
            "rates": "7.45%",
            "tenure": 730,
            "default": true,
            "display": "2Y",
            "annualizedYield": "7.45%"
          },
          {
            "year": "3 Years",
            "rates": "7.40%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.40%"
          },
          {
            "year": "4 Years",
            "rates": "7.30%",
            "tenure": 1460,
            "default": false,
            "display": "4Y",
            "annualizedYield": "7.30%"
          },
          {
            "year": "5 Years",
            "rates": "7.25%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "7.25%"
          },
          {
            "year": "7 Years",
            "rates": "7.15%",
            "tenure": 2555,
            "default": false,
            "display": "7Y",
            "annualizedYield": "7.15%"
          },
          {
            "year": "10 Years",
            "rates": "7.10%",
            "tenure": 3650,
            "default": false,
            "display": "10Y",
            "annualizedYield": "7.10%"
          }
        ],
        "isSeniorCitizen": false
      },
      {
        "label": "Monthly",
        "default": true,
        "frequency": "MONTHLY",
        "tenure_mapping": [
          {
            "year": "1 Year",
            "rates": "7.30%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "7.30%"
          },
          {
            "year": "1 Year 6 Months",
            "rates": "7.40%",
            "tenure": 549,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.40%"
          },
          {
            "max": true,
            "year": "2 Years",
            "rates": "7.70%",
            "tenure": 730,
            "default": true,
            "display": "2Y",
            "annualizedYield": "7.70%"
          },
          {
            "year": "3 Years",
            "rates": "7.65%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.65%"
          },
          {
            "year": "4 Years",
            "rates": "7.55%",
            "tenure": 1460,
            "default": false,
            "display": "4Y",
            "annualizedYield": "7.55%"
          },
          {
            "year": "5 Years",
            "rates": "7.50%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "7.50%"
          },
          {
            "year": "7 Years",
            "rates": "7.40%",
            "tenure": 2555,
            "default": false,
            "display": "7Y",
            "annualizedYield": "7.40%"
          },
          {
            "year": "10 Years",
            "rates": "7.35%",
            "tenure": 3650,
            "default": false,
            "display": "10Y",
            "annualizedYield": "7.35%"
          }
        ],
        "isSeniorCitizen": true
      },
      {
        "label": "Quarterly",
        "default": true,
        "frequency": "QUARTERLY",
        "tenure_mapping": [
          {
            "year": "1 Year",
            "rates": "7.05%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "7.05%"
          },
          {
            "year": "1 Year 6 Months",
            "rates": "7.15%",
            "tenure": 549,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.15%"
          },
          {
            "max": true,
            "year": "2 Years",
            "rates": "7.45%",
            "tenure": 730,
            "default": true,
            "display": "2Y",
            "annualizedYield": "7.45%"
          },
          {
            "year": "3 Years",
            "rates": "7.40%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.40%"
          },
          {
            "year": "4 Years",
            "rates": "7.30%",
            "tenure": 1460,
            "default": false,
            "display": "4Y",
            "annualizedYield": "7.30%"
          },
          {
            "year": "5 Years",
            "rates": "7.25%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "7.25%"
          },
          {
            "year": "7 Years",
            "rates": "7.15%",
            "tenure": 2555,
            "default": false,
            "display": "7Y",
            "annualizedYield": "7.15%"
          },
          {
            "year": "10 Years",
            "rates": "7.10%",
            "tenure": 3650,
            "default": false,
            "display": "10Y",
            "annualizedYield": "7.10%"
          }
        ],
        "isSeniorCitizen": false
      },
      {
        "label": "Quarterly",
        "default": true,
        "frequency": "QUARTERLY",
        "tenure_mapping": [
          {
            "year": "1 Year",
            "rates": "7.30%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "7.30%"
          },
          {
            "year": "1 Year 6 Months",
            "rates": "7.40%",
            "tenure": 549,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.40%"
          },
          {
            "max": true,
            "year": "2 Years",
            "rates": "7.70%",
            "tenure": 730,
            "default": true,
            "display": "2Y",
            "annualizedYield": "7.70%"
          },
          {
            "year": "3 Years",
            "rates": "7.65%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.65%"
          },
          {
            "year": "4 Years",
            "rates": "7.55%",
            "tenure": 1460,
            "default": false,
            "display": "4Y",
            "annualizedYield": "7.55%"
          },
          {
            "year": "5 Years",
            "rates": "7.50%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "7.50%"
          },
          {
            "year": "7 Years",
            "rates": "7.40%",
            "tenure": 2555,
            "default": false,
            "display": "7Y",
            "annualizedYield": "7.40%"
          },
          {
            "year": "10 Years",
            "rates": "7.35%",
            "tenure": 3650,
            "default": false,
            "display": "10Y",
            "annualizedYield": "7.35%"
          }
        ],
        "isSeniorCitizen": true
      },
      {
        "label": "Maturity",
        "default": true,
        "frequency": "CUMULATIVE",
        "tenure_mapping": [
          {
            "year": "1 Year",
            "rates": "7.15%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "7.35%"
          },
          {
            "year": "1 Year 6 Months",
            "rates": "7.25%",
            "tenure": 549,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.55%"
          },
          {
            "max": true,
            "year": "2 Years",
            "rates": "7.60%",
            "tenure": 730,
            "default": true,
            "display": "2Y",
            "annualizedYield": "8.08%"
          },
          {
            "year": "3 Years",
            "rates": "7.55%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "8.34%"
          },
          {
            "year": "4 Years",
            "rates": "7.45%",
            "tenure": 1460,
            "default": false,
            "display": "4Y",
            "annualizedYield": "8.57%"
          },
          {
            "year": "5 Years",
            "rates": "7.40%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "8.71%"
          },
          {
            "year": "7 Years",
            "rates": "7.30%",
            "tenure": 2555,
            "default": false,
            "display": "7Y",
            "annualizedYield": "9.02%"
          },
          {
            "year": "10 Years",
            "rates": "7.25%",
            "tenure": 3650,
            "default": false,
            "display": "10Y",
            "annualizedYield": "9.50%"
          }
        ],
        "isSeniorCitizen": false
      },
      {
        "label": "Maturity",
        "default": true,
        "frequency": "CUMULATIVE",
        "tenure_mapping": [
          {
            "year": "1 Year",
            "rates": "7.40%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "7.61%"
          },
          {
            "year": "1 Year 6 Months",
            "rates": "7.50%",
            "tenure": 549,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.82%"
          },
          {
            "max": true,
            "year": "2 Years",
            "rates": "7.90%",
            "tenure": 730,
            "default": true,
            "display": "2Y",
            "annualizedYield": "8.41%"
          },
          {
            "year": "3 Years",
            "rates": "7.80%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "8.62%"
          },
          {
            "year": "4 Years",
            "rates": "7.70%",
            "tenure": 1460,
            "default": false,
            "display": "4Y",
            "annualizedYield": "8.87%"
          },
          {
            "year": "5 Years",
            "rates": "7.65%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "9.04%"
          },
          {
            "year": "7 Years",
            "rates": "7.55%",
            "tenure": 2555,
            "default": false,
            "display": "7Y",
            "annualizedYield": "9.38%"
          },
          {
            "year": "10 Years",
            "rates": "7.50%",
            "tenure": 3650,
            "default": false,
            "display": "10Y",
            "annualizedYield": "9.86%"
          }
        ],
        "isSeniorCitizen": true
      }
    ],
    "logo": "https://via.placeholder.com/80?text=PNBHF",
    "senior_citizen_benefit": "Senior citizens (60 years and above) get an additional 0.25% p.a. on FD interest rates.",
    "premature_withdrawal": "Premature withdrawal allowed after 3-month lock-in period with a penalty of 2% on the applicable interest rate.",
    "taxability": "Taxable as per your Income Tax Slab. TDS applicable if interest exceeds ₹5,000 per financial year for NBFC deposits."
  },
  {
    "id": "lic_housing_finance",
    "name": "LIC Housing Finance",
    "minAmount": 10000,
    "maxAmount": 10000000,
    "type": "NBFC",
    "rates_range": "7.00% - 7.75%",
    "tenures_range": "12 - 60 Months",
    "ratings": [
      {
        "text": "CRISIL: AAA (Stable)",
        "color": "#1a5276",
        "textColor": "#FFFFFF"
      },
      {
        "text": "ICRA: AAA (Stable)",
        "color": "#1a5276",
        "textColor": "#FFFFFF"
      }
    ],
    "about": "LIC Housing Finance Limited is one of India's largest housing finance companies, promoted by Life Insurance Corporation of India (LIC). With the backing of LIC and the highest credit ratings, it offers highly secure fixed deposit products with competitive interest rates for both regular and senior citizen depositors.",
    "keyPoints": [
      "Promoted by LIC of India",
      "Highest Credit Rating (AAA)",
      "One of India's Safest NBFC FDs"
    ],
    "faqs": [
      {
        "title": "What is the minimum amount for LIC Housing Finance FD?",
        "description": "The minimum deposit amount for LIC Housing Finance Fixed Deposit is ₹10,000."
      },
      {
        "title": "Does LIC Housing Finance offer higher rates for senior citizens?",
        "description": "Yes, LIC Housing Finance offers an additional 0.25% p.a. on FD interest rates for senior citizens aged 60 years and above."
      },
      {
        "title": "Is LIC Housing Finance FD safe?",
        "description": "LIC Housing Finance holds the highest credit ratings (CRISIL AAA/Stable, ICRA AAA/Stable) and is promoted by LIC, making it one of the safest NBFC FD options in India."
      },
      {
        "title": "Can I prematurely close my LIC Housing Finance FD?",
        "description": "Yes, premature withdrawal is allowed after a minimum lock-in period of 3 months. A penalty of 1.5% to 2% on the interest rate may apply."
      },
      {
        "title": "What are the available payout options?",
        "description": "LIC Housing Finance offers Monthly, Quarterly, and Cumulative (at maturity) payout options for fixed deposits."
      }
    ],
    "tenure_mappings": [
      {
        "label": "Monthly",
        "default": true,
        "frequency": "MONTHLY",
        "tenure_mapping": [
          {
            "year": "1 Year",
            "rates": "7.00%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "7.00%"
          },
          {
            "year": "1 Year 6 Months",
            "rates": "7.10%",
            "tenure": 549,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.10%"
          },
          {
            "max": true,
            "year": "2 Years",
            "rates": "7.30%",
            "tenure": 730,
            "default": true,
            "display": "2Y",
            "annualizedYield": "7.30%"
          },
          {
            "year": "2 Years 6 Months",
            "rates": "7.25%",
            "tenure": 913,
            "default": false,
            "display": "2Y 6M",
            "annualizedYield": "7.25%"
          },
          {
            "year": "3 Years",
            "rates": "7.25%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.25%"
          },
          {
            "year": "4 Years",
            "rates": "7.15%",
            "tenure": 1460,
            "default": false,
            "display": "4Y",
            "annualizedYield": "7.15%"
          },
          {
            "year": "5 Years",
            "rates": "7.10%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "7.10%"
          }
        ],
        "isSeniorCitizen": false
      },
      {
        "label": "Monthly",
        "default": true,
        "frequency": "MONTHLY",
        "tenure_mapping": [
          {
            "year": "1 Year",
            "rates": "7.25%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "7.25%"
          },
          {
            "year": "1 Year 6 Months",
            "rates": "7.35%",
            "tenure": 549,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.35%"
          },
          {
            "max": true,
            "year": "2 Years",
            "rates": "7.55%",
            "tenure": 730,
            "default": true,
            "display": "2Y",
            "annualizedYield": "7.55%"
          },
          {
            "year": "2 Years 6 Months",
            "rates": "7.50%",
            "tenure": 913,
            "default": false,
            "display": "2Y 6M",
            "annualizedYield": "7.50%"
          },
          {
            "year": "3 Years",
            "rates": "7.50%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.50%"
          },
          {
            "year": "4 Years",
            "rates": "7.40%",
            "tenure": 1460,
            "default": false,
            "display": "4Y",
            "annualizedYield": "7.40%"
          },
          {
            "year": "5 Years",
            "rates": "7.35%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "7.35%"
          }
        ],
        "isSeniorCitizen": true
      },
      {
        "label": "Quarterly",
        "default": true,
        "frequency": "QUARTERLY",
        "tenure_mapping": [
          {
            "year": "1 Year",
            "rates": "7.00%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "7.00%"
          },
          {
            "year": "1 Year 6 Months",
            "rates": "7.10%",
            "tenure": 549,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.10%"
          },
          {
            "max": true,
            "year": "2 Years",
            "rates": "7.30%",
            "tenure": 730,
            "default": true,
            "display": "2Y",
            "annualizedYield": "7.30%"
          },
          {
            "year": "2 Years 6 Months",
            "rates": "7.25%",
            "tenure": 913,
            "default": false,
            "display": "2Y 6M",
            "annualizedYield": "7.25%"
          },
          {
            "year": "3 Years",
            "rates": "7.25%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.25%"
          },
          {
            "year": "4 Years",
            "rates": "7.15%",
            "tenure": 1460,
            "default": false,
            "display": "4Y",
            "annualizedYield": "7.15%"
          },
          {
            "year": "5 Years",
            "rates": "7.10%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "7.10%"
          }
        ],
        "isSeniorCitizen": false
      },
      {
        "label": "Quarterly",
        "default": true,
        "frequency": "QUARTERLY",
        "tenure_mapping": [
          {
            "year": "1 Year",
            "rates": "7.25%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "7.25%"
          },
          {
            "year": "1 Year 6 Months",
            "rates": "7.35%",
            "tenure": 549,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.35%"
          },
          {
            "max": true,
            "year": "2 Years",
            "rates": "7.55%",
            "tenure": 730,
            "default": true,
            "display": "2Y",
            "annualizedYield": "7.55%"
          },
          {
            "year": "2 Years 6 Months",
            "rates": "7.50%",
            "tenure": 913,
            "default": false,
            "display": "2Y 6M",
            "annualizedYield": "7.50%"
          },
          {
            "year": "3 Years",
            "rates": "7.50%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "7.50%"
          },
          {
            "year": "4 Years",
            "rates": "7.40%",
            "tenure": 1460,
            "default": false,
            "display": "4Y",
            "annualizedYield": "7.40%"
          },
          {
            "year": "5 Years",
            "rates": "7.35%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "7.35%"
          }
        ],
        "isSeniorCitizen": true
      },
      {
        "label": "Maturity",
        "default": true,
        "frequency": "CUMULATIVE",
        "tenure_mapping": [
          {
            "year": "1 Year",
            "rates": "7.10%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "7.30%"
          },
          {
            "year": "1 Year 6 Months",
            "rates": "7.20%",
            "tenure": 549,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.49%"
          },
          {
            "max": true,
            "year": "2 Years",
            "rates": "7.45%",
            "tenure": 730,
            "default": true,
            "display": "2Y",
            "annualizedYield": "7.91%"
          },
          {
            "year": "2 Years 6 Months",
            "rates": "7.40%",
            "tenure": 913,
            "default": false,
            "display": "2Y 6M",
            "annualizedYield": "7.94%"
          },
          {
            "year": "3 Years",
            "rates": "7.40%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "8.15%"
          },
          {
            "year": "4 Years",
            "rates": "7.30%",
            "tenure": 1460,
            "default": false,
            "display": "4Y",
            "annualizedYield": "8.38%"
          },
          {
            "year": "5 Years",
            "rates": "7.25%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "8.55%"
          }
        ],
        "isSeniorCitizen": false
      },
      {
        "label": "Maturity",
        "default": true,
        "frequency": "CUMULATIVE",
        "tenure_mapping": [
          {
            "year": "1 Year",
            "rates": "7.35%",
            "tenure": 365,
            "default": false,
            "display": "1Y",
            "annualizedYield": "7.56%"
          },
          {
            "year": "1 Year 6 Months",
            "rates": "7.45%",
            "tenure": 549,
            "default": false,
            "display": "1Y 6M",
            "annualizedYield": "7.76%"
          },
          {
            "max": true,
            "year": "2 Years",
            "rates": "7.75%",
            "tenure": 730,
            "default": true,
            "display": "2Y",
            "annualizedYield": "8.24%"
          },
          {
            "year": "2 Years 6 Months",
            "rates": "7.65%",
            "tenure": 913,
            "default": false,
            "display": "2Y 6M",
            "annualizedYield": "8.22%"
          },
          {
            "year": "3 Years",
            "rates": "7.65%",
            "tenure": 1095,
            "default": false,
            "display": "3Y",
            "annualizedYield": "8.47%"
          },
          {
            "year": "4 Years",
            "rates": "7.55%",
            "tenure": 1460,
            "default": false,
            "display": "4Y",
            "annualizedYield": "8.70%"
          },
          {
            "year": "5 Years",
            "rates": "7.50%",
            "tenure": 1825,
            "default": false,
            "display": "5Y",
            "annualizedYield": "8.87%"
          }
        ],
        "isSeniorCitizen": true
      }
    ],
    "logo": "https://via.placeholder.com/80?text=LICHFL",
    "senior_citizen_benefit": "Senior citizens (60 years and above) get an additional 0.25% p.a. on FD interest rates across all tenures.",
    "premature_withdrawal": "Premature withdrawal allowed after 3-month lock-in period with a penalty of 1.5% to 2% on the applicable interest rate.",
    "taxability": "Taxable as per your Income Tax Slab. TDS applicable if interest exceeds ₹5,000 per financial year for NBFC deposits."
  }

];

/**
 * Dynamically filters and sorts mock Fixed Deposit products based on the query text.
 */
export const filterMockProducts = (queryText: string): FDProduct[] => {
  const cleanQuery = queryText.toLowerCase();

  // 1. Determine issuer type filter (BANK vs NBFC)
  let typeFilter: 'BANK' | 'NBFC' | null = null;
  const isNbfcQuery = cleanQuery.includes('nbfc') || cleanQuery.includes('corporate') || cleanQuery.includes('non-bank') || 
                      cleanQuery.includes('company') || cleanQuery.includes('nfbcs') || cleanQuery.includes('companies');
  const isBankQuery = cleanQuery.includes('bank') || cleanQuery.includes('banks') || cleanQuery.includes('sfb') || cleanQuery.includes('sfbs');
  
  if (isNbfcQuery && !isBankQuery) {
    typeFilter = 'NBFC';
  } else if (isBankQuery && !isNbfcQuery) {
    typeFilter = 'BANK';
  }

  // 2. Determine if a specific brand/bank/nbfc is queried
  const brandKeywords = [
    { key: 'indusind', id: 'indusind_bank' },
    { key: 'suryoday', id: 'suryoday_sfb' },
    { key: 'utkarsh', id: 'utkarsh_sfb' },
    { key: 'bajaj', id: 'bajaj_finance' },
    { key: 'shriram', id: 'shriram_finance' },
    { key: 'unity', id: 'unity_sfb' },
    { key: 'hdfc', id: 'hdfc_bank' },
    { key: 'icici', id: 'icici_bank' },
    { key: 'sbi', id: 'sbi' },
    { key: 'state bank', id: 'sbi' },
    { key: 'axis', id: 'axis_bank' },
    { key: 'kotak', id: 'kotak_mahindra_bank' },
    { key: 'pnb', id: 'pnb' },
    { key: 'baroda', id: 'bank_of_baroda' },
    { key: 'mahindra', id: 'mahindra_finance' },
    { key: 'pnb housing', id: 'pnb_housing_finance' },
    { key: 'pnbhf', id: 'pnb_housing_finance' },
    { key: 'lic', id: 'lic_housing_finance' }
  ];

  const matchedBrand = brandKeywords.find(b => cleanQuery.includes(b.key));

  let filtered = FD_PRODUCTS;

  // Apply filters
  if (matchedBrand) {
    filtered = filtered.filter(p => p.id === matchedBrand.id);
  } else if (typeFilter) {
    filtered = filtered.filter(p => p.type === typeFilter);
  }

  // 3. Sort by rates (maximum rate descending)
  filtered = [...filtered].sort((a, b) => {
    const getMaxRate = (prod: FDProduct) => {
      const rates = prod.rates_range.replace(/%/g, '').split('-').map(Number);
      return Math.max(...rates);
    };
    return getMaxRate(b) - getMaxRate(a);
  });

  return filtered;
};
