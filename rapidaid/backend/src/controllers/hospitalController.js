const Hospital = require('../models/Hospital');
const asyncHandler = require('../middleware/asyncHandler');
const cacheService = require('../redis/cacheService');

const listHospitals = asyncHandler(async (req, res) => {
  const hospitals = await Hospital.find({});
  res.status(200).json({ success: true, hospitals });
});

const nearbyHospitals = asyncHandler(async (req, res) => {
  const { lng, lat, radius = 5 } = req.query;
  const key = `${lng}:${lat}:${radius}`;
  const cached = await cacheService.getCachedHospitals(key);
  if (cached) return res.status(200).json({ success: true, hospitals: cached, cache: true });

  const hospitals = await Hospital.find({
    location: {
      $nearSphere: {
        $geometry: { type: 'Point', coordinates: [Number(lng), Number(lat)] },
        $maxDistance: Number(radius) * 1000,
      },
    },
  });
  await cacheService.cacheHospitals(key, hospitals);
  res.status(200).json({ success: true, hospitals, cache: false });
});

module.exports = { listHospitals, nearbyHospitals };

