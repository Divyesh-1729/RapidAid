const Trip = require('../models/Trip');
const EVENTS = require('../constants/socketEvents');

module.exports = (io, socket) => {
  socket.on(EVENTS.CFR_RESPONDING, async ({ tripId }) => {
    if (!socket.user) return;
    const trip = await Trip.findById(tripId);
    if (!trip) return;
    if (!trip.cfrIds.some((id) => id.toString() === socket.user.id)) {
      trip.cfrIds.push(socket.user.id);
      await trip.save();
    }
    socket.join(`trip:${tripId}`);
    io.to(`trip:${tripId}`).emit(EVENTS.TRIP_STATUS_UPDATE, {
      cfrResponding: true,
      cfrId: socket.user.id,
      timestamp: new Date().toISOString(),
    });
  });

  socket.on(EVENTS.CFR_ARRIVED, async ({ tripId }) => {
    if (!socket.user) return;
    io.to(`trip:${tripId}`).emit(EVENTS.TRIP_STATUS_UPDATE, {
      cfrArrived: true,
      cfrId: socket.user.id,
      timestamp: new Date().toISOString(),
    });
  });
};

