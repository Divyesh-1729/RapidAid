const Trip = require('../models/Trip');
const Message = require('../models/Message');
const Hospital = require('../models/Hospital');
const User = require('../models/User');
const cacheService = require('../redis/cacheService');
const geoService = require('../redis/geoService');
const { logger } = require('../utils/logger');
const EVENTS = require('../constants/socketEvents');

module.exports = (io, socket) => {
  socket.on(EVENTS.REQUEST_AMBULANCE, async ({ longitude, latitude, emergencyType }) => {
    if (!socket.user) return;
    if (longitude == null || latitude == null) {
      socket.emit(EVENTS.SOCKET_ERROR, {
        message: 'Missing coordinates',
        timestamp: new Date().toISOString(),
      });
      return;
    }

    let activeTripId = await cacheService.getActiveTrip(socket.user.id);
    if (!activeTripId) {
      const activeTrip = await Trip.findOne({
        patientId: socket.user.id,
        status: { $in: ['pending', 'driver_assigned', 'driver_arrived', 'in_transit'] },
      });
      if (activeTrip) activeTripId = activeTrip._id.toString();
      if (activeTrip) logger.warn('Redis miss — falling back to MongoDB for active trip check');
    }
    if (activeTripId) {
      socket.emit(EVENTS.SOCKET_ERROR, {
        message: 'You already have an active emergency request',
        timestamp: new Date().toISOString(),
      });
      return;
    }

    const trip = await Trip.create({
      patientId: socket.user.id,
      pickupLocation: { coordinates: [longitude, latitude] },
      emergencyType: emergencyType || 'General Emergency',
    });
    await cacheService.setActiveTrip(socket.user.id, trip._id.toString());

    const driverIds = await geoService.findNearestDrivers(longitude, latitude, 5);
    for (const driverId of driverIds) {
      const socketId = await cacheService.getSocketSession(driverId);
      const status = await cacheService.getDriverStatus(driverId);
      if (socketId && status === 'online') {
        io.to(socketId).emit(EVENTS.NEARBY_EMERGENCY, {
          tripId: trip._id,
          patientLocation: { longitude, latitude },
          emergencyType: trip.emergencyType,
          timestamp: new Date().toISOString(),
        });
      }
    }

    const nearbyHospitals = await Hospital.find({
      location: { $near: { $geometry: { type: 'Point', coordinates: [longitude, latitude] } } },
    }).limit(3);
    for (const hospital of nearbyHospitals) {
      const adminSocketId = await cacheService.getSocketSession(hospital.adminId?.toString());
      if (adminSocketId) {
        io.to(adminSocketId).emit(EVENTS.INCOMING_AMBULANCE, {
          tripId: trip._id,
          emergencyType: trip.emergencyType,
          timestamp: new Date().toISOString(),
        });
      }
    }

    const cfrs = await User.find({ role: 'cfr_responder' }).limit(5).select('_id');
    for (const cfr of cfrs) {
      const cfrSocketId = await cacheService.getSocketSession(cfr._id.toString());
      if (cfrSocketId) {
        io.to(cfrSocketId).emit(EVENTS.NEARBY_EMERGENCY, {
          tripId: trip._id,
          patientLocation: { longitude, latitude },
          emergencyType: trip.emergencyType,
          timestamp: new Date().toISOString(),
        });
      }
    }

    socket.emit(EVENTS.AMBULANCE_BOOKED, {
      tripId: trip._id,
      status: 'pending',
      message: 'Emergency request sent — finding nearest driver',
      timestamp: new Date().toISOString(),
    });
    logger.info(`Ambulance requested by patient ${socket.user.id}`);
  });

  socket.on(EVENTS.CANCEL_TRIP, async ({ tripId }) => {
    if (!socket.user) return;
    const trip = await Trip.findById(tripId);
    if (!trip || trip.patientId.toString() !== socket.user.id) {
      socket.emit(EVENTS.SOCKET_ERROR, { message: 'Unauthorized action', timestamp: new Date().toISOString() });
      return;
    }
    trip.status = 'cancelled';
    await trip.save();
    await cacheService.clearActiveTrip(socket.user.id);
    io.to(`trip:${tripId}`).emit(EVENTS.TRIP_STATUS_UPDATE, {
      status: 'cancelled',
      timestamp: new Date().toISOString(),
    });
  });

  socket.on(EVENTS.SEND_MESSAGE, async ({ tripId, message }) => {
    if (!socket.user) return;
    if (!message || message.length > 500) {
      socket.emit(EVENTS.SOCKET_ERROR, { message: 'Invalid message', timestamp: new Date().toISOString() });
      return;
    }
    const doc = await Message.create({
      tripId,
      senderId: socket.user.id,
      senderRole: socket.user.role,
      senderName: 'RapidAid User',
      message,
    });
    io.to(`trip:${tripId}`).emit(EVENTS.NEW_MESSAGE, {
      ...doc.toObject(),
      timestamp: new Date().toISOString(),
    });
  });
};

