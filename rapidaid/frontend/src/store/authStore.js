import { create } from 'zustand';
import { disconnectSocket } from '../socket/socket.js';

export const useAuthStore = create((set, get) => ({
  user: null,
  token: null,
  isAuthenticated: false,

  login: (user, token) => {
    localStorage.setItem('user', JSON.stringify(user));
    localStorage.setItem('token', token);
    set({ user, token, isAuthenticated: true });
  },

  logout: () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    disconnectSocket();
    set({ user: null, token: null, isAuthenticated: false });
  },

  hydrate: () => {
    const token = localStorage.getItem('token');
    const rawUser = localStorage.getItem('user');
    if (!token || !rawUser) return;
    try {
      const user = JSON.parse(rawUser);
      set({ user, token, isAuthenticated: true });
    } catch {
      localStorage.removeItem('user');
      localStorage.removeItem('token');
    }
  },
}));

