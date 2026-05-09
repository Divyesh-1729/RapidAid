const redisClient = require('./redisClient');
const { logger } = require('../utils/logger');

async function safe(op, fallback = null) {
  try {
    return await op();
  } catch (err) {
    logger.error(`Redis cache operation failed: ${err.message}`);
    return fallback;
  }
}

const setDriverStatus = (driverId, status) =>
  safe(() => redisClient.set(`driver:${driverId}:status`, status, 'EX', 86400));
const getDriverStatus = (driverId) => safe(() => redisClient.get(`driver:${driverId}:status`));

const setSocketSession = (userId, socketId) =>
  safe(() => redisClient.set(`socket:${userId}`, socketId, 'EX', 86400));
const getSocketSession = (userId) => safe(() => redisClient.get(`socket:${userId}`));
const deleteSocketSession = (userId) => safe(() => redisClient.del(`socket:${userId}`));

const setActiveTrip = (userId, tripId) =>
  safe(() => redisClient.set(`activeTrip:${userId}`, tripId, 'EX', 86400));
const getActiveTrip = (userId) => safe(() => redisClient.get(`activeTrip:${userId}`));
const clearActiveTrip = (userId) => safe(() => redisClient.del(`activeTrip:${userId}`));

const cacheHospitals = (key, data) =>
  safe(() => redisClient.set(`cache:hospitals:${key}`, JSON.stringify(data), 'EX', 300));
const getCachedHospitals = async (key) => {
  const raw = await safe(() => redisClient.get(`cache:hospitals:${key}`));
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

module.exports = {
  setDriverStatus,
  getDriverStatus,
  setSocketSession,
  getSocketSession,
  deleteSocketSession,
  setActiveTrip,
  getActiveTrip,
  clearActiveTrip,
  cacheHospitals,
  getCachedHospitals,
};

