-- Production Database Schema for Blostem fixed deposit platform
-- Database: blostem_fd

-- Enable uuid-ossp extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. MASTER_USERS (Authentication & Identity)
CREATE TABLE IF NOT EXISTS master_users (
    id VARCHAR PRIMARY KEY DEFAULT uuid_generate_v4()::varchar,
    email VARCHAR UNIQUE,
    mobile_number VARCHAR UNIQUE,
    password_hash VARCHAR,
    status VARCHAR DEFAULT 'ACTIVE', -- ACTIVE, LOCKED, INACTIVE
    is_kyc_completed BOOLEAN DEFAULT FALSE,
    role VARCHAR DEFAULT 'USER', -- USER, ADMIN, PARTNER
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. USER_PROFILE (Core User Details)
CREATE TABLE IF NOT EXISTS user_profile (
    id VARCHAR PRIMARY KEY REFERENCES master_users(id) ON DELETE CASCADE,
    name VARCHAR NOT NULL,
    pan VARCHAR NOT NULL,
    mobile VARCHAR NOT NULL,
    dob VARCHAR NOT NULL,
    email VARCHAR NOT NULL,
    account_no VARCHAR,
    ifsc VARCHAR,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. USER_SESSIONS (Active Auth Sessions)
CREATE TABLE IF NOT EXISTS user_sessions (
    id SERIAL PRIMARY KEY,
    user_id VARCHAR REFERENCES user_profile(id) ON DELETE CASCADE,
    token VARCHAR NOT NULL UNIQUE,
    refresh_token VARCHAR NOT NULL UNIQUE,
    ip_address VARCHAR,
    device VARCHAR,
    browser VARCHAR,
    is_active BOOLEAN DEFAULT TRUE,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. USER_JOURNEY (Telemetry & Onboarding Tracker)
CREATE TABLE IF NOT EXISTS user_journey (
    id SERIAL PRIMARY KEY,
    user_id VARCHAR REFERENCES user_profile(id) ON DELETE CASCADE,
    current_page VARCHAR NOT NULL,
    last_page VARCHAR,
    time_spent INTEGER DEFAULT 0, -- in seconds
    journey_state VARCHAR NOT NULL,
    completed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. FD_MASTER (Fixed Deposit Products)
CREATE TABLE IF NOT EXISTS fd_master (
    id VARCHAR PRIMARY KEY,
    name VARCHAR NOT NULL,
    min_amount NUMERIC NOT NULL,
    max_amount NUMERIC NOT NULL,
    type VARCHAR NOT NULL, -- BANK or NBFC
    rates_range VARCHAR NOT NULL,
    tenures_range VARCHAR NOT NULL,
    ratings JSONB DEFAULT '[]'::jsonb,
    about TEXT NOT NULL,
    key_points JSONB DEFAULT '[]'::jsonb,
    faqs JSONB DEFAULT '[]'::jsonb,
    tenure_mappings JSONB DEFAULT '[]'::jsonb,
    logo VARCHAR,
    senior_citizen_benefit TEXT,
    premature_withdrawal TEXT,
    taxability TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. FD_RATES (Interest Slabs)
CREATE TABLE IF NOT EXISTS fd_rates (
    id SERIAL PRIMARY KEY,
    fd_id VARCHAR REFERENCES fd_master(id) ON DELETE CASCADE,
    tenure_months INTEGER NOT NULL,
    rate NUMERIC NOT NULL,
    senior_rate NUMERIC NOT NULL,
    min_amount NUMERIC,
    max_amount NUMERIC,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 7. FD_COMPARISON (User-Initiated Comparisons)
CREATE TABLE IF NOT EXISTS fd_comparison (
    id SERIAL PRIMARY KEY,
    user_id VARCHAR REFERENCES user_profile(id) ON DELETE SET NULL,
    fd_ids VARCHAR[] NOT NULL, -- Array of compared FD IDs
    details JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 8. USER_PORTFOLIO (User FD Holdings)
CREATE TABLE IF NOT EXISTS user_portfolio (
    id VARCHAR PRIMARY KEY,
    user_id VARCHAR REFERENCES user_profile(id) ON DELETE CASCADE,
    fd_number VARCHAR NOT NULL,
    bank_id VARCHAR REFERENCES fd_master(id) ON DELETE CASCADE,
    bank_name VARCHAR NOT NULL,
    amount NUMERIC NOT NULL,
    roi NUMERIC NOT NULL,
    start_date DATE NOT NULL,
    maturity_date DATE,
    status VARCHAR NOT NULL, -- ACTIVE, MATURED, MATURING_SOON
    payout_type VARCHAR NOT NULL, -- MONTHLY, QUARTERLY, CUMULATIVE
    tenure_months INTEGER NOT NULL,
    interest_earned NUMERIC NOT NULL,
    maturity_amount NUMERIC NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 9. MATURITY_TRACKER (Maturity & Payout Monitor)
CREATE TABLE IF NOT EXISTS maturity_tracker (
    id SERIAL PRIMARY KEY,
    portfolio_id VARCHAR REFERENCES user_portfolio(id) ON DELETE CASCADE,
    user_id VARCHAR REFERENCES user_profile(id) ON DELETE CASCADE,
    maturity_date DATE,
    status VARCHAR NOT NULL, -- PENDING, PROCESSED, FAILED
    payout_status VARCHAR NOT NULL, -- PENDING, PAID
    payout_amount NUMERIC NOT NULL,
    alert_sent_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 10. CHAT_HISTORY (User Chat Session Storage)
CREATE TABLE IF NOT EXISTS chat_history (
    id SERIAL PRIMARY KEY,
    user_id VARCHAR REFERENCES user_profile(id) ON DELETE CASCADE,
    message TEXT NOT NULL,
    sender VARCHAR NOT NULL, -- USER or BOT
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 11. CHAT_INTENTS (Chatbot Parser Analytics)
CREATE TABLE IF NOT EXISTS chat_intents (
    id SERIAL PRIMARY KEY,
    chat_history_id INTEGER REFERENCES chat_history(id) ON DELETE CASCADE,
    user_id VARCHAR REFERENCES user_profile(id) ON DELETE CASCADE,
    input_text TEXT NOT NULL,
    detected_intent VARCHAR NOT NULL,
    confidence_score NUMERIC NOT NULL,
    response_type VARCHAR NOT NULL, -- TEMPLATE, DATA, FALLBACK
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 12. AUDIT_LOGS (Security Compliance Logs)
CREATE TABLE IF NOT EXISTS audit_logs (
    id SERIAL PRIMARY KEY,
    user_id VARCHAR REFERENCES user_profile(id) ON DELETE SET NULL,
    action VARCHAR NOT NULL, -- LOGIN, LOGOUT, SEARCH, COMPARE, CALCULATOR, PORTFOLIO_VIEW, MATURITY_VIEW, CHAT_QUERY, API_ACCESS, ADMIN_ACCESS
    ip_address VARCHAR,
    session_id VARCHAR,
    journey_id VARCHAR,
    device VARCHAR,
    browser VARCHAR,
    details JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 13. APPLICATION_LOGS (Backend Errors & Exceptions)
CREATE TABLE IF NOT EXISTS application_logs (
    id SERIAL PRIMARY KEY,
    level VARCHAR NOT NULL, -- info, warn, error
    message TEXT NOT NULL,
    meta JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 14. NOTIFICATIONS (User In-App Notifications)
CREATE TABLE IF NOT EXISTS notifications (
    id SERIAL PRIMARY KEY,
    user_id VARCHAR REFERENCES user_profile(id) ON DELETE CASCADE,
    title VARCHAR NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR NOT NULL, -- ALERT, INFO, TRANSACTION
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 15. ANALYTICS (Platform Latency & CPU Metrics)
CREATE TABLE IF NOT EXISTS analytics (
    id SERIAL PRIMARY KEY,
    metric_name VARCHAR NOT NULL, -- CPU, MEMORY, API_LATENCY, PAGE_VIEW
    metric_value NUMERIC NOT NULL,
    dimensions JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 16. CHATBOT FAQS (Fallback Chatbot Table)
CREATE TABLE IF NOT EXISTS faqs (
    id SERIAL PRIMARY KEY,
    question VARCHAR NOT NULL,
    answer TEXT NOT NULL,
    category VARCHAR,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =========================================================================
-- OPTIMIZATIONS: Indexes for Performance Targets
-- =========================================================================

-- Composite index for quick Login mapping
CREATE INDEX IF NOT EXISTS idx_user_profile_mobile_pan ON user_profile(mobile, UPPER(pan));

-- Search optimizations for FD Discovery (Dashboard and Search under 100ms)
CREATE INDEX IF NOT EXISTS idx_fd_master_type_min_max ON fd_master(type, min_amount, max_amount);

-- Portfolio lookup optimization (Portfolio under 150ms)
CREATE INDEX IF NOT EXISTS idx_user_portfolio_user_status ON user_portfolio(user_id, status);

-- Audit log quick search
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_action ON audit_logs(user_id, action);

-- Maturity alerts lookup
CREATE INDEX IF NOT EXISTS idx_maturity_tracker_date ON maturity_tracker(maturity_date);

-- FAQs search indexing (GIST or GIN on Question is useful for full text searches, or simple B-Tree)
CREATE INDEX IF NOT EXISTS idx_faqs_question ON faqs(question);

-- =========================================================================
-- COMPATIBILITY VIEWS: Zero-Downtime Application Layer Mapping
-- =========================================================================

-- View mapping: user_details -> user_profile
CREATE OR REPLACE VIEW user_details AS
SELECT 
    id, name, pan, mobile, dob, email, account_no, ifsc, created_at
FROM user_profile;

-- View mapping: fixed_deposits -> fd_master
CREATE OR REPLACE VIEW fixed_deposits AS
SELECT 
    id, name, min_amount, max_amount, type, rates_range, tenures_range, 
    ratings, about, key_points, faqs, tenure_mappings, logo, 
    senior_citizen_benefit, premature_withdrawal, taxability, created_at
FROM fd_master;

-- View mapping: user_holdings -> user_portfolio
CREATE OR REPLACE VIEW user_holdings AS
SELECT 
    id, user_id, fd_number, bank_id, bank_name, amount, roi, 
    start_date, maturity_date, status, payout_type, tenure_months, 
    interest_earned, maturity_amount, created_at
FROM user_portfolio;

-- View mapping: user_journeys -> user_journey
CREATE OR REPLACE VIEW user_journeys AS
SELECT 
    id, user_id, current_page, last_page, time_spent, journey_state, completed, created_at
FROM user_journey;
