import fs from 'fs';
import path from 'path';
import { db } from '../config/db';
import { logger } from '../config/logger';

// Relative path back to the parent db/parsed folder
const parsedDir = path.resolve(__dirname, '../../../db/parsed');

const targetIssuers: Record<string, string> = {
  "Unity Small Finance Bank": "unity_sfb",
  "Suryoday Bank": "suryoday_sfb",
  "Utkarsh Small Finance Bank": "utkarsh_sfb",
  "IndusInd Bank": "indusind_bank",
  "Bajaj Finance Ltd": "bajaj_finance",
  "Shriram Finance": "shriram_finance"
};

const logoMapping: Record<string, string> = {
  "unity_sfb": "https://www.unitybank.co.in/images/logo.png",
  "suryoday_sfb": "https://www.suryodaybank.com/assets/images/logo.png",
  "utkarsh_sfb": "https://www.utkarsh.bank/assets/images/logo.png",
  "indusind_bank": "https://www.indusind.com/content/dam/indusind-corporate/logo.png",
  "bajaj_finance": "https://www.bajajfinserv.in/content/dam/bajajfinserv/header/header-logo.png",
  "shriram_finance": "https://www.shriramfinance.in/assets/images/logo.png"
};

export const runSeeders = async () => {
  logger.info('Starting database seeding...');
  const client = await db.getClient();
  try {
    await client.query('BEGIN');

    // 1. Seed Users
    logger.info('Seeding default users...');
    const seedUsers = [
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

    for (const u of seedUsers) {
      await client.query(
        `INSERT INTO user_details (id, name, pan, mobile, dob, email, account_no, ifsc)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         ON CONFLICT (id) DO NOTHING`,
        [u.id, u.name, u.pan, u.mobile, u.dob, u.email, u.accountNo, u.ifsc]
      );
    }

    // 2. Seed FD Products
    logger.info('Seeding fixed deposit products from templates...');
    const templatesPath = path.join(parsedDir, 'templates.json');
    let fdProducts: any[] = [];

    if (fs.existsSync(templatesPath)) {
      const templates = JSON.parse(fs.readFileSync(templatesPath, 'utf-8'));
      for (const t of templates) {
        const name = t[4];
        const status = t[15];
        if (name in targetIssuers && status === 'ACTIVE') {
          let metadata: any = {};
          try {
            metadata = JSON.parse(t[1] || '{}');
          } catch (e) {}

          let tenures: any[] = [];
          try {
            tenures = JSON.parse(t[6] || '[]');
          } catch (e) {}

          let ratings: any[] = [];
          try {
            ratings = JSON.parse(t[16] || '[]');
          } catch (e) {}

          const id = targetIssuers[name];
          fdProducts.push({
            id,
            name,
            minAmount: parseInt(t[11] || t[2] || '5000'),
            maxAmount: parseInt(t[9] || '10000000'),
            type: t[20] || 'BANK',
            ratesRange: t[7] || '6.00% - 8.50%',
            tenuresRange: t[8] || '1Y - 5Y',
            ratings,
            about: metadata.about?.description || `${name} offers competitive Fixed Deposit accounts tailored to safeguard your savings and maximise wealth accumulation.`,
            keyPoints: metadata.keyPoints || ["Highest Yielding Rates", "DICGC Safe & Insured", "Flexible payout options", "Nomination facility available"],
            faqs: metadata.questions?.content || [
              { title: "Is my investment secure?", description: "Yes, all deposits are strictly regulated. Bank accounts are insured up to ₹5 Lakhs by DICGC." },
              { title: "Can I do a premature withdrawal?", description: "Yes, withdrawals are permitted after the lock-in period, subject to a minor rate penalty." }
            ],
            tenureMappings: tenures,
            logo: logoMapping[id] || '',
            seniorCitizenBenefit: metadata.seniorCitizon?.description || "Extra 0.50% p.a. yield for Senior Citizens",
            prematureWithdrawal: metadata.lockin?.title || "Withdrawal allowed after lock-in period",
            taxability: "Taxable as per your income tax slab. TDS is deducted if interest exceeds ₹40,000 (₹50,000 for senior citizens) in a financial year."
          });
        }
      }
    } else {
      logger.warn('templates.json not found, seeding with default FD configurations');
      // Fallback pre-seeded FD products if templates.json is missing
      fdProducts = Object.entries(targetIssuers).map(([name, id]) => ({
        id,
        name,
        minAmount: 5000,
        maxAmount: 10000000,
        type: name.includes('Bank') ? 'BANK' : 'NBFC',
        ratesRange: '6.50% - 8.60%',
        tenuresRange: '1Y - 3Y',
        ratings: [{ text: "CRISIL AAA/Stable", color: "green", textColor: "white" }],
        about: `${name} Fixed Deposit scheme offers attractive interest rates.`,
        keyPoints: ["No lock-in", "High security", "Flexible payouts"],
        faqs: [],
        tenureMappings: [],
        logo: logoMapping[id] || '',
        seniorCitizenBenefit: "Extra 0.50% interest p.a.",
        prematureWithdrawal: "Premature withdrawal permitted with 1% penalty",
        taxability: "TDS applicable as per Income Tax rules"
      }));
    }

    for (const p of fdProducts) {
      await client.query(
        `INSERT INTO fixed_deposits (
          id, name, min_amount, max_amount, type, rates_range, tenures_range, 
          ratings, about, key_points, faqs, tenure_mappings, logo, 
          senior_citizen_benefit, premature_withdrawal, taxability
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
         ON CONFLICT (id) DO UPDATE SET
          name = EXCLUDED.name,
          min_amount = EXCLUDED.min_amount,
          max_amount = EXCLUDED.max_amount,
          type = EXCLUDED.type,
          rates_range = EXCLUDED.rates_range,
          tenures_range = EXCLUDED.tenures_range,
          ratings = EXCLUDED.ratings,
          about = EXCLUDED.about,
          key_points = EXCLUDED.key_points,
          faqs = EXCLUDED.faqs,
          tenure_mappings = EXCLUDED.tenure_mappings,
          logo = EXCLUDED.logo,
          senior_citizen_benefit = EXCLUDED.senior_citizen_benefit,
          premature_withdrawal = EXCLUDED.premature_withdrawal,
          taxability = EXCLUDED.taxability`,
        [
          p.id, p.name, p.minAmount, p.maxAmount, p.type, p.ratesRange, p.tenuresRange,
          JSON.stringify(p.ratings), p.about, JSON.stringify(p.keyPoints), JSON.stringify(p.faqs),
          JSON.stringify(p.tenureMappings), p.logo, p.seniorCitizenBenefit, p.prematureWithdrawal, p.taxability
        ]
      );
    }

    // 3. Seed Holdings
    logger.info('Seeding user portfolio holdings...');
    const seedHoldings = [
      {
        id: "fd_sandeep_1",
        userId: "user_sandeep",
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
        userId: "user_sandeep",
        fdNumber: "FD-UNI-9938201",
        bankId: "unity_sfb",
        bankName: "Unity Small Finance Bank",
        amount: 500000,
        roi: 8.60,
        startDate: "2026-01-15",
        maturityDate: "2026-07-15",
        status: "MATURING_SOON",
        payoutType: "QUARTERLY",
        tenureMonths: 6,
        interestEarned: 21740,
        maturityAmount: 521740
      },
      {
        id: "fd_sandeep_3",
        userId: "user_sandeep",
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
      },
      {
        id: "fd_shubham_1",
        userId: "user_shubham",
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
        userId: "user_shubham",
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
    ];

    for (const h of seedHoldings) {
      await client.query(
        `INSERT INTO user_holdings (
          id, user_id, fd_number, bank_id, bank_name, amount, roi, 
          start_date, maturity_date, status, payout_type, tenure_months, 
          interest_earned, maturity_amount
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
         ON CONFLICT (id) DO NOTHING`,
        [
          h.id, h.userId, h.fdNumber, h.bankId, h.bankName, h.amount, h.roi,
          h.startDate, h.maturityDate, h.status, h.payoutType, h.tenureMonths,
          h.interestEarned, h.maturityAmount
        ]
      );
    }

    // 4. Seed Chatbot FAQs
    logger.info('Seeding platform chatbot FAQs...');
    const faqsPath = path.join(parsedDir, 'faqs.json');
    if (fs.existsSync(faqsPath)) {
      const faqsData = JSON.parse(fs.readFileSync(faqsPath, 'utf-8'));
      
      // Clean previous FAQs
      await client.query('DELETE FROM faqs');

      for (const row of faqsData) {
        const category = row[3];
        const contentStr = row[4];
        
        let questionsList: any[] = [];
        try {
          questionsList = JSON.parse(contentStr || '[]');
        } catch (e) {}

        for (const item of questionsList) {
          if (item.question && item.answer) {
            // Clean HTML tags from answers
            const cleanAnswer = item.answer.replace(/<[^>]*>/g, '').replace(/&lt;[^&]*&gt;/g, '').trim();
            await client.query(
              `INSERT INTO faqs (question, answer, category)
               VALUES ($1, $2, $3)`,
              [item.question.trim(), cleanAnswer, category]
            );
          }
        }
      }
      logger.info('FAQs seeding completed.');
    } else {
      logger.warn('faqs.json not found, seeding default chatbot Q&As');
      const defaultFaqs = [
        { q: "What is an FD?", a: "A Fixed Deposit is a financial instrument where you invest a lump sum for a fixed tenure at a predetermined rate of interest.", cat: "general" },
        { q: "What is DICGC insurance?", a: "DICGC provides insurance cover up to ₹5 Lakhs for both principal and interest amounts on bank fixed deposits.", cat: "security" },
        { q: "How is interest calculated?", a: "Interest can be simple or compounded quarterly depending on whether you choose cumulative or non-cumulative options.", cat: "calculator" }
      ];
      for (const item of defaultFaqs) {
        await client.query(
          `INSERT INTO faqs (question, answer, category) VALUES ($1, $2, $3)`,
          [item.q, item.a, item.cat]
        );
      }
    }

    // 4.1 Seed Detailed 12-Step Onboarding Journey FAQs
    logger.info('Seeding onboarding journey step FAQs...');
    const onboardingJourneyFaqs = [
      {
        q: "What is Step 1 of the booking journey?",
        a: "Step 1 is the Fixed Deposit Discovery Screen. On this screen, users can explore our Fixed Deposit options from different bank and NBFC issuers (like Mahindra Finance or Shivalik SFB). Each product card displays the interest rate range, minimum investment, tenure range, lock-in period, ratings (e.g., CRISIL AAA), and an 'Invest now' button.",
        cat: "onboarding"
      },
      {
        q: "What is Step 2 of the booking journey?",
        a: "Step 2 is Tenure and Plan Selection. After choosing an issuer, the user selects a specific tenure and interest rate. This screen features a 'Sr. Citizen' toggle to receive extra interest benefits (e.g., +0.35% p.a.), filter chips for 'Short Term', 'Medium Term', and 'Long Term', a list of all plans, and an info box detailing premature withdrawal policies. Clicking 'Proceed' moves the user forward.",
        cat: "onboarding"
      },
      {
        q: "What is Step 3 of the booking journey?",
        a: "Step 3 is the Calculator and Payout Selection page. Here, the user enters their deposit amount (supported by quick select chips like ₹50K, ₹1L, ₹2L) and views estimated interest gains and maturity value. The user also selects their interest payout choice (Cumulative/At Maturity, Monthly, or Quarterly) and action on maturity (Refund or Renew) before proceeding.",
        cat: "onboarding"
      },
      {
        q: "What is Step 4 of the booking journey?",
        a: "Step 4 is Mobile Number verification. The user enters their 10-digit mobile number to initiate the authentication process. A security disclaimer is displayed ensuring data safety before they click 'Send OTP'.",
        cat: "onboarding"
      },
      {
        q: "What is Step 5 of the booking journey?",
        a: "Step 5 is OTP Verification. The user enters the 6-digit One-Time Password sent to their mobile number. This screen includes a 6-digit numeric entry layout with individual highlight boxes, a resend timer link, and a 'Verify OTP' button.",
        cat: "onboarding"
      },
      {
        q: "What is Step 6 of the booking journey?",
        a: "Step 6 is PAN Verification. The user enters their 10-character PAN number. The system retrieves and confirms the user's name from the Income Tax database and displays a verification card with active/verified status details.",
        cat: "onboarding"
      },
      {
        q: "What is Step 7 of the booking journey?",
        a: "Step 7 is Aadhaar e-KYC Verification. It represents a secure digital fingerprint scan or OTP loading screen to authenticate the user's identity under UIDAI guidelines. It features a scanning liveness indicator and a progress bar.",
        cat: "onboarding"
      },
      {
        q: "What is Step 8 of the booking journey?",
        a: "Step 8 is Personal Details collection. The user verifies their pre-filled name and DOB, and inputs their Email Address, Father's Name (as on PAN card), Gender (Male/Female/Transgender chips), Marital Status, Resident Status, and a tax residency declaration before clicking 'Next'.",
        cat: "onboarding"
      },
      {
        q: "What is Step 9 of the booking journey?",
        a: "Step 9 is Professional Details collection. The user selects their Educational Qualification (Undergraduate, Graduate, Post Graduate, Professional), Annual Income slab, and Occupation Type using touch-friendly chips, then clicks 'Next'.",
        cat: "onboarding"
      },
      {
        q: "What is Step 10 of the booking journey?",
        a: "Step 10 is Nominee Input. Per RBI guidelines, nomination is required for fixed deposits. The user enters the nominee's full name, date of birth, relationship from a dropdown, and toggles whether the nominee's address matches the applicant's or should show in the FD advice.",
        cat: "onboarding"
      },
      {
        q: "What is Step 11 of the booking journey?",
        a: "Step 11 is the Nominee Review screen. The user reviews a summary of the entered nominee details (Name, Relationship, and Date of Birth). If any changes are needed, they can click 'Edit'; otherwise, they click 'Confirm'.",
        cat: "onboarding"
      },
      {
        q: "What is Step 12 of the booking journey?",
        a: "Step 12 is the Checkout and Overview screen. This final screen displays a complete breakdown of the investment details (amount, tenure, gains, maturity date, payout choice), bank account and nominee summary, legal consent disclosures, and politically exposed person (PEP) checkboxes. Clicking the 'Invest' button proceeds to payment gateway execution.",
        cat: "onboarding"
      }
    ];

    for (const item of onboardingJourneyFaqs) {
      await client.query(
        `INSERT INTO faqs (question, answer, category) VALUES ($1, $2, $3)`,
        [item.q, item.a, item.cat]
      );
    }

    await client.query('COMMIT');
    logger.info('Database seeding completed successfully.');
  } catch (error) {
    await client.query('ROLLBACK');
    logger.error('Database seeding failed', error);
    throw error;
  } finally {
    client.release();
  }
};
