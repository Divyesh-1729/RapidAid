import api from '../lib/axios.js';

export const getNearbyEmergencies = (lng, lat) => api.get(`/cfr/nearby?lng=${lng}&lat=${lat}`);

