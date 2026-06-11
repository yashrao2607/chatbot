# Blostem Fixed Deposit Assistant - System Administration & User Guide

This guide details the complete system architecture, step-by-step instructions to run the services, login credentials, and how to utilize the AI assistant platform.

---

## 1. System Architecture Overview

The Blostem Fixed Deposit Discovery & Portfolio Platform is designed using a **Clean Architecture** model, separating presentation, business logic, and database access.

```mermaid
graph TD
    Client[React Client (Vite)] -->|HTTP / REST| Express[NodeJS Express Server]
    Client -->|Toggle to Mock| Mock[Local Mock Adapter]
    Express -->|Cache History & Session| Redis[(Redis Caching)]
    Express -->|Query User details, FDs, holdings| PG[(PostgreSQL Database)]
```

- **Frontend**: Single Page React Application built with Vite, TypeScript, Redux Toolkit, and styled with Tailwind CSS (styled in a clean, Jio Finance-inspired corporate theme). It features a **Global Floating Chatbot Widget** that stays active across all booking screens, plus a **Dual-Mode API Switcher** (Mock Mode vs. Live Backend Mode).
- **Backend**: NodeJS Express server running on port `8000`. Exposes secure APIs with rate limiters, input sanitizers, JWT authentication, and structured logging (Winston).
- **Database**: PostgreSQL on port `5432` with a unified schema (`blostem_fd`) containing full seed structures (1,576 users and 4,840 active portfolio holdings) and compatibility views mapping to standard query layers.
- **Caching**: Redis on port `6379` caching user chat histories and tracking unauthenticated guest onboarding session steps.

---

## 2. Setup and Startup Instructions

### Prerequisites
Make sure you have the following installed on your machine:
- **NodeJS** (v18 or higher)
- **PostgreSQL** (v14 or higher) running on `localhost:5432`
- **Redis** running on `localhost:6379`

### Environment Configuration
1. **Backend Environment**: A `.env` file should be located at `backend/.env`:
   ```ini
   PORT=8000
   NODE_ENV=development
   JWT_SECRET=blostem_default_super_secure_jwt_token_secret_2026
   JWT_REFRESH_SECRET=blostem_default_refresh_token_secret_key_2026
   DB_HOST=localhost
   DB_PORT=5432
   DB_USER=postgres
   DB_PASSWORD=12345678
   DB_NAME=blostem_fd
   REDIS_URL=redis://localhost:6379
   ```

2. **Database Integration**: Ensure you have restored the unified database `blostem_fd`. If starting fresh, the database is auto-migrated and seeded at backend server startup.

---

### Step 1: Run the Backend Services
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Compile the typescript code:
   ```bash
   npm run build
   ```
4. Start the server in development mode:
   ```bash
   npm run dev
   ```
   *The backend will boot up at `http://localhost:8000`.*
5. Run the Jest unit test suites to confirm everything compiles and runs successfully:
   ```bash
   npm run test
   ```

---

### Step 2: Run the Frontend Client
1. Navigate back to the root directory:
   ```bash
   cd ..
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite dev server:
   ```bash
   npm run dev
   ```
   *The frontend client will boot up at `http://localhost:5173`.*

---

## 3. Login Credentials

To test the system, use any of the seeded, high-fidelity user credentials. Since the frontend and backend are fully synchronized, these logins work in both **Mock Mode** and **Live Backend Mode**:

### Seed Users
| Name | Phone Number (Login ID) | PAN Number (OTP/Verification PIN) | Account No | IFSC Code |
| :--- | :--- | :--- | :--- | :--- |
| **SANDEEP GARG** | `9876543210` | `ABGPG1234H` | `50100482937402` | `HDFC0000123` |
| **SHUBHAM JAIN** | `9953068125` | `ABCPJ5678K` | `90901002938472` | `ICIC0000234` |

*Input the Phone Number on the Login screen, followed by the PAN Number to authenticate.*

---

## 4. How to Use the Dual-Mode Switcher

We have introduced a toggle in the desktop sidebar and mobile header allowing you to switch between API routing modes:

- **Mock API Mode (⚙️ Mock)**:
  - Bypasses any network requirements. Calls are intercepted inside the React application and served from high-fidelity seed data files.
  - Best for offline demonstrations, rapid UI iteration, or sandbox previews.
- **Live Backend Mode (⚡ Live)**:
  - Bypasses mock interceptors and routes all API traffic directly to the NodeJS server at `http://localhost:8000/v3`.
  - Connects to your live PostgreSQL database and Redis server.
  - Books FDs, records audit logs, processes session tokens, and saves chats in real database tables.

---

## 5. Chatbot Features & Valid Prompts

You can interact with the AI assistant either via the **dedicated assistant screen (`/chat`)** or using the **floating chatbot widget** which remains active during the entire Fixed Deposit details and multi-step booking checkout flow.

### Chatbot Intent Catalog & Sample Queries
The chatbot matches your queries and renders rich interactive widgets for the following intents:

#### 1. Onboarding Flow (Guests)
- **What it does**: Guides unauthenticated users through a step-by-step profile creation wizard (Name, PAN, Mobile, DOB, Email) and automatically creates their account.
- **How to trigger**:
  - `"register"`
  - `"onboard"`
  - `"sign up"`
  - `"create account"`

#### 2. FD Rate Discovery & Search
- **What it does**: Renders lists of the top active fixed deposits with their rates.
- **How to trigger**:
  - `"Show best FD rates"`
  - `"Search FDs"`
  - `"Discover best yields"`
  - `"Bajaj Finance rates"`

#### 3. Investment Calculator
- **What it does**: Displays an interactive calculator showing maturity payouts and compounding rates for a ₹1 Lakh deposit.
- **How to trigger**:
  - `"FD Calculator"`
  - `"Calculate my returns"`
  - `"Estimate interest yield"`

#### 4. Portfolio Summary
- **What it does**: Shows your total investment, active FD counts, and total accrued returns.
- **How to trigger**:
  - `"Show my portfolio"`
  - `"What is my total investment?"`
  - `"Show active holdings"`

#### 5. Maturity Timeline Tracker
- **What it does**: Displays a timeline tracking when your deposits will mature.
- **How to trigger**:
  - `"When are my deposits maturing?"`
  - `"Maturity tracking"`
  - `"FD timeline details"`

#### 6. Frequently Asked Questions (FAQs)
- **What it does**: Answers general questions about deposit safety, credit ratings, and RBI regulations.
- **How to trigger**:
  - `"Is investing in small finance banks safe?"`
  - `"What is DICGC insurance?"`
  - `"FAQ"`
