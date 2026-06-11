import { createClient } from 'redis';
import dotenv from 'dotenv';
import { logger } from './logger';

dotenv.config();

const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
let redisClient: any = null;
let isConnected = false;

// Resilient in-memory fallback cache
const memoryCache = new Map<string, string>();

if (process.env.NODE_ENV !== 'test') {
  redisClient = createClient({
    url: redisUrl,
    socket: {
      reconnectStrategy: (retries) => {
        if (retries > 5) {
          logger.warn('Redis reconnection failed after 5 retries. Using in-memory fallback cache.');
          return false; // Stop reconnecting
        }
        return Math.min(retries * 100, 3000); // Reconnection delay
      }
    }
  });

  redisClient.on('connect', () => {
    logger.info('Redis client initiating connection...');
  });

  redisClient.on('ready', () => {
    isConnected = true;
    logger.info('Redis client connected and ready to use');
  });

  redisClient.on('error', (err: any) => {
    logger.error('Redis Client Error', err);
    isConnected = false;
  });

  redisClient.on('end', () => {
    isConnected = false;
    logger.warn('Redis connection closed');
  });

  redisClient.connect().catch((err: any) => {
    logger.warn('Redis connection failed initially. Operating in in-memory fallback mode.', { message: err.message });
  });
}

export const cache = {
  get: async (key: string): Promise<string | null> => {
    if (isConnected && redisClient) {
      try {
        return await redisClient.get(key);
      } catch (err) {
        logger.error(`Redis GET error for key: ${key}`, err);
      }
    }
    return memoryCache.get(key) || null;
  },
  
  set: async (key: string, value: string, ttlSeconds?: number): Promise<void> => {
    if (isConnected && redisClient) {
      try {
        if (ttlSeconds) {
          await redisClient.set(key, value, { EX: ttlSeconds });
        } else {
          await redisClient.set(key, value);
        }
        return;
      } catch (err) {
        logger.error(`Redis SET error for key: ${key}`, err);
      }
    }
    memoryCache.set(key, value);
    if (ttlSeconds) {
      setTimeout(() => {
        memoryCache.delete(key);
      }, ttlSeconds * 1000);
    }
  },
  
  del: async (key: string): Promise<void> => {
    if (isConnected && redisClient) {
      try {
        await redisClient.del(key);
        return;
      } catch (err) {
        logger.error(`Redis DEL error for key: ${key}`, err);
      }
    }
    memoryCache.delete(key);
  },
  
  clear: async (): Promise<void> => {
    if (isConnected && redisClient) {
      try {
        await redisClient.flushDb();
        return;
      } catch (err) {
        logger.error('Redis FLUSHDB error', err);
      }
    }
    memoryCache.clear();
  },

  isConnected: () => isConnected
};
