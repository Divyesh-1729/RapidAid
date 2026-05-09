const jwt = require('jsonwebtoken');
const { logger } = require('../utils/logger');
const cacheService = require('../redis/cacheService');
const geoService = require('../redis/geoService');
const patientSocket = require('./patientSocket');
const driverSocket = require('./driverSocket');
const hospitalSocket = require('./hospitalSocket');
const cfrSocket = require('./cfrSocket');
const { SOCKET_ERROR } = require('../constants/socketEvents');

module.exports = (io) => {
  io.use((socket, next) => {
    const token = socket.handshake?.auth?.token;
    if (!token) return next(new Error('NO_TOKEN'));
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.user = { id: decoded.id, role: decoded.role };
      return next();
    } catch (err) {
      if (err.name === 'TokenExpiredError') return next(new Error('TOKEN_EXPIRED'));
      return next(new Error('INVALID_TOKEN'));
    }
  });

  io.on('connection', (socket) => {
    const { id, role } = socket.user;
    logger.info(`Socket connected: ${id} (${role}) [socketId: ${socket.id}]`);
    cacheService.setSocketSession(id, socket.id);

    if (role === 'patient') patientSocket(io, socket);
    if (role === 'driver') driverSocket(io, socket);
    if (role === 'hospital_admin') hospitalSocket(io, socket);
    if (role === 'cfr_responder') cfrSocket(io, socket);

    socket.on('disconnect', async () => {
      logger.info(`Socket disconnected: ${id}`);
      await cacheService.deleteSocketSession(id);
      if (role === 'driver') {
        await geoService.removeDriverLocation(id);
        await cacheService.setDriverStatus(id, 'offline');
      }
    });

    socket.on('error', (err) => {
      logger.error(`Socket error for ${id}: ${err.message}`);
      socket.emit(SOCKET_ERROR, { message: err.message, timestamp: new Date().toISOString() });
    });
  });
};

