# Blostem — End-to-End Onboarding & FD Booking Flow

> **Compiled:** June 10, 2026
> **Scope:** The complete user journey from a partner-app login to a confirmed FD booking, plus the KYC, payment, issuer-bank, compliance, and post-booking machinery underneath.
> **Sources:** Blostem public site (homepage, /why-blostem, /fixed-deposits), Blostem engineering blog (video-kyc-at-scale, fd-api-integration-guide-engineers, account-aggregator-fd-distribution, payment-gateway-fd-booking, what-is-fixed-deposit-api-complete-guide), and the Indian regulatory framework Blostem operates within (RBI KYC Master Direction, DPDP Act 2023, DICGC, AA framework, etc.).

---

## Table of Contents

1. [The Two-Layer Architecture — Who Owns What](#1-the-two-layer-architecture--who-owns-what)
2. [Phase 0 — Platform Partner Onboarding (B2B side)](#2-phase-0--platform-partner-onboarding-b2b-side)
3. [Phase 1 — End-User Logs Into the Partner App](#3-phase-1--end-user-logs-into-the-partner-app)
4. [Phase 2 — Discovers FDs (Rate Fetch & Issuer Selection)](#4-phase-2--discovers-fds-rate-fetch--issuer-selection)
5. [Phase 3 — KYC Engine: PAN Verification](#5-phase-3--kyc-engine-pan-verification)
6. [Phase 4 — Aadhaar eKYC (the SIM-binding moment)](#6-phase-4--aadhaar-ekyc-the-sim-binding-moment)
7. [Phase 5 — Video KYC (for new-to-bank customers above thresholds)](#7-phase-5--video-kyc-for-new-to-bank-customers-above-thresholds)
8. [Phase 6 — CKYC & DigiLocker Fallbacks](#8-phase-6--ckyc--digilocker-fallbacks)
9. [Phase 7 — Source Bank Account Verification (Penny Drop)](#9-phase-7--source-bank-account-verification-penny-drop)
10. [Phase 8 — Nominee Addition](#10-phase-8--nominee-addition)
11. [Phase 9 — Mandate Setup (for RDs and e-mandate FDs)](#11-phase-9--mandate-setup-for-rds-and-e-mandate-fds)
12. [Phase 10 — Payment (Multi-Gateway Routing)](#12-phase-10--payment-multi-gateway-routing)
13. [Phase 11 — Issuer Bank FD Booking API](#13-phase-11--issuer-bank-fd-booking-api)
14. [Phase 12 — Confirmation & Certificate](#14-phase-12--confirmation--certificate)
15. [Phase 13 — Post-Booking Webhook Lifecycle](#15-phase-13--post-booking-webhook-lifecycle)
16. [Phase 14 — Recurring Deposits (RD) — The Special Case](#16-phase-14--recurring-deposits-rd--the-special-case)
17. [The KYC State Machine — All 11 States](#17-the-kyc-state-machine--all-11-states)
18. [The Bank-Specific Thresholds Cheat-Sheet](#18-the-bank-specific-thresholds-cheat-sheet)
19. [The Payment Gateway ↔ Bank Mapping](#19-the-payment-gateway--bank-mapping)
20. [The Compliance & Consent Overlay](#20-the-compliance--consent-overlay)
21. [The White-Label Theming Layer](#21-the-white-label-theming-layer)
22. [Account Aggregator 2.0 — The Forward Layer](#22-account-aggregator-20--the-forward-layer)
23. [Quick Reference — Every API Call in Order](#23-quick-reference--every-api-call-in-order)

---

## 1. The Two-Layer Architecture — Who Owns What

Before the flow, you need to understand that Blostem sits in the **middle of a three-party arrangement**. This is critical because regulatory responsibility flows differently from technical responsibility.

```
┌──────────────────────┐     ┌──────────────────────┐     ┌──────────────────────┐
│   ISSUER BANK        │     │   BLOSTEM            │     │   PARTNER PLATFORM   │
│   (Suryoday SFB,     │ <──>│   (Infrastructure    │ <──>│   (Zerodha, Jio,     │
│    Bajaj, Unity…)    │     │    layer — TSP)      │     │    MobiKwik, etc.)   │
└──────────────────────┘     └──────────────────────┘     └──────────────────────┘
        ^                              ^                              ^
   Owns the FD                  Owns the tech                 Owns the user
   Owns the KYC                 Owns the routing              Owns the UI
   Owns the deposit             Owns the payment              Owns the auth
   Owns the customer            Owns the compliance           Owns the funnel
   relationship                 abstraction
```

| Responsibility | Issuer Bank | Blostem | Partner Platform |
|---|---|---|---|
| Regulatory license | Yes — Banking license (RBI) | No — operates as **Technical Service Provider (TSP)** | No — operates as **distribution partner** |
| Holds the deposit | Yes | No | No |
| Issues the FD certificate | Yes | No | No |
| Final KYC approval | Yes — (for NTB customers) | Note: Coordinates, doesn't approve | No |
| Multi-bank integration | N/A | Yes — (10+ banks, one API) | No — (one integration gives them all) |
| KYC methods (PAN, Aadhaar, VKYC, CKYC) | Note: Bank-specific | Yes — Unified engine | No |
| Payment gateway integration | Note: Mandates which gateway | Yes — Routes across 7+ gateways | No |
| White-label UI | No | Yes — (Studio CMS, 102+ design tokens) | Yes — (their brand is what user sees) |
| Consent capture & audit trail | Note: Bank-side audit | Yes — Engine-level | No |
| DICGC insurance disclosure | Yes | Yes — Surfaces it | No |
| Post-booking portfolio | Note: Bank has its own | Yes — Unified across banks | Yes — (renders in their app) |
| Reconciliation | Yes | Yes — (background jobs) | No |
| User authentication | No | No | Yes |

**Key insight:** The bank carries the regulatory weight. Blostem is a **Technical Service Provider (TSP) — not a Payment Aggregator, not a banking correspondent, not a BC**. The platform partner is the front-of-house brand. This is the architecture that lets Zerodha, Jio, or MobiKwik offer FDs without becoming a bank.

---

## 2. Phase 0 — Platform Partner Onboarding (B2B side)

Before any end-user can book an FD, the **partner platform** has to be set up. This is the B2B side — the 7-day go-live that Blostem advertises.

### The 3-Day "White-Label" Path (and 7-Day "Full SDK" Path)

Blostem's /fixed-deposits page describes a 3-day go-live for white-label, 7 days for SDK. Here's what happens:

| Day | What Happens | Who Does It |
|---|---|---|
| **Day 0** | Partner provides: logo, 4 brand colors, font, feature preferences checklist, legal sign-off (T&C, privacy), one technical contact | Partner |
| **Day 1** | Blostem configures: theme (colors/fonts/animations), feature toggles (payments, KYC steps), content (CTAs/messages/errors) — all via Studio CMS, **no code written** | Blostem |
| **Day 2** | Automated accessibility checks, E2E smoke tests on preview URL, partner reviews preview, production deploy → **live** | Joint |

### Under the hood, the partner gets:

1. **API credentials** — `partnerId`, `apiKey`, `secret` (the secret is server-side only, used for webhook signature verification)
2. **Two environments** — sandbox (mock bank responses, test KYC) and production (real)
3. **Studio CMS access** at `/studio/` — drag-and-drop theming, no code
4. **Webhook endpoint** registered (e.g., `https://partner.com/api/fd/webhooks`)
5. **Themable SDK** (`@blostem/fd-sdk` for React; Flutter, Android, iOS variants) OR direct REST API access
6. **Bank activation** — partner picks which issuer banks they want live; Blostem activates those (no engineering on the bank's side is required, since the integrations are pre-built)

### Sample SDK init (React, from Blostem's engineering blog)

```typescript
import { BlostemFD } from '@blostem/fd-sdk';

const fdClient = BlostemFD.init({
  apiKey: process.env.BLOSTEM_API_KEY,
  secret: process.env.BLOSTEM_SECRET,
  environment: 'sandbox', // or 'production'
  partner: { id: 'your-partner-id', name: 'Your App Name' },
  theme: {
    primaryColor: '#2563EB',
    fontFamily: 'Inter, sans-serif',
    borderRadius: '8px',
    mode: 'light', // or 'dark'
  },
  callbacks: {
    onBookingComplete: (booking) => { /* … */ },
    onError: (error) => { /* … */ },
  },
});
```

### The "5 brand personalities" demo (from /fixed-deposits)

Same engine, different skins. Blostem demonstrates the same FD booking flow rendered as:
- **MobiKwik (Playful)** — vibrant blue, pill buttons, bounce animations
- **Jio Financial (Corporate)** — restrained, professional
- **Jupiter (Premium)** — clean, refined
- **GoldenPi (Luxurious)** — heavier typography, gold accents
- **Zerodha (Minimal)** — Spartan, almost utilitarian

The point: 102+ design tokens, 30+ feature toggles, 130+ content strings. Every pixel is partner-controlled.

---

## 3. Phase 1 — End-User Logs Into the Partner App

**This step is on the partner platform, not Blostem.**

Zerodha Kite, JioFinance, MobiKwik, Upstox — each has its own authentication. The user logs in with whatever method that app uses (mobile OTP, biometrics, password, etc.).

**Blostem does not handle user authentication.** The partner passes a `userId` (their own internal user ID) to Blostem's API. There is no shared identity layer.

What Blostem *does* do at this stage: nothing visible. Behind the scenes, when the user lands on the FD section of the partner app, the SDK initializes and is ready to render.

---

## 4. Phase 2 — Discovers FDs (Rate Fetch & Issuer Selection)

The user taps on "Fixed Deposits" or "Savings" in the partner app. The Blostem SDK renders a widget that calls the **Rates API**.

### API call: `GET /v3/rates`

```typescript
const rates = await fdClient.rates.fetch({
  depositAmount: 500000,        // ₹5 lakh
  customerType: 'general',      // or 'senior_citizen'
  payoutType: 'cumulative',     // or 'non-cumulative'
  tenureMonths: 12,             // optional filter
  bankType: 'sfb',              // 'sfb' | 'private' | 'public' | 'nbfc'
  sortBy: 'rate_desc',
});
```

### What the partner gets back

A list of every connected issuer with rates per tenure:

```json
{
  "status": "success",
  "data": {
    "rates": [
      {
        "bankId": "suryoday_sfb",
        "bankName": "Suryoday Small Finance Bank",
        "bankType": "sfb",
        "dicgcInsured": true,
        "tenures": [
          {
            "tenureId": "sur_12m",
            "tenureDays": 365,
            "tenureLabel": "12 Months",
            "interestRate": 8.60,
            "seniorCitizenRate": 9.10,
            "minAmount": 5000,
            "maxAmount": 100000000,
            "compoundingFrequency": "quarterly",
            "maturityAmount": 544300,
            "interestEarned": 44300,
            "isSpecialTenure": false
          }
        ]
      },
      // ... unity_sfb, utkarsh_sfb, shivalik_sfb, bajaj, mahindra, shriram
    ],
    "lastUpdated": "2026-03-01T05:30:00.000Z",
    "totalBanks": 12,
    "totalTenures": 87
  }
}
```

### Caching guidance (from the blog)

- **Client-side:** 30 min (show "Rates as of [timestamp]")
- **Server-side:** 15 min with stale-while-revalidate
- **Webhook-driven:** subscribe to `rates.updated` to invalidate on bank rate revisions

### User selects

- Issuer (bank or NBFC)
- Tenure
- Amount
- (Optionally) senior citizen flag
- (Optionally) cumulative vs non-cumulative payout

The UI is fully partner-branded. The user never sees "Powered by Blostem" (toggleable via `poweredByVisible: false`).

---

## 5. Phase 3 — KYC Engine: PAN Verification

Once the user has selected an issuer, the KYC engine kicks in. **PAN is always first** — it's the foundational identity document for any financial product in India.

### API call: `POST /v3/kyc/verify-pan`

```typescript
const panResult = await fdClient.kyc.verifyPan({
  userId: 'user_123',
  panNumber: 'ABCDE1234F',
  dateOfBirth: '1990-05-15',
});
```

### What happens behind the scenes

Blostem calls out to a **PAN verification service** (likely NSDL, UTIITSL, or a vendor like IDfy, Signzy, or Karza — these are the typical PAN verification providers in India). The vendor checks:

1. PAN format validity (5 letters, 4 digits, 1 letter)
2. PAN exists in the Income Tax database
3. Name on PAN matches what the user entered
4. PAN-Aadhaar linking status (this matters for Aadhaar eKYC later)
5. PAN type (Individual, HUF, Company, etc.)
6. Date of birth on PAN (used to auto-detect senior citizen eligibility)

### Response

```json
{
  "status": "success",
  "data": {
    "verified": true,
    "nameOnPan": "RAHUL SHARMA",
    "panType": "individual",
    "kycStep": "pan_verified"
  }
}
```

### Edge cases (from Blostem's blog)

| Scenario | Handling |
|---|---|
| PAN-Aadhaar name mismatch | Show user the mismatch, offer manual review |
| PAN not found | Retry, allow correction, or escalate |
| PAN already linked to another CKYC | Use existing CKYC record |
| Date of birth indicates senior citizen | Auto-apply senior citizen rates going forward |
| PAN is of a minor | Block; FD booking requires 18+ |

### Consent capture

At this step, the SDK has already shown the user the **purpose of PAN verification** consent screen. Blostem logs: timestamp, exact consent text shown, method of acceptance. This is a regulatory requirement (DPDP + RBI).

**KYC state after this step:** `pan_verified`

---

## 6. Phase 4 — Aadhaar eKYC (the SIM-binding moment)

This is the most interesting step from a regulatory standpoint. **Aadhaar eKYC is OTP-based** — the user enters their 12-digit Aadhaar, an OTP is sent to the mobile number registered with that Aadhaar in UIDAI's database, the user enters the OTP, and UIDAI returns the user's demographic data (name, address, DOB, photo, gender) to the verifying entity.

### Note: The SIM-binding context you asked about

Here's what "SIM binding" actually means in this flow:

1. **The DoT (Department of Telecommunications) regulation** requires every mobile SIM in India to be linked to an Aadhaar number. This is a one-time SIM activation requirement — every SIM in India since 2018 is Aadhaar-linked.
2. **For Aadhaar eKYC to work**, the mobile number receiving the OTP must be the one **registered with UIDAI against that Aadhaar**.
3. **So in practice, "SIM binding" is implicit**: if the user is using a different SIM than the one registered with their Aadhaar, the OTP simply won't arrive, the eKYC will fail, and the user is forced to either:
   - Use the Aadhaar-registered mobile
   - Update their mobile number in Aadhaar (via an enrollment center)
   - Fall back to biometric eKYC at an enrollment center
4. **Blostem doesn't do a separate "SIM binding" check** — the Aadhaar eKYC step itself enforces it through OTP delivery.

So the SIM binding in FD onboarding is a *de facto* check: it happens at the UIDAI layer, not in Blostem's code.

### API call: `POST /v3/kyc/initiate-aadhaar-otp` (step 1)

```typescript
const otpResponse = await fdClient.kyc.initiateAadhaarOtp({
  userId: 'user_123',
  aadhaarNumber: '1234-5678-9012',  // masked in logs
});
```

Behind the scenes:
- Blostem's KYC engine selects the **KYC User Agency (KUA)** / **Authentication User Agency (AUA)** — these are licensed entities (in Blostem's case, they've integrated with one or more of: Karza, IDfy, Signzy, or are themselves a sub-AUA)
- That KUA calls UIDAI's API to request an OTP
- UIDAI generates the OTP, sends it via SMS to the **mobile registered with that Aadhaar** in the CIDR (Central Identities Data Repository)
- Blostem receives a `requestId` from the KUA

### API call: `POST /v3/kyc/verify-aadhaar-otp` (step 2)

```typescript
const verifyResponse = await fdClient.kyc.verifyAadhaarOtp({
  userId: 'user_123',
  requestId: otpResponse.data.requestId,
  otp: '123456',
  consent: true, // explicit consent to share Aadhaar data
});
```

Behind the scenes:
- Blostem → KUA → UIDAI: "verify this OTP for this request"
- UIDAI checks the OTP, returns the **eKYC response** — a digitally signed XML containing:
  - Name (matching PAN)
  - Address
  - Date of birth
  - Photo
  - Gender
  - Mobile hash (the registered mobile, hashed for privacy)
  - Email hash
- Blostem does **NOT store Aadhaar number or biometric data** (per UIDAI's strict data minimization rule). It stores the response XML's hash for audit purposes and the demographic data for the FD application.

### Consent at this step

Mandatory consent text includes:
- Purpose of verification (e.g., "for opening a Fixed Deposit with [Issuer Bank]")
- What data will be accessed (name, address, DOB, photo, mobile)
- Who receives the data (the issuer bank, Blostem, the partner platform)
- Data retention policy
- Revocation rights

Blostem logs timestamp + exact text + acceptance method (per their privacy policy).

### Edge cases

| Scenario | Handling |
|---|---|
| Aadhaar OTP expired (3 min) | Allow re-initiation, max 3 attempts |
| Wrong OTP | Retry with same `requestId` |
| Mobile not registered with Aadhaar | Hard fail; user must update Aadhaar or use biometric eKYC at a center |
| Aadhaar-PAN link not done | Show blocking screen, link Aadhaar to PAN on IT portal |
| Already locked/biometric locked | Fall back to VKYC or offline Aadhaar verification |

**KYC state after this step:** `aadhaar_ekyc_verified`

---

## 7. Phase 5 — Video KYC (for new-to-bank customers above thresholds)

Not every FD needs VKYC. Each issuer sets its own threshold for **New-to-Bank (NTB)** customers. From Blostem's `video-kyc-at-scale` blog:

| Bank | VKYC Threshold (NTB) | Practical Impact |
|---|---|---|
| Unity SFB | ₹1,000 | Effectively mandatory for all FDs |
| Suryoday SFB | ₹90,000 | Required for most meaningful deposits |
| Shivalik SFB | ₹90,000 | Standard |
| Utkarsh SFB | ₹90,000 | Standard |
| IndusInd Bank | ₹90,000 | Standard |
| South Indian Bank | ₹90,000 | Standard |
| NBFCs (Bajaj, Mahindra, Shriram) | N/A | VKYC **not required** |

So the KYC engine has a config layer: "for this bank, for this amount, for this NTB status, do we need VKYC?" The engine routes accordingly.

### The 11-state VKYC machine (from the blog)

```
INITIATED
  ↓
SCHEDULED         ← user picks a time slot within 72 hours
  ↓
IN_PROGRESS       ← video call active
  ↓
COMPLETED ────────┐
  ↓               ↓
FAILED         RESCHEDULED  ← user can retry within 72h window
  ↓
EXPIRED          ← 72h passed, FD cancelled, refund
  ↓
CANCELLED
  ↓
ON_HOLD          ← manual review needed
PENDING_REVIEW
REJECTED
```

### The VKYC flow (after payment is complete)

1. **Payment is done.** The FD is in a "pending VKYC" state — the bank has the money, but won't confirm the FD until VKYC is done.
2. **Scheduling.** User picks a slot within 72 hours. SDK shows available slots from the bank. SMS + push + email reminders.
3. **Pre-flight.** SDK checks camera/mic permissions, network quality, tells user to have PAN + Aadhaar ready.
4. **The call.** A **bank representative** (not a Blostem employee) joins via video. 5–10 minutes:
   - Face matched against Aadhaar/PAN photo
   - User shows original PAN and Aadhaar to camera
   - Liveness checks (blink, turn head, show document at angles)
   - Q&A
   - Session recorded for audit
5. **Post-call.** Approved → FD confirmed. Failed → retry within 72h. Expired → refund.

### Blostem's coordination layer

Blostem normalizes three different VKYC implementations behind one UI:
- **Unity SFB:** bank-managed VKYC, API-based scheduling
- **Suryoday SFB:** third-party VKYC service, redirect flow
- **IndusInd Bank:** in-house VKYC team, direct integration

The partner app sees a single VKYC flow regardless.

### The biggest dropout point

VKYC is the #1 cause of FD booking dropouts. The blog lists the causes and mitigations:

| Dropout Reason | Frequency | Mitigation |
|---|---|---|
| User doesn't schedule within 72h | High | 2hr/24hr/48hr/66hr reminders |
| Camera permission denied | Medium | Pre-flight check |
| Poor network | Medium | Bandwidth test, audio fallback |
| Documents not ready | Medium | Pre-session checklist |
| Technical failure | Low-Med | Auto-reschedule |
| User gives up | Medium | Streamlined flow, time expectations |

**KYC state after VKYC:** `video_kyc_verified` (or `vkyc_required_pending` if user hasn't done it yet)

---

## 8. Phase 6 — CKYC & DigiLocker Fallbacks

Two more KYC methods in the RBI-permitted toolkit:

### CKYC (Central KYC Registry)

Operated by **CERSAI** (Central Registry of Securitisation Asset Reconstruction and Security Interest of India). If a customer has ever done KYC with *any* financial institution (bank, NBFC, insurer, mutual fund), there's a CKYC record.

Blostem's KYC engine first **checks CKYC** before initiating a fresh eKYC:

```typescript
const ckyc = await fdClient.kyc.checkCKYC({
  userId: 'user_123',
  panNumber: 'ABCDE1234F',
});
```

If a record exists, the bank can use it instead of a fresh eKYC. Used by:
- **Bajaj Finance** (as primary)
- **Shriram Finance** (as fallback)
- All other banks (as fallback)

### DigiLocker

Government-issued document wallet operated by DigiLocker (under MeitY). Allows fetching PAN, Aadhaar, driving license, etc. digitally.

Used by:
- **Shriram Finance** (for Aadhaar + PAN verification via DigiLocker fetch)

### The unified KYC engine (from the blog)

Blostem's architecture: a single engine that:
- Checks CKYC first (if exists, may skip eKYC)
- Routes to the right method based on bank + amount + NTB status
- Tracks state across methods (eKYC passes but VKYC fails → engine knows to resume at VKYC)
- Logs everything for audit
- Manages consent at every step

---

## 9. Phase 7 — Source Bank Account Verification (Penny Drop)

The user must fund the FD from a bank account. That bank account needs to be **verified to belong to the user**. The standard method in India is **penny drop verification**.

### How penny drop works

1. User enters their bank account number + IFSC
2. The platform initiates a **₹1 (or ₹2–5) credit** to that account
3. The bank's response includes the **account holder's name** as registered with the bank
4. The platform checks: does the name match the user's KYC name?

### API call: `POST /v3/accounts/verify`

```typescript
const verification = await fdClient.accounts.verify({
  userId: 'user_123',
  accountNumber: '1234567890',
  ifsc: 'HDFC0001234',
  accountHolderName: 'RAHUL SHARMA', // entered by user
});
```

Behind the scenes:
- Blostem routes to the **right payment gateway's penny drop API** (Razorpay, Cashfree, etc. all have this)
- The gateway makes a small IMPS/NEFT credit to the user's account
- The credit is reversed (so net cost is zero)
- The gateway returns the account holder's name as on the bank's records

### Penny drop vs penny-less

- **Penny drop** (default): an actual ₹1 is sent, takes 30–60 seconds
- **Penny-less / penny drop with API name fetch** (Account Aggregator): no money moves, but a bank account verification API is called to fetch the registered name. Faster (instant), but requires the bank to be an FIP in the AA framework.

Blostem's blog on Account Aggregator covers this — penny-less verification via AA is the future, especially for FDs where you don't want to make the user wait.

---

## 10. Phase 8 — Nominee Addition

Per RBI rules, every bank account / FD must have a nominee. The user adds:
- Nominee name
- Relationship (spouse, parent, child, etc.)
- Date of birth (if minor)
- (For minors) guardian details

This is stored with the booking and passed to the issuer bank when the FD is opened.

API call: `POST /v3/bookings/{id}/nominee`

---

## 11. Phase 9 — Mandate Setup (for RDs and e-mandate FDs)

For **Recurring Deposits (RD)**, you need a standing instruction to debit the user's account every month. For one-time FDs, an e-mandate is *optional* but recommended for large amounts (RBI recommends e-mandate authentication for amounts above ₹15,000 per the e-mandate framework).

### e-NACH (electronic National Automated Clearing House)

- Signed once, debits the user's bank account on a fixed date every month
- Used for RDs
- Authentication: Aadhaar OTP or net banking

### UPI e-mandate

- For UPI-anchored recurring payments
- Simpler than e-NACH
- UPI apps (GPay, PhonePe, Paytm) support e-mandate creation

### Blostem's role

The mandate is set up between the user's bank and Blostem (or the issuer's aggregator). On RD creation:
1. User picks installment amount and tenure
2. SDK initiates mandate flow (UPI e-mandate or e-NACH)
3. User authenticates in their bank/UPI app
4. Mandate reference (UMRN for e-NACH, or UPI mandate ID) is stored
5. First installment is debited immediately
6. Subsequent installments auto-debit on the chosen date each month

---

## 12. Phase 10 — Payment (Multi-Gateway Routing)

This is the operational heart. **Each bank mandates a specific payment gateway**, and the partner doesn't have to know which one — Blostem's payment orchestration handles it.

### The bank ↔ gateway mapping (from the blog)

| Bank/NBFC | Payment Gateway | Notes |
|---|---|---|
| IndusInd Bank | Razorpay (dedicated keys) | Bank requires dedicated Razorpay account |
| South Indian Bank | Razorpay (dedicated keys) | Separate Razorpay keys |
| Suryoday SFB | PayU (web) / Cashfree (SDK) | Different gateway per channel |
| Unity SFB | Cashfree | Bank's preferred partner |
| Utkarsh SFB | ZaakPay | Bank's designated gateway |
| Shivalik SFB | ZaakPay / Cashfree | Dual gateway |
| Bajaj Finance | BFL Native PG / PayU | NBFC's own infra |
| Mahindra Finance | Mahindra Native PG | Proprietary system |
| Shriram Finance | Shriram Native PG | Payment-link based |

**7+ different gateway integrations** behind one Blostem API.

### API call: `POST /v3/payments/initiate`

```typescript
const paymentSession = await fdClient.payments.initiate({
  userId: 'user_123',
  bankId: 'suryoday_sfb',
  tenureId: 'sur_12m',
  amount: 500000,
  paymentMethod: 'netbanking', // 'netbanking' | 'upi' | 'neft' | 'rtgs'
});
```

Response:

```json
{
  "status": "success",
  "data": {
    "paymentSessionId": "pay_sess_abc123",
    "gateway": "razorpay",       // Blostem chose this
    "gatewayOrderId": "order_xyz789",
    "amount": 500000,
    "currency": "INR",
    "paymentMethods": ["netbanking", "upi"],
    "expiresAt": "2026-03-01T11:00:00.000Z",
    "callbackUrl": "https://yourapp.com/api/fd/payment-callback"
  }
}
```

### The 3 gateway integration patterns (from the blog)

**Razorpay (server-to-server):**
- Create order → get orderId + key
- Open Razorpay checkout modal
- User pays (UPI/Net Banking)
- Razorpay sends callback
- Platform verifies signature (HMAC-SHA256)
- Payment confirmed

**PayU (redirect + hash):**
- Generate SHA-512 hash: `key|txnid|amount|productinfo|firstname|email|udf1|...|salt`
- Redirect to PayU payment page
- User pays
- PayU POST callback
- Verify reverse hash: `salt|status|...|txnid|key`
- If hash matches → confirmed

**Cashfree (S2S + UPI Intent):**
- Create Cashfree order
- For UPI Intent: separate API call for UPI collect/intent
- User pays
- Verify via Cashfree SDK

**ZaakPay (custom checksum):**
- Generate checksum with ZaakPay encryption key
- Create UPI validate request
- Create UPI order
- User pays
- responseCode 100 = success

**Bank-native (Bajaj, Mahindra, Shriram):**
- Each NBFC has its own API
- Bajaj: API + status polling (no callback)
- Mahindra: redirect + custom callback
- Shriram: payment link generation

### Payment methods ranked (from the blog)

| Method | Success Rate | Speed | UX |
|---|---|---|---|
| UPI Intent | 70-80% | Instant | Opens user's UPI app |
| UPI Collect | 60-70% | 30-60s | User enters VPA |
| Net Banking | 55-65% | 2-5 min | Redirect to bank portal |
| NEFT/RTGS | High (after initiation) | 30 min - 2 hr | User initiates separately |

### UPI deep linking

For UPI Intent, Blostem detects installed UPI apps and presents direct options:

| App | Deep Link |
|---|---|
| Google Pay | `tez://upi/pay` |
| PhonePe | `phonepe://pay` |
| Paytm | `paytmmp://pay` |
| BHIM | `bhim://upi://pay` |
| WhatsApp Pay | `whatsapp://upi/pay` |
| Amazon Pay | `amazonpay://upi/pay` |

### Failure handling (state machine)

```
PENDING → SUCCESS → (FD booking proceeds)
       → FAILED → (notify user, allow retry)
       → TIMEOUT → (background poll for actual status)
```

~20-30% of first payment attempts fail. Standard failures: insufficient balance, gateway timeout, bank decline, user abandonment, double payment (prevented by idempotency), callback loss (recovered by polling).

### The verification step

After the gateway callback:

```typescript
// Server-side callback handler
app.post('/api/fd/payment-callback', async (req, res) => {
  const { paymentSessionId, gatewayPaymentId, status } = req.body;
  const verification = await fdClient.payments.verify({
    paymentSessionId,
    gatewayPaymentId,
  });
  if (verification.data.verified) {
    res.redirect('/fd/booking-pending'); // FD is being booked
  } else {
    res.redirect('/fd/payment-failed');
  }
});
```

**Every callback must be cryptographically verified** — different algorithms per gateway. A single unverified callback could book an FD without actual payment.

### Reconciliation

Background jobs running 24/7:

| Job | Purpose | Frequency |
|---|---|---|
| Pending payment checker | Query gateways for pending status | Every 15 min |
| Reverse feed processor | Sync bank-confirmed account numbers and FD status | Hourly |
| FD status syncer | Match payment status with bank FD records | Every 30 min |

---

## 13. Phase 11 — Issuer Bank FD Booking API

Once payment is verified, Blostem calls the issuer bank's **FD booking API** (or uses the bank's preferred method — some still operate over file uploads, some over API, some via a partner portal).

### API call: `POST /v3/bookings/create`

```typescript
const booking = await fdClient.bookings.create({
  userId: 'user_123',
  bankId: 'suryoday_sfb',
  tenureId: 'sur_12m',
  amount: 500000,
  paymentSessionId: 'pay_sess_abc123',
  nominee: {
    name: 'PRIYA SHARMA',
    relationship: 'spouse',
  },
});
```

### Response (synchronous or asynchronous)

```json
{
  "status": "success",
  "data": {
    "bookingId": "bk_fd_98765",
    "bankReferenceId": "SUR2026030100123",
    "state": "confirmed",
    "bankName": "Suryoday Small Finance Bank",
    "principal": 500000,
    "interestRate": 8.60,
    "tenure": "12 Months",
    "tenureDays": 365,
    "bookingDate": "2026-03-01",
    "maturityDate": "2027-03-01",
    "maturityAmount": 544300,
    "interestEarned": 44300,
    "compounding": "quarterly",
    "payoutType": "cumulative",
    "nominee": {
      "name": "PRIYA SHARMA",
      "relationship": "spouse"
    },
    "certificateUrl": "https://api.blostem.com/certificates/bk_fd_98765.pdf"
  }
}
```

### Booking states

```
payment_pending
  ↓
payment_confirmed
  ↓
processing          ← bank is booking (minutes to hours)
  ↓
confirmed           ← FD live at the bank
  ↓
active              ← earning interest
  ↓
matured             ← reached maturity
  ↓
withdrawn           ← (premature withdrawal) OR renewed
```

For NBFC FDs (no VKYC), the booking is typically synchronous (instant). For SFB FDs above VKYC threshold, booking happens after VKYC completes — async.

---

## 14. Phase 12 — Confirmation & Certificate

The user gets:
- In-app confirmation screen (partner-branded)
- FD receipt (PDF download)
- Bank reference number (the bank's own FD number, e.g., `SUR2026030100123`)
- Blostem's internal booking ID (e.g., `bk_fd_98765`)
- Maturity date and amount
- Certificate URL (hosted by Blostem, sourced from the bank)

---

## 15. Phase 13 — Post-Booking Webhook Lifecycle

This is what makes the integration "live" — webhooks keep the partner app in sync with everything that happens at the bank.

### Webhook events (from the blog)

| Event | When |
|---|---|
| `booking.confirmed` | Bank confirms the FD |
| `booking.rejected` | Bank rejects (KYC issue, amount limit) |
| `fd.maturity_approaching` | T-7 days before maturity |
| `fd.matured` | FD reaches maturity |
| `fd.interest_credited` | For non-cumulative FDs (monthly/quarterly interest paid out) |
| `fd.withdrawn` | Premature withdrawal processed |
| `rates.updated` | Bank changes its FD rates |
| `kyc.expired` | User's KYC needs re-verification |

### Webhook handler

```typescript
app.post('/api/fd/webhooks', async (req, res) => {
  // 1. Verify signature
  const signature = req.headers['x-blostem-signature'];
  const isValid = fdClient.webhooks.verify(req.body, signature);
  if (!isValid) return res.status(401).json({ error: 'Invalid signature' });

  const { event, data } = req.body;

  switch (event) {
    case 'booking.confirmed':  await handleBookingConfirmed(data); break;
    case 'booking.rejected':   await handleBookingRejected(data); break;
    case 'fd.maturity_approaching': await sendMaturityReminder(data); break;
    case 'fd.matured':         await handleMaturity(data); break;
    case 'fd.interest_credited': await updatePortfolio(data); break;
    case 'fd.withdrawn':       await handleWithdrawal(data); break;
    case 'rates.updated':      await invalidateRateCache(); break;
    case 'kyc.expired':        await promptKycRenewal(data); break;
  }

  res.status(200).json({ received: true });
});
```

### Webhook best practices (from the blog)

- **Idempotency:** dedupe by `bookingId` + `event` combination
- **Retries:** Blostem retries failed webhooks 5x with exponential backoff
- **Fast ack:** return HTTP 200 immediately, process async
- **Signature verification:** always verify `x-blostem-signature` header

### Post-booking features in the SDK (from /fixed-deposits)

| Feature | Engagement impact |
|---|---|
| Portfolio dashboard | Weekly engagement driver |
| Maturity alerts (T-30/15/7/1) | 40%+ target open rate |
| Auto-renewal nudges ("Renew at 8.35% with one tap") | Repeat revenue |
| Referral program (WhatsApp sharing) | 5%+ participation target |
| Tax documents (interest certificates, 15H/15G reminders) | Tax season re-engagement |
| Premature withdrawal with penalty calculator | 60%+ reduction in support load |

All toggleable per partner via Studio CMS.

---

## 16. Phase 14 — Recurring Deposits (RD) — The Special Case

RDs are like FDs but with monthly installments. The flow is similar with two key differences:

### Differences from FD

1. **Mandate setup is mandatory** — auto-debit every month
2. **Booking state is different** — there are installment states, not just maturity

### RD lifecycle

```
RD created (with mandate + first installment paid)
  ↓
[Month 1: installment debits] → installment_1_succeeded
[Month 2: installment debits] → installment_2_succeeded
...
[Month N: last installment debits] → installment_n_succeeded
  ↓
RD matured
  ↓
(maturity amount credited to user's source bank account)
```

### Failure handling per installment

If an installment fails (insufficient balance, mandate expired):
- User gets notified
- Bank may pause the RD (some banks have a "2 missed installments → RD cancelled" rule)
- User can re-attempt payment within a grace window
- Blostem's reconciliation jobs catch missed debits and alert the partner

### Special RD tenures

Some banks offer "special" tenures (e.g., 501 days, 1111 days) with higher rates. These surface in the `isSpecialTenure: true` flag in the rates response.

---

## 17. The KYC State Machine — All 11 States

For a single user going through KYC with a single bank, the state machine looks like this:

```
                    ┌──────────┐
                    │ INITIATED│
                    └─────┬────┘
                          ↓
                    ┌──────────┐
              ┌────>│SCHEDULED │  (for VKYC)
              │     └─────┬────┘
              │           ↓
              │     ┌──────────┐
              │     │IN_PROGRESS│
              │     └─────┬────┘
              │           ↓
              │     ┌──────────┐
              │     │COMPLETED │──> (FD confirmed)
              │     └──────────┘
              │           ↓ (failure)
              │     ┌──────────┐
              │     │  FAILED  │
              │     └─────┬────┘
              │           ↓
              │     ┌────────────┐
              └─────┤RESCHEDULED │
                    └─────┬──────┘
                          ↓ (after 72h)
                    ┌──────────┐
                    │ EXPIRED  │──> (FD cancelled, refund)
                    └──────────┘

   Other terminal/intermediate states:
   ┌──────────┐ ┌──────────┐ ┌──────────┐
   │CANCELLED │ │ ON_HOLD  │ │REJECTED  │
   └──────────┘ └──────────┘ └──────────┘

   ┌──────────────┐
   │PENDING_REVIEW│  (manual review by bank)
   └──────────────┘
```

Each transition triggers:
- Customer notification
- Status update to partner app
- Webhook event
- Audit trail entry

---

## 18. The Bank-Specific Thresholds Cheat-Sheet

| Bank | VKYC Threshold (NTB) | DICGC Insured? | Min FD | Special Tenures | Payment Gateway |
|---|---|---|---|---|---|
| Suryoday SFB | ₹90,000 | Yes | ₹5,000 | 181d | PayU / Cashfree |
| Unity SFB | ₹1,000 | Yes | ₹5,000 | 501d, 1111d | Cashfree |
| Utkarsh SFB | ₹90,000 | Yes | ₹5,000 | — | ZaakPay |
| Shivalik SFB | ₹90,000 | Yes | ₹5,000 | — | ZaakPay / Cashfree |
| IndusInd Bank | ₹90,000 | Yes | — | — | Razorpay |
| South Indian Bank | ₹90,000 | Yes | — | — | Razorpay |
| Bajaj Finance | N/A (NBFC) | No | — | — | BFL Native / PayU |
| Mahindra Finance | N/A (NBFC) | No | — | — | Mahindra Native |
| Shriram Finance | N/A (NBFC) | No | — | — | Shriram Native (link) |

**DICGC insurance** applies to scheduled commercial banks and SFBs only, not NBFCs. Up to ₹5 lakh per depositor per bank.

---

## 19. The Payment Gateway ↔ Bank Mapping

```
Razorpay (with dedicated keys)  ──> IndusInd, South Indian Bank
PayU (web, SHA-512 hash)        ──> Suryoday SFB (web)
Cashfree (SDK, UPI Intent)      ──> Suryoday SFB (mobile), Unity SFB, Shivalik SFB
ZaakPay (custom checksum)       ──> Utkarsh SFB, Shivalik SFB
BFL Native PG                   ──> Bajaj Finance
Mahindra Native PG              ──> Mahindra Finance
Shriram Payment Link            ──> Shriram Finance
```

Each gateway integration has:
- Different API specs
- Different authentication (HMAC-SHA256 for Razorpay, SHA-512 hash for PayU, custom for ZaakPay, etc.)
- Different callback formats
- Different error codes
- Different reconciliation processes

Blostem's payment orchestration layer normalizes all of this.

---

## 20. The Compliance & Consent Overlay

Every step has a compliance wrapper. This is what the RBI and DPDP auditors look at.

### Consent capture (per RBI KYC Master Direction + DPDP Act 2023)

| Step | What Must Be Disclosed |
|---|---|
| Aadhaar eKYC | Purpose, data accessed, recipients |
| PAN verification | Why PAN, how data is used |
| VKYC | Recording consent, retention policy, who verifies |
| Data sharing with bank | What's shared, with whom, for what |

Consent record must include:
- Timestamp
- Exact consent text shown
- Method of acceptance (click, biometric, etc.)
- IP/device fingerprint
- Version of consent document

### Regulatory frameworks Blostem operates under

| Regulation | What it requires |
|---|---|
| **RBI KYC Master Direction (2016, updated 2023)** | The 4 KYC methods, OVD list, risk categorization, periodic KYC |
| **PMLA, 2002 + Rules 2005** | Customer identification, record keeping (5 years), suspicious transaction reporting |
| **DPDP Act, 2023** | Consent, data minimization, purpose limitation, right to erasure, data fiduciary obligations |
| **DICGC** | Insurance disclosure (up to ₹5L per depositor per bank) |
| **PMLA Master Direction on KYC (DBR.AML.BC.No.81/14.01.001/2015-16)** | Periodic KYC update, risk-based approach |
| **RBI Digital Lending Rules (2022)** | KFS (Key Fact Sheet), cooling-off period, FLDG limits — applies to upcoming UPI Credit Line product |
| **IT Act, 2000 + SPDI Rules 2011** | Reasonable security practices, sensitive personal data handling |
| **UIDAI circulars** | Aadhaar data handling (no storage, only licensed KUAs/AUAs) |

### What Blostem is NOT

- Not a **Payment Aggregator** (no PA license needed for FD distribution per RBI)
- Not a **Banking Correspondent** (no BC license)
- Not a **mutual fund distributor** (no AMFI registration needed for FDs)
- Not a **SEBI-registered investment advisor** (FDs are not "securities" under SCRA)

FD distribution is one of the **few retail financial products that doesn't require a separate regulator license** — banks authorize their distribution partners directly.

---

## 21. The White-Label Theming Layer

This is the visual magic — the partner app looks like the partner's app, not Blostem.

### Theming happens in three places

1. **Studio CMS** (`/studio/`) — non-technical team can change colors, fonts, animations, content, feature toggles. No code deploy needed.
2. **SDK theme config** — for the React/Flutter/iOS/Android SDK, the partner passes theme tokens at init time:

```typescript
theme: {
  colors: {
    primary: '#2563EB',
    primaryLight: '#3B82F6',
    background: '#FFFFFF',
    surface: '#F8FAFC',
    text: '#0F172A',
    textSecondary: '#64748S',
    success: '#10B981',
    error: '#EF4444',
    warning: '#F59E0B',
  },
  typography: { fontFamily: 'Inter, sans-serif', headingWeight: '700', bodyWeight: '400' },
  shape: { borderRadius: '8px', cardRadius: '12px', buttonRadius: '8px' },
  branding: { logoUrl: 'https://yourapp.com/logo.svg', appName: 'Your App', poweredByVisible: false },
}
```

3. **Server-side CMS overrides** — push theme/content changes without SDK updates. Useful for A/B tests, seasonal campaigns, regulatory disclaimer updates.

### What can be customized

| Category | Customizable |
|---|---|
| Visual | Brand colors, fonts, logos, button styles, animations, light/dark mode, mobile-first responsive |
| Content | CTAs, headers, body copy, error messages, success states, nudge copy, legal disclaimers, T&C text |
| Features | Payment methods (UPI/NB/NEFT toggle), KYC steps to show/skip, referral rewards, post-booking features |
| Brand personality | Premium, Playful, Minimal, Corporate, Luxurious — 5 preset themes that change the entire UI tone |

### What's NOT customizable

- Compliance screens (consent text, DICGC disclosure — these have regulatory minimums)
- KYC flow logic (engine decides which methods to use)
- Security headers, encryption
- Audit trail format

---

## 22. Account Aggregator 2.0 — The Forward Layer

AA is **not yet universally live for FD booking**, but Blostem's blog on it lays out the roadmap.

### The 4 AA participants

| Role | Function | Examples |
|---|---|---|
| **FIP** (Financial Information Provider) | Holds the user's data | Banks, MF houses, insurers |
| **FIU** (Financial Information User) | Requests and uses the data | FD distribution platforms |
| **AA** (Account Aggregator) | Pipes the data with consent | CAMS Finserv, Finvu, OneMoney, NADL |
| **Customer** | Owns the data, grants consent | End user |

### What AA unlocks for FD

| Without AA | With AA |
|---|---|
| User types income, occupation | Pulled from salary credits in bank statements |
| Manual bank account entry + penny drop | Verified bank account from FIP |
| "Show all rates" | Personalized rate matching based on actual financials |
| Manual address entry | Address verified from bank records |
| ~60-70% application completion | ~80-90% |
| 8-12 min to complete | 3-5 min |

### Future innovations AA enables

- **Proactive FD recommendations** — "You have ₹25K unspent this month, move it to a 9% FD"
- **Automated savings rules** — "Auto-book FDs when savings balance > ₹50K at month end"
- **Renewal intelligence** — "Your income grew 20% since this FD; consider a larger renewal"
- **Multi-bank portfolio optimization** — "You have ₹6L in one bank; split across 2 for full DICGC coverage"

Blostem's blog post on AA frames it as "the next evolution" — turning a standardized booking flow into a personalized financial experience.

---

## 23. Quick Reference — Every API Call in Order

Here's the complete sequence, with HTTP-style pseudo-calls (some names are inferred from blog code; exact endpoint names are inferred from the `v2/v3/v4` versioning in robots.txt):

| # | Call | Purpose | When |
|---|---|---|---|
| 1 | `POST /v3/sdk/init` | Initialize SDK with credentials, theme, callbacks | App load (once) |
| 2 | `GET /v3/rates` | Fetch rates for selected amount/tenure/customer type | User opens FD screen |
| 3 | `POST /v3/kyc/status` | Check if user has KYC with this bank | User selects issuer |
| 4 | `POST /v3/kyc/verify-pan` | PAN verification | If KYC incomplete |
| 5 | `POST /v3/kyc/initiate-aadhaar-otp` | Aadhaar OTP request | If KYC incomplete |
| 6 | `POST /v3/kyc/verify-aadhaar-otp` | Aadhaar OTP verify | If Aadhaar eKYC required |
| 7 | `POST /v3/kyc/check-ckyc` | CKYC lookup (if bank uses CKYC) | Optional fast path |
| 8 | `POST /v3/kyc/schedule-vkyc` | Schedule video KYC (if required) | For NTB above threshold |
| 9 | `POST /v3/accounts/verify` | Penny drop on source bank | User enters source account |
| 10 | `POST /v3/payments/initiate` | Start payment with right gateway | User clicks Pay |
| 11 | `POST /v3/payments/verify` | Verify payment from gateway callback | Gateway callback received |
| 12 | `POST /v3/bookings/create` | Book the FD at the issuer | After payment verified |
| 13 | `GET /v3/bookings/{id}` | Poll booking status (if async) | Optional, for async banks |
| 14 | `GET /v3/portfolio/list` | Get user's portfolio | User views portfolio |
| 15 | `POST /v3/bookings/{id}/withdraw` | Premature withdrawal | User requests |
| 16 | `POST /v3/bookings/{id}/renew` | Renew at maturity | User requests |

### Inbound webhooks (Blostem → partner)

| Event | Meaning |
|---|---|
| `booking.confirmed` | Bank confirmed the FD |
| `booking.rejected` | Bank rejected (with reason) |
| `kyc.expired` | KYC needs re-verification |
| `fd.maturity_approaching` | T-7 days |
| `fd.matured` | Reached maturity |
| `fd.interest_credited` | Non-cumulative interest paid |
| `fd.withdrawn` | Premature withdrawal done |
| `rates.updated` | Bank revised rates |
| `payment.failed` | Payment failed (terminal) |

---

## Appendix: Glossary

| Term | Meaning |
|---|---|
| **AUA / KUA** | Authentication User Agency / KYC User Agency — licensed entities that call UIDAI for Aadhaar auth |
| **BaaS** | Banking-as-a-Service |
| **CERSAI** | Central Registry of Securitisation Asset Reconstruction and Security Interest of India — operates CKYC |
| **CKYC** | Central KYC — a single KYC record that any FI can look up |
| **DICGC** | Deposit Insurance and Credit Guarantee Corporation — insures bank deposits up to ₹5L |
| **DPDPA** | Digital Personal Data Protection Act, 2023 |
| **eKYC** | Electronic KYC (Aadhaar-based, OTP) |
| **e-NACH** | Electronic National Automated Clearing House — for recurring debits |
| **FIP / FIU** | Financial Information Provider / User (in AA framework) |
| **FLDG** | First Loss Default Guarantee (digital lending) |
| **KFS** | Key Fact Sheet (digital lending disclosure) |
| **NBFC** | Non-Banking Financial Company |
| **NTB** | New-to-Bank customer |
| **OVD** | Officially Valid Document (per RBI KYC) |
| **PMLA** | Prevention of Money Laundering Act |
| **RSC** | React Server Components (Blostem's website uses Next.js RSC) |
| **SFB** | Small Finance Bank |
| **TSP** | Technical Service Provider — Blostem's regulatory position |
| **UIDAI** | Unique Identification Authority of India — Aadhaar |
| **VKYC** | Video KYC |
| **VAPT** | Vulnerability Assessment and Penetration Testing |

---

*End of technical deep-dive.*
