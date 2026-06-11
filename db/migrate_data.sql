-- Database Data Migration and Integration Script
-- Run this inside the production 'blostem_fd' database

CREATE EXTENSION IF NOT EXISTS dblink;

-- =========================================================================
-- 1. SEED DEFAULT DEVELOPMENT USERS (Sandeep & Shubham)
-- =========================================================================
SELECT 'Seeding default development users...';

-- Insert into master_users
INSERT INTO master_users (id, email, mobile_number, password_hash, status, is_kyc_completed, role)
VALUES 
('user_sandeep', 'sandeep.garg@gmail.com', '9876543210', '$2a$10$W2vEskFkH2qj4mXh8Ea1O.oF36T5FkC3J9.yvFwP6l8X7D.b8tJGe', 'ACTIVE', TRUE, 'USER'),
('user_shubham', 'shubham.jain@gmail.com', '9953068125', '$2a$10$W2vEskFkH2qj4mXh8Ea1O.oF36T5FkC3J9.yvFwP6l8X7D.b8tJGe', 'ACTIVE', TRUE, 'USER')
ON CONFLICT (id) DO NOTHING;

-- Insert into user_profile
INSERT INTO user_profile (id, name, pan, mobile, dob, email, account_no, ifsc)
VALUES 
('user_sandeep', 'SANDEEP GARG', 'ABGPG1234H', '9876543210', '1985-05-12', 'sandeep.garg@gmail.com', '50100482937402', 'HDFC0000123'),
('user_shubham', 'SHUBHAM JAIN', 'ABCPJ5678K', '9953068125', '1990-11-20', 'shubham.jain@gmail.com', '90901002938472', 'ICIC0000234')
ON CONFLICT (id) DO NOTHING;


-- =========================================================================
-- 2. IMPORT USERS FROM AUTH.USERS
-- =========================================================================
SELECT 'Importing investors from auth.Users...';

-- Create temp table to store combined user details
CREATE TEMP TABLE temp_import_users (
    id VARCHAR,
    name VARCHAR,
    pan VARCHAR,
    mobile VARCHAR,
    email VARCHAR,
    password_hash VARCHAR,
    is_kyc_completed BOOLEAN,
    created_at TIMESTAMP WITH TIME ZONE
);

-- Fetch users via dblink from auth.Users
INSERT INTO temp_import_users (id, name, pan, mobile, email, password_hash, is_kyc_completed, created_at)
SELECT 
    id::varchar,
    CASE 
        WHEN name LIKE '%:%' OR name IS NULL OR name = '' THEN 'INVESTOR_' || substring(id::varchar, 1, 8)
        ELSE name
    END as name,
    CASE 
        WHEN pan LIKE '%:%' OR pan IS NULL OR LENGTH(pan) != 10 THEN 'PAN' || substring(id::varchar, 1, 7)
        ELSE UPPER(pan)
    END as pan,
    "mobileNumber",
    COALESCE(email, 'user_' || substring(id::varchar, 1, 8) || '@blostem.com'),
    password,
    is_kyc_completed,
    "createdAt"
FROM dblink(
    'dbname=auth port=5432 user=postgres password=12345678', 
    'SELECT id, name, pan, "mobileNumber", email, password, "isKycCompleted", "createdAt" FROM "Users"'
) AS u(
    id uuid, name varchar, pan varchar, "mobileNumber" varchar, email varchar, password varchar, 
    is_kyc_completed boolean, "createdAt" timestamptz
)
WHERE "mobileNumber" IS NOT NULL 
  AND "mobileNumber" != '9876543210' 
  AND "mobileNumber" != '9953068125';

-- Insert into master_users
WITH unique_users AS (
    SELECT *,
           ROW_NUMBER() OVER (PARTITION BY mobile ORDER BY id) as rn_mobile,
           ROW_NUMBER() OVER (PARTITION BY email ORDER BY id) as rn_email
    FROM temp_import_users t
    WHERE NOT EXISTS (
        SELECT 1 FROM master_users m 
        WHERE m.mobile_number = t.mobile OR m.email = t.email OR m.id = t.id
    )
)
INSERT INTO master_users (id, email, mobile_number, password_hash, status, is_kyc_completed, role, created_at)
SELECT id, email, mobile, password_hash, 'ACTIVE', is_kyc_completed, 'USER', created_at
FROM unique_users
WHERE rn_mobile = 1 AND rn_email = 1
ON CONFLICT (id) DO NOTHING;

-- Insert into user_profile
INSERT INTO user_profile (id, name, pan, mobile, dob, email, account_no, ifsc, created_at)
SELECT 
    t.id,
    t.name,
    t.pan,
    t.mobile,
    '1990-01-01',
    t.email,
    COALESCE(b.bank_account, 'ACCT' || substring(t.id, 1, 10)),
    COALESCE(b.ifsc, 'BLST0000123'),
    t.created_at
FROM temp_import_users t
INNER JOIN master_users m ON t.id = m.id
LEFT JOIN dblink(
    'dbname=core_db port=5432 user=postgres password=12345678',
    'SELECT DISTINCT ON ("userId") "userId", "bankAccount", ifsc FROM "BankAccounts"'
) AS b(user_id uuid, bank_account varchar, ifsc varchar) ON t.id::uuid = b.user_id
ON CONFLICT (id) DO NOTHING;


-- =========================================================================
-- 3. IMPORT FD MASTER PRODUCTS FROM CORE_DB
-- =========================================================================
SELECT 'Importing FD products from core_db.Templates...';

INSERT INTO fd_master (
    id, name, min_amount, max_amount, type, rates_range, tenures_range, 
    ratings, about, key_points, faqs, tenure_mappings, logo, 
    senior_citizen_benefit, premature_withdrawal, taxability, created_at, updated_at
)
SELECT 
    t.id::varchar,
    t.display_name,
    t.min_dep,
    t.max_dep,
    t.type,
    t.rates_range,
    t.tenures_range,
    '[]'::jsonb, -- default ratings
    COALESCE(t.about, 'Competitive interest yields and flexible tenure structures offered by issuer.'),
    t.key_points,
    t.faqs,
    t.tenure_mappings,
    COALESCE(org.logo, ''),
    'Extra 0.50% interest p.a. for senior citizens.',
    'Premature withdrawal permitted with a 1.00% penalty on applicable rate.',
    'Interest earned is fully taxable as per your income tax slab.',
    t.created_at,
    t.updated_at
FROM dblink(
    'dbname=core_db port=5432 user=postgres password=12345678', 
    'SELECT id, "displayName", "minimumDeposit", "maximumDeposit", type::text, "interestRate", tenure, "aboutIssuer"->>''description'', "aboutIssuer"->''keyPoints'', "aboutIssuer"->''questions''->''content'', "frequencyTenureMapping", "issuerId", "createdAt", "updatedAt" FROM "Templates"'
) AS t(
    id uuid, display_name varchar, min_dep numeric, max_dep numeric, type varchar, 
    rates_range varchar, tenures_range varchar, about text, key_points jsonb, faqs jsonb, 
    tenure_mappings jsonb, issuer_id uuid, created_at timestamptz, updated_at timestamptz
)
LEFT JOIN dblink(
    'dbname=core_db port=5432 user=postgres password=12345678',
    'SELECT id, logo FROM "Organizations"'
) AS org(id uuid, logo varchar) ON t.issuer_id = org.id
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    min_amount = EXCLUDED.min_amount,
    max_amount = EXCLUDED.max_amount,
    type = EXCLUDED.type,
    rates_range = EXCLUDED.rates_range,
    tenures_range = EXCLUDED.tenures_range,
    about = EXCLUDED.about,
    key_points = EXCLUDED.key_points,
    faqs = EXCLUDED.faqs,
    tenure_mappings = EXCLUDED.tenure_mappings,
    logo = EXCLUDED.logo;


-- =========================================================================
-- 4. SEED SAMPLE INTEREST SLABS (FD_RATES) FROM TEMPLATES
-- =========================================================================
SELECT 'Importing FD interest rate slabs...';

-- Insert standard rates mapped from templates
INSERT INTO fd_rates (fd_id, tenure_months, rate, senior_rate, min_amount, max_amount)
SELECT 
    id,
    12, -- 1 Year
    7.50,
    8.00,
    min_amount,
    max_amount
FROM fd_master
ON CONFLICT DO NOTHING;

INSERT INTO fd_rates (fd_id, tenure_months, rate, senior_rate, min_amount, max_amount)
SELECT 
    id,
    36, -- 3 Years
    8.10,
    8.60,
    min_amount,
    max_amount
FROM fd_master
ON CONFLICT DO NOTHING;


-- =========================================================================
-- 5. IMPORT PORTFOLIO HOLDINGS FROM CORE_DB.FIXEDDEPOSITS
-- =========================================================================
SELECT 'Importing user portfolio holdings from core_db.FixedDeposits...';

INSERT INTO user_portfolio (
    id, user_id, fd_number, bank_id, bank_name, amount, roi, 
    start_date, maturity_date, status, payout_type, tenure_months, 
    interest_earned, maturity_amount, created_at, updated_at
)
SELECT 
    fd.id::varchar,
    fd.user_id::varchar,
    COALESCE(fd.application_id, 'FD-' || substring(fd.id::varchar, 1, 8)),
    fd.template_id::varchar,
    COALESCE(m.name, 'Fixed Deposit Issuer'),
    fd.amount,
    fd.roi,
    fd.created_at::date,
    COALESCE(fd.maturity_date::date, (fd.created_at + COALESCE(fd.tenure, 12) * INTERVAL '1 month')::date),
    CASE 
        WHEN fd.status = 'ACTIVE' AND fd.maturity_date < NOW() THEN 'MATURED'
        WHEN fd.status = 'ACTIVE' AND fd.maturity_date < NOW() + INTERVAL '30 days' THEN 'MATURING_SOON'
        ELSE fd.status
    END,
    fd.payout_type,
    COALESCE(fd.tenure, 12),
    COALESCE(fd.maturity_amt::numeric - fd.amount, 0),
    COALESCE(fd.maturity_amt::numeric, fd.amount),
    fd.created_at,
    fd.updated_at
FROM dblink(
    'dbname=core_db port=5432 user=postgres password=12345678', 
    'SELECT id, "userId", "applicationId", "templateId", "investmentAmount", "interestRate", "createdAt", "maturityDate", status::text, "inpterestPayoutFrequency"::text, "investmentPeriod", "maturityAmount", "updatedAt" FROM "FixedDeposits"'
) AS fd(
    id uuid, user_id uuid, application_id varchar, template_id uuid, amount numeric, roi numeric, 
    created_at timestamptz, maturity_date timestamptz, status varchar, payout_type varchar, 
    tenure integer, maturity_amt varchar, updated_at timestamptz
)
INNER JOIN user_profile u ON fd.user_id::varchar = u.id
INNER JOIN fd_master m ON fd.template_id::varchar = m.id
ON CONFLICT (id) DO NOTHING;


-- =========================================================================
-- 6. POPULATE MATURITY TRACKER FROM PORTFOLIO
-- =========================================================================
SELECT 'Initializing maturity tracker...';

INSERT INTO maturity_tracker (portfolio_id, user_id, maturity_date, status, payout_status, payout_amount)
SELECT 
    id,
    user_id,
    maturity_date,
    CASE WHEN status = 'MATURED' THEN 'PROCESSED' ELSE 'PENDING' END,
    CASE WHEN status = 'MATURED' THEN 'PAID' ELSE 'PENDING' END,
    maturity_amount
FROM user_portfolio
ON CONFLICT DO NOTHING;


-- =========================================================================
-- 7. CLEANUP TEMP TABLES
-- =========================================================================
DROP TABLE IF EXISTS temp_import_users;
SELECT 'Data migration completed successfully!';
