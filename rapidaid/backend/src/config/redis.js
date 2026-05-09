const Redis = require('ioredis');
const { logger } = require('../utils/logger');
const { RedisError } = require('../errors');

let retryCount = 0;

const redisClient = new Redis(process.env.REDIS_URL, {
  lazyConnect: true,
  retryStrategy: (times) => {
    retryCount = times;
    if (times > 5) return null;
    return Math.min(250 * 2 ** (times - 1), 3000);
  },
});

redisClient.on('error', (err) => {
  logger.error(`Redis error: ${err.message}`);
});

redisClient.on('end', () => {
  if (retryCount > 5) {
    logger.error(new RedisError('Redis retry limit exceeded').message);
  }
});

const connectRedis = async () => {
  try {
    await redisClient.connect();
    logger.info('Redis connected');
  } catch (err) {
    logger.error(`Redis connection failed: ${err.message}`);
  }
};

module.exports = { redisClient, connectRedis };

