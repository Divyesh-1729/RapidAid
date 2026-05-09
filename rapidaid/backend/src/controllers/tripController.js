const Trip = require('../models/Trip');
const Report = require('../models/Report');
const asyncHandler = require('../middleware/asyncHandler');
const { AuthorizationError, NotFoundError } = require('../errors');

const getPatientActiveTrip = asyncHandler(async (req, res) => {
  const trip = await Trip.findOne({
    patientId: req.user.id,
    status: { $nin: ['completed', 'cancelled'] },
  })
    .populate('driverId', 'name phone')
    .populate('hospitalId', 'name location');
  res.status(200).json({ success: true, trip });
});

const getPatientTripHistory = asyncHandler(async (req, res) => {
  const trips = await Trip.find({ patientId: req.user.id }).sort({ 'timestamps.requested': -1 });
  res.status(200).json({ success: true, trips });
});

const getTripById = asyncHandler(async (req, res) => {
  const trip = await Trip.findById(req.params.tripId)
    .populate('driverId', 'name phone')
    .populate('hospitalId');
  if (!trip) throw new NotFoundError('Trip not found');
  if (trip.patientId.toString() !== req.user.id && trip.driverId?.toString() !== req.user.id) {
    throw new AuthorizationError();
  }
  res.status(200).json({ success: true, trip });
});

const getDriverActiveTrip = asyncHandler(async (req, res) => {
  const trip = await Trip.findOne({
    driverId: req.user.id,
    status: { $in: ['driver_assigned', 'driver_arrived', 'in_transit', 'arrived_hospital'] },
  });
  res.status(200).json({ success: true, trip });
});

const getDriverHistory = asyncHandler(async (req, res) => {
  const trips = await Trip.find({ driverId: req.user.id, status: 'completed' }).sort({
    'timestamps.completed': -1,
  });
  res.status(200).json({ success: true, trips });
});

const submitTripReport = asyncHandler(async (req, res) => {
  const trip = await Trip.findById(req.params.tripId);
  if (!trip) throw new NotFoundError('Trip not found');
  if (!trip.driverId || trip.driverId.toString() !== req.user.id) throw new AuthorizationError();
  const report = await Report.create({
    tripId: trip._id,
    driverId: req.user.id,
    patientId: trip.patientId,
    patientCondition: req.body.patientCondition,
    criticality: req.body.criticality,
    emergencyNotes: req.body.emergencyNotes,
    observations: req.body.observations,
  });
  res.status(201).json({ success: true, report });
});

module.exports = {
  getPatientActiveTrip,
  getPatientTripHistory,
  getTripById,
  getDriverActiveTrip,
  getDriverHistory,
  submitTripReport,
};

