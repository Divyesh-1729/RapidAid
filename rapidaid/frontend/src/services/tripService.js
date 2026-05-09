import api from '../lib/axios.js';

export const getPatientActiveTrip = () => api.get('/trips/active');
export const getPatientTripHistory = () => api.get('/trips/history');
export const getDriverActiveTrip = () => api.get('/trips/driver/active');
export const getDriverTripHistory = () => api.get('/trips/driver/history');
export const submitTripReport = (tripId, payload) => api.post(`/trips/${tripId}/report`, payload);
export const getHospitals = () => api.get('/hospitals');

