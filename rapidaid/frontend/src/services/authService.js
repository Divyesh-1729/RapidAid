import api from '../lib/axios.js';

export const loginRequest = (payload) => api.post('/auth/login', payload);
export const registerRequest = (payload) => api.post('/auth/register', payload);
export const getMeRequest = () => api.get('/auth/me');

