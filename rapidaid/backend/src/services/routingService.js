const axios = require('axios');
const { logger } = require('../utils/logger');
const { GeolocationError } = require('../errors');

const OSRM_BASE = 'https://router.project-osrm.org/route/v1/driving';

async function getRoute(originLng, originLat, destLng, destLat) {
  try {
    const url = `${OSRM_BASE}/${originLng},${originLat};${destLng},${destLat}?overview=full&geometries=geojson&steps=false`;
    const { data } = await axios.get(url, { timeout: 8000 });
    if (!data.routes || data.routes.length === 0) throw new GeolocationError('No route found');
    const route = data.routes[0];
    return {
      durationSeconds: route.duration,
      distanceMeters: route.distance,
      etaMinutes: Math.ceil(route.duration / 60),
      geometry: route.geometry,
    };
  } catch (err) {
    logger.error(`OSRM routing failed: ${err.message}`);
    return { etaMinutes: 10, distanceMeters: null, geometry: null };
  }
}

module.exports = { getRoute };

