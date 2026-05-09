import { useEffect, useState } from 'react';
import { socket } from '../../socket/socket.js';
import { SOCKET_EVENTS } from '../../constants/socketEvents.js';
import { getNearbyEmergencies } from '../../services/cfrService.js';
import EmergencyResponseCard from './EmergencyResponseCard.jsx';
import { useToast } from '../../hooks/useToast.js';

export default function CFRDashboard() {
  const toast = useToast();
  const [emergencies, setEmergencies] = useState([]);

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(async (p) => {
      const res = await getNearbyEmergencies(p.coords.longitude, p.coords.latitude);
      setEmergencies((res.data.trips || []).map((trip) => ({ ...trip, isNew: false })));
    });
  }, []);

  useEffect(() => {
    const onNearby = (payload) => setEmergencies((prev) => [{ ...payload, isNew: true }, ...prev]);
    socket.on(SOCKET_EVENTS.NEARBY_EMERGENCY, onNearby);
    return () => socket.off(SOCKET_EVENTS.NEARBY_EMERGENCY, onNearby);
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 p-4">
      <div className="mx-auto max-w-5xl rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-semibold text-slate-900">Active Emergencies Near You</h1>
          <span className="rounded-full bg-red-50 px-2.5 py-1 text-xs text-red-700">{emergencies.length}</span>
        </div>
        {emergencies.length === 0 ? (
          <div className="mt-6 text-center text-sm text-slate-600">
            No emergencies nearby. Stay ready. <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-amber-500" />
          </div>
        ) : (
          <div className="mt-4 grid gap-3">
            {emergencies.map((item) => (
              <EmergencyResponseCard
                key={item._id || item.tripId}
                emergency={item}
                onRespond={() => {
                  socket.emit(SOCKET_EVENTS.CFR_RESPONDING, { tripId: item._id || item.tripId });
                  setEmergencies((prev) =>
                    prev.map((e) => (e._id === item._id || e.tripId === item.tripId ? { ...e, responded: true } : e))
                  );
                  toast.success('En route to emergency');
                }}
                onArrive={() => {
                  socket.emit(SOCKET_EVENTS.CFR_ARRIVED, { tripId: item._id || item.tripId });
                  toast.success('Arrival confirmed');
                }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

