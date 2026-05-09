import { useEffect, useState } from 'react';
import { socket } from '../../socket/socket.js';
import { SOCKET_EVENTS } from '../../constants/socketEvents.js';

export default function EmergencyAlertModal() {
  const [alert, setAlert] = useState(null);
  const [seconds, setSeconds] = useState(30);

  useEffect(() => {
    const onEmergency = (payload) => {
      setAlert(payload);
      setSeconds(30);
    };
    socket.on(SOCKET_EVENTS.NEARBY_EMERGENCY, onEmergency);
    return () => socket.off(SOCKET_EVENTS.NEARBY_EMERGENCY, onEmergency);
  }, []);

  useEffect(() => {
    if (!alert) return undefined;
    const t = setInterval(() => setSeconds((s) => s - 1), 1000);
    return () => clearInterval(t);
  }, [alert]);

  useEffect(() => {
    if (!alert || seconds > 0) return;
    socket.emit(SOCKET_EVENTS.REJECT_TRIP, { tripId: alert.tripId });
    setAlert(null);
  }, [seconds, alert]);

  if (!alert) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="text-base font-semibold text-slate-900">Nearby Emergency</div>
        <div className="mt-1 text-sm text-slate-600">{alert.emergencyType}</div>
        <div className="mt-3 h-2 rounded bg-slate-100">
          <div className="h-2 rounded bg-amber-500" style={{ width: `${(seconds / 30) * 100}%` }} />
        </div>
        <div className="mt-3 flex gap-2">
          <button
            type="button"
            onClick={() => {
              socket.emit(SOCKET_EVENTS.ACCEPT_TRIP, { tripId: alert.tripId });
              setAlert(null);
            }}
            className="flex-1 rounded-md bg-green-600 px-3 py-2 text-sm font-semibold text-white"
          >
            Accept
          </button>
          <button
            type="button"
            onClick={() => {
              socket.emit(SOCKET_EVENTS.REJECT_TRIP, { tripId: alert.tripId });
              setAlert(null);
            }}
            className="flex-1 rounded-md border border-slate-200 px-3 py-2 text-sm"
          >
            Decline
          </button>
        </div>
      </div>
    </div>
  );
}

