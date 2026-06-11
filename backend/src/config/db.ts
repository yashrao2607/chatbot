import { Pool } from 'pg';
import dotenv from 'dotenv';
import { logger } from './logger';

dotenv.config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_NAME || 'blostem_fd',
  max: 20, // Maximum number of clients in the pool
  idleTimeoutMillis: 30000, // Close idle connections after 30 seconds
  connectionTimeoutMillis: 2000, // Return an error after 2 seconds if connection fails
});

pool.on('connect', () => {
  logger.debug('New client connected to PostgreSQL pool');
});

pool.on('error', (err) => {
  logger.error('Unexpected error on idle client in PostgreSQL pool', err);
});

export const db = {
  query: (text: string, params?: any[]) => {
    return pool.query(text, params);
  },
  getClient: () => {
    return pool.connect();
  },
  testConnection: async () => {
    try {
      const client = await pool.connect();
      const res = await client.query('SELECT NOW()');
      client.release();
      logger.info('Database connection established successfully', { time: res.rows[0].now });
      return true;
    } catch (error) {
      logger.error('Failed to establish database connection', error);
      return false;
    }
  },
  end: () => {
    return pool.end();
  }
};
