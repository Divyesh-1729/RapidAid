import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { socket, disconnectSocket, connectSocket } from '../socket/socket.js';
import { useToast } from './useToast.js';
import { useAuthStore } from '../store/authStore.js';
import { useUiStore } from '../store/uiStore.js';

export function useSocket() {
  const navigate = useNavigate();
  const toast = useToast();
  const firstConnectRef = useRef(true);
  const { token, isAuthenticated, logout } = useAuthStore();
  const setConnected = useUiStore((s) => s.setConnected);

  useEffect(() => {
    if (!isAuthenticated || !token) return undefined;
    connectSocket(token);

    const onConnect = () => {
      setConnected(true);
      if (firstConnectRef.current) firstConnectRef.current = false;
      else toast.success('Real-time connection restored');
    };
    const onDisconnect = () => {
      setConnected(false);
      toast.error('Connection lost. Reconnecting…');
    };
    const onConnectError = (err) => {
      const code = err?.message;
      if (code === 'TOKEN_EXPIRED') toast.error('Session expired. Please log in again');
      if (code === 'TOKEN_EXPIRED' || code === 'INVALID_TOKEN' || code === 'NO_TOKEN') {
        logout();
        navigate('/login', { replace: true });
      }
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('connect_error', onConnectError);

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('connect_error', onConnectError);
      disconnectSocket();
    };
  }, [isAuthenticated, token, navigate, toast, setConnected, logout]);
}

