const redisClient = require('./redisClient');
const { logger } = require('../utils/logger');
const { RedisError } = require('../errors');

async function addDriverLocation(driverId, longitude, latitude) {
  try {
    await redisClient.geoadd('drivers', longitude, latitude, driverId);
  } catch (err) {
    logger.error(`addDriverLocation failed: ${err.message}`);
    throw new RedisError();
  }
}

async function getDriverLocation(driverId) {
  try {
    const result = await redisClient.geopos('drivers', driverId);
    const pos = result?.[0];
    if (!pos || pos[0] == null || pos[1] == null) return null;
    return { longitude: Number(pos[0]), latitude: Number(pos[1]) };
  } catch (err) {
    logger.error(`getDriverLocation failed: ${err.message}`);
    throw new RedisError();
  }
}

async function findNearestDrivers(longitude, latitude, radiusKm = 5, count = 10) {
  try {
    const result = await redisClient.geosearch(
      'drivers',
      'FROMLONLAT',
      longitude,
      latitude,
      'BYRADIUS',
      radiusKm,
      'km',
      'ASC',
      'COUNT',
      count
    );
    return result || [];
  } catch (err) {
    logger.error(`findNearestDrivers failed: ${err.message}`);
    throw new RedisError();
  }
}

async function removeDriverLocation(driverId) {
  try {
    await redisClient.zrem('drivers', driverId);
  } catch (err) {
    logger.error(`removeDriverLocation failed: ${err.message}`);
    throw new RedisError();
  }
}

module.exports = { addDriverLocation, getDriverLocation, findNearestDrivers, removeDriverLocation };

