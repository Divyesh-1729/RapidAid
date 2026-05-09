const Trip = require('../models/Trip');
const asyncHandler = require('../middleware/asyncHandler');

const nearbyEmergencies = asyncHandler(async (req, res) => {
  const { lng, lat } = req.query;
  const trips = await Trip.find({
    status: 'pending',
    pickupLocation: {
      $nearSphere: {
        $geometry: { type: 'Point', coordinates: [Number(lng), Number(lat)] },
        $maxDistance: 5000,
      },
    },
  }).sort({ 'timestamps.requested': -1 });

  res.status(200).json({ success: true, trips });
});

module.exports = { nearbyEmergencies };

