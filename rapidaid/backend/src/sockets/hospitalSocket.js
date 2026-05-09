const EVENTS = require('../constants/socketEvents');

module.exports = (io, socket) => {
  if (!socket.user) return;
  socket.join(`hospital:${socket.user.id}`);

  socket.on(EVENTS.PATIENT_UPDATE, (payload) => {
    io.to(`hospital:${socket.user.id}`).emit(EVENTS.PATIENT_UPDATE, {
      ...payload,
      timestamp: new Date().toISOString(),
    });
  });
};

