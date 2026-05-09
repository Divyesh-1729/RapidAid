const Trip = require('../models/Trip');
const Message = require('../models/Message');
const asyncHandler = require('../middleware/asyncHandler');
const { AuthorizationError, NotFoundError } = require('../errors');

const getTripMessages = asyncHandler(async (req, res) => {
  const trip = await Trip.findById(req.params.tripId);
  if (!trip) throw new NotFoundError('Trip not found');
  const userId = req.user.id;
  const isParticipant =
    trip.patientId.toString() === userId ||
    trip.driverId?.toString() === userId ||
    trip.cfrIds.some((id) => id.toString() === userId);
  if (!isParticipant) throw new AuthorizationError();

  const messages = await Message.find({ tripId: req.params.tripId }).sort({ createdAt: 1 });
  res.status(200).json({ success: true, messages });
});

module.exports = { getTripMessages };

