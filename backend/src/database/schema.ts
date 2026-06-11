import { db } from '../config/db';
import { logger } from '../config/logger';

export const runMigrations = async () => {
  const client = await db.getClient();
  try {
    logger.info('Starting production database migrations...');
    await client.query('BEGIN');

    // 1. MASTER_USERS
    await client.query(`
      CREATE TABLE IF NOT EXISTS master_users (
        id VARCHAR PRIMARY KEY,
        email VARCHAR UNIQUE,
        mobile_number VARCHAR UNIQUE,
        password_hash VARCHAR,
        status VARCHAR DEFAULT 'ACTIVE',
        is_kyc_completed BOOLEAN DEFAULT FALSE,
        role VARCHAR DEFAULT 'USER',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // 2. USER_PROFILE
    await client.query(`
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
      )
    `);

    // 3. USER_SESSIONS
    await client.query(`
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
      )
    `);

    // 4. USER_JOURNEY
    await client.query(`
      CREATE TABLE IF NOT EXISTS user_journey (
        id SERIAL PRIMARY KEY,
        user_id VARCHAR REFERENCES user_profile(id) ON DELETE CASCADE,
        current_page VARCHAR NOT NULL,
        last_page VARCHAR,
        time_spent INTEGER DEFAULT 0,
        journey_state VARCHAR NOT NULL,
        completed BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // 5. FD_MASTER
    await client.query(`
      CREATE TABLE IF NOT EXISTS fd_master (
        id VARCHAR PRIMARY KEY,
        name VARCHAR NOT NULL,
        min_amount NUMERIC NOT NULL,
        max_amount NUMERIC NOT NULL,
        type VARCHAR NOT NULL,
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
      )
    `);

    // 6. FD_RATES
    await client.query(`
      CREATE TABLE IF NOT EXISTS fd_rates (
        id SERIAL PRIMARY KEY,
        fd_id VARCHAR REFERENCES fd_master(id) ON DELETE CASCADE,
        tenure_months INTEGER NOT NULL,
        rate NUMERIC NOT NULL,
        senior_rate NUMERIC NOT NULL,
        min_amount NUMERIC,
        max_amount NUMERIC,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // 7. FD_COMPARISON
    await client.query(`
      CREATE TABLE IF NOT EXISTS fd_comparison (
        id SERIAL PRIMARY KEY,
        user_id VARCHAR REFERENCES user_profile(id) ON DELETE SET NULL,
        fd_ids VARCHAR[] NOT NULL,
        details JSONB DEFAULT '{}'::jsonb,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // 8. USER_PORTFOLIO
    await client.query(`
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
        status VARCHAR NOT NULL,
        payout_type VARCHAR NOT NULL,
        tenure_months INTEGER NOT NULL,
        interest_earned NUMERIC NOT NULL,
        maturity_amount NUMERIC NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // 9. MATURITY_TRACKER
    await client.query(`
      CREATE TABLE IF NOT EXISTS maturity_tracker (
        id SERIAL PRIMARY KEY,
        portfolio_id VARCHAR REFERENCES user_portfolio(id) ON DELETE CASCADE,
        user_id VARCHAR REFERENCES user_profile(id) ON DELETE CASCADE,
        maturity_date DATE,
        status VARCHAR NOT NULL,
        payout_status VARCHAR NOT NULL,
        payout_amount NUMERIC NOT NULL,
        alert_sent_at TIMESTAMP WITH TIME ZONE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // 10. CHAT_HISTORY
    await client.query(`
      CREATE TABLE IF NOT EXISTS chat_history (
        id SERIAL PRIMARY KEY,
        user_id VARCHAR REFERENCES user_profile(id) ON DELETE CASCADE,
        message TEXT NOT NULL,
        sender VARCHAR NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // 11. CHAT_INTENTS
    await client.query(`
      CREATE TABLE IF NOT EXISTS chat_intents (
        id SERIAL PRIMARY KEY,
        chat_history_id INTEGER REFERENCES chat_history(id) ON DELETE CASCADE,
        user_id VARCHAR REFERENCES user_profile(id) ON DELETE CASCADE,
        input_text TEXT NOT NULL,
        detected_intent VARCHAR NOT NULL,
        confidence_score NUMERIC NOT NULL,
        response_type VARCHAR NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // 12. AUDIT_LOGS
    await client.query(`
      CREATE TABLE IF NOT EXISTS audit_logs (
        id SERIAL PRIMARY KEY,
        user_id VARCHAR REFERENCES user_profile(id) ON DELETE SET NULL,
        action VARCHAR NOT NULL,
        ip_address VARCHAR,
        session_id VARCHAR,
        journey_id VARCHAR,
        device VARCHAR,
        browser VARCHAR,
        details JSONB DEFAULT '{}'::jsonb,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // 13. APPLICATION_LOGS
    await client.query(`
      CREATE TABLE IF NOT EXISTS application_logs (
        id SERIAL PRIMARY KEY,
        level VARCHAR NOT NULL,
        message TEXT NOT NULL,
        meta JSONB DEFAULT '{}'::jsonb,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // 14. NOTIFICATIONS
    await client.query(`
      CREATE TABLE IF NOT EXISTS notifications (
        id SERIAL PRIMARY KEY,
        user_id VARCHAR REFERENCES user_profile(id) ON DELETE CASCADE,
        title VARCHAR NOT NULL,
        message TEXT NOT NULL,
        type VARCHAR NOT NULL,
        is_read BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // 15. ANALYTICS
    await client.query(`
      CREATE TABLE IF NOT EXISTS analytics (
        id SERIAL PRIMARY KEY,
        metric_name VARCHAR NOT NULL,
        metric_value NUMERIC NOT NULL,
        dimensions JSONB DEFAULT '{}'::jsonb,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // 16. CHATBOT FAQS
    await client.query(`
      CREATE TABLE IF NOT EXISTS faqs (
        id SERIAL PRIMARY KEY,
        question VARCHAR NOT NULL,
        answer TEXT NOT NULL,
        category VARCHAR,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Indices for performance scaling
    await client.query('CREATE INDEX IF NOT EXISTS idx_user_profile_mobile_pan ON user_profile(mobile, UPPER(pan))');
    await client.query('CREATE INDEX IF NOT EXISTS idx_fd_master_type_min_max ON fd_master(type, min_amount, max_amount)');
    await client.query('CREATE INDEX IF NOT EXISTS idx_user_portfolio_user_status ON user_portfolio(user_id, status)');
    await client.query('CREATE INDEX IF NOT EXISTS idx_audit_logs_user_action ON audit_logs(user_id, action)');
    await client.query('CREATE INDEX IF NOT EXISTS idx_maturity_tracker_date ON maturity_tracker(maturity_date)');
    await client.query('CREATE INDEX IF NOT EXISTS idx_faqs_question ON faqs(question)');

    // Backward compatibility VIEWS
    await client.query(`
      CREATE OR REPLACE VIEW user_details AS
      SELECT id, name, pan, mobile, dob, email, account_no, ifsc, created_at FROM user_profile;
    `);

    await client.query(`
      CREATE OR REPLACE VIEW fixed_deposits AS
      SELECT id, name, min_amount, max_amount, type, rates_range, tenures_range, 
             ratings, about, key_points, faqs, tenure_mappings, logo, 
             senior_citizen_benefit, premature_withdrawal, taxability, created_at FROM fd_master;
    `);

    await client.query(`
      CREATE OR REPLACE VIEW user_holdings AS
      SELECT id, user_id, fd_number, bank_id, bank_name, amount, roi, 
             start_date, maturity_date, status, payout_type, tenure_months, 
             interest_earned, maturity_amount, created_at FROM user_portfolio;
    `);

    await client.query(`
      CREATE OR REPLACE VIEW user_journeys AS
      SELECT id, user_id, current_page, last_page, time_spent, journey_state, completed, created_at FROM user_journey;
    `);

    await client.query('COMMIT');
    logger.info('Production database migrations completed successfully.');
  } catch (error) {
    await client.query('ROLLBACK');
    logger.error('Production database migrations failed', error);
    throw error;
  } finally {
    client.release();
  }
};
