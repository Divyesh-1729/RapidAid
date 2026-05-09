const Trip = require('../models/Trip');
const User = require('../models/User');
const Hospital = require('../models/Hospital');
const cacheService = require('../redis/cacheService');
const geoService = require('../redis/geoService');
const { getRoute } = require('../services/routingService');
const EVENTS = require('../constants/socketEvents');

module.exports = (io, socket) => {
  socket.on(EVENTS.DRIVER_ONLINE, async ({ longitude, latitude }) => {
    if (!socket.user) return;
    await geoService.addDriverLocation(socket.user.id, longitude, latitude);
    await cacheService.setDriverStatus(socket.user.id, 'online');
    socket.emit(EVENTS.DRIVER_ONLINE, { status: 'online', timestamp: new Date().toISOString() });
  });

  socket.on(EVENTS.DRIVER_OFFLINE, async () => {
    if (!socket.user) return;
    await geoService.removeDriverLocation(socket.user.id);
    await cacheService.setDriverStatus(socket.user.id, 'offline');
  });

  socket.on(EVENTS.LOCATION_UPDATE, async ({ longitude, latitude, tripId }) => {
    if (!socket.user) return;
    await geoService.addDriverLocation(socket.user.id, longitude, latitude);
    if (tripId) {
      io.to(`trip:${tripId}`).emit(EVENTS.DRIVER_LOCATION, {
        longitude,
        latitude,
        driverId: socket.user.id,
        timestamp: new Date().toISOString(),
      });
    }
  });

  socket.on(EVENTS.ACCEPT_TRIP, async ({ tripId }) => {
    if (!socket.user) return;
    const trip = await Trip.findById(tripId);
    if (!trip || trip.status !== 'pending') {
      socket.emit(EVENTS.SOCKET_ERROR, { message: 'Trip no longer available', timestamp: new Date().toISOString() });
      return;
    }
    trip.status = 'driver_assigned';
    trip.driverId = socket.user.id;
    trip.timestamps.driverAssigned = new Date();
    await trip.save();
    await cacheService.setDriverStatus(socket.user.id, 'busy');

    socket.join(`trip:${tripId}`);
    const patientSocketId = await cacheService.getSocketSession(trip.patientId.toString());
    if (patientSocketId) io.sockets.sockets.get(patientSocketId)?.join(`trip:${tripId}`);

    const driverPos = await geoService.getDriverLocation(socket.user.id);
    const originLng = driverPos?.longitude ?? 0;
    const originLat = driverPos?.latitude ?? 0;
    const route = await getRoute(
      originLng,
      originLat,
      trip.pickupLocation.coordinates[0],
      trip.pickupLocation.coordinates[1]
    );
    const driver = await User.findById(socket.user.id).select('name phone');
    io.to(`trip:${tripId}`).emit(EVENTS.TRIP_ASSIGNED, {
      tripId,
      driverName: driver?.name || 'Driver',
      driverPhone: driver?.phone || '',
      eta: route.etaMinutes,
      status: 'driver_assigned',
      timestamp: new Date().toISOString(),
    });
  });

  socket.on(EVENTS.REJECT_TRIP, async ({ tripId }) => {
    if (!socket.user) return;
    const trip = await Trip.findById(tripId);
    if (!trip) return;
    const [lng, lat] = trip.pickupLocation.coordinates;
    const candidates = await geoService.findNearestDrivers(lng, lat, 5, 20);
    for (const driverId of candidates) {
      if (driverId === socket.user.id) continue;
      const status = await cacheService.getDriverStatus(driverId);
      if (status !== 'online') continue;
      const socketId = await cacheService.getSocketSession(driverId);
      if (!socketId) continue;
      io.to(socketId).emit(EVENTS.NEARBY_EMERGENCY, {
        tripId,
        patientLocation: { longitude: lng, latitude: lat },
        emergencyType: trip.emergencyType,
        timestamp: new Date().toISOString(),
      });
      break;
    }
  });

  socket.on(EVENTS.ARRIVED_PATIENT, async ({ tripId }) => {
    if (!socket.user) return;
    const trip = await Trip.findById(tripId);
    if (!trip || trip.driverId?.toString() !== socket.user.id) return;
    trip.status = 'driver_arrived';
    trip.timestamps.driverArrived = new Date();
    await trip.save();
    io.to(`trip:${tripId}`).emit(EVENTS.TRIP_STATUS_UPDATE, {
      status: 'driver_arrived',
      timestamp: new Date().toISOString(),
    });
  });

  socket.on(EVENTS.MOVING_TO_HOSPITAL, async ({ tripId, hospitalId, hospitalName, hospitalCoordinates }) => {
    if (!socket.user) return;
    const trip = await Trip.findById(tripId);
    if (!trip || trip.driverId?.toString() !== socket.user.id) return;
    trip.status = 'in_transit';
    trip.hospitalId = hospitalId || null;
    trip.destination = {
      hospitalName: hospitalName || null,
      coordinates: hospitalCoordinates || null,
    };
    trip.timestamps.inTransit = new Date();
    await trip.save();

    io.to(`trip:${tripId}`).emit(EVENTS.TRIP_STATUS_UPDATE, {
      status: 'in_transit',
      timestamp: new Date().toISOString(),
    });

    if (hospitalId) {
      const hospital = await Hospital.findById(hospitalId).select('adminId');
      if (hospital?.adminId) {
        const adminSocketId = await cacheService.getSocketSession(hospital.adminId.toString());
        if (adminSocketId) {
          io.to(adminSocketId).emit(EVENTS.INCOMING_AMBULANCE, {
            tripId,
            hospitalId,
            status: 'in_transit',
            timestamp: new Date().toISOString(),
          });
        }
      }
    }
  });

  socket.on(EVENTS.ARRIVED_HOSPITAL, async ({ tripId }) => {
    if (!socket.user) return;
    const trip = await Trip.findById(tripId);
    if (!trip || trip.driverId?.toString() !== socket.user.id) return;
    trip.status = 'arrived_hospital';
    trip.timestamps.arrivedHospital = new Date();
    await trip.save();
    io.to(`trip:${tripId}`).emit(EVENTS.TRIP_STATUS_UPDATE, {
      status: 'arrived_hospital',
      timestamp: new Date().toISOString(),
    });
  });

  socket.on(EVENTS.COMPLETE_TRIP, async ({ tripId }) => {
    if (!socket.user) return;
    const trip = await Trip.findById(tripId);
    if (!trip || trip.driverId?.toString() !== socket.user.id) return;
    trip.status = 'completed';
    trip.timestamps.completed = new Date();
    await trip.save();

    await cacheService.setDriverStatus(socket.user.id, 'online');
    await cacheService.clearActiveTrip(trip.patientId.toString());

    io.to(`trip:${tripId}`).emit(EVENTS.TRIP_STATUS_UPDATE, {
      status: 'completed',
      timestamp: new Date().toISOString(),
    });
    socket.leave(`trip:${tripId}`);
  });
};

