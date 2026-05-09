import api from '../lib/axios.js';

export const getTripMessages = (tripId) => api.get(`/chat/${tripId}/messages`);

