import { useSocket } from '../hooks/useSocket.js';

export default function ReconnectHandler() {
  useSocket();
  return null;
}

