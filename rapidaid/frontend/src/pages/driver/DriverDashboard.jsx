import { useEffect, useRef, useState } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import { socket } from '../../socket/socket.js';
import { SOCKET_EVENTS } from '../../constants/socketEvents.js';
import { getDriverActiveTrip, getDriverTripHistory } from '../../services/tripService.js';
import ActiveTripView from './ActiveTripView.jsx';
import EmergencyAlertModal from './EmergencyAlertModal.jsx';
import { useToast } from '../../hooks/useToast.js';

const navItems = [
  { label: 'Dashboard', to: '/driver' },
  { label: 'My Trips', to: '/driver' },
  { label: 'Profile', to: '/driver' },
];

export default function DriverDashboard() {
  const toast = useToast();
  const watchIdRef = useRef(null);
  const [status, setStatus] = useState('offline');
  const [activeTrip, setActiveTrip] = useState(null);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    getDriverActiveTrip().then((res) => setActiveTrip(res.data.trip || null));
    getDriverTripHistory().then((res) => setHistory(res.data.trips || []));
  }, []);

  useEffect(() => {
    const onStatus = (payload) => setActiveTrip((prev) => (prev ? { ...prev, ...payload } : prev));
    socket.on(SOCKET_EVENTS.TRIP_STATUS_UPDATE, onStatus);
    return () => socket.off(SOCKET_EVENTS.TRIP_STATUS_UPDATE, onStatus);
  }, []);

  const goOnline = () => {
    navigator.geolocation.getCurrentPosition(
      (p) => {
        socket.emit(SOCKET_EVENTS.DRIVER_ONLINE, {
          longitude: p.coords.longitude,
          latitude: p.coords.latitude,
        });
        setStatus('online');
        watchIdRef.current = navigator.geolocation.watchPosition((pos) => {
          socket.emit(SOCKET_EVENTS.LOCATION_UPDATE, {
            longitude: pos.coords.longitude,
            latitude: pos.coords.latitude,
            tripId: activeTrip?._id,
          });
        });
      },
      () => toast.error('Location access denied — please enable GPS')
    );
  };

  const goOffline = () => {
    socket.emit(SOCKET_EVENTS.DRIVER_OFFLINE, {});
    setStatus('offline');
    if (watchIdRef.current != null) navigator.geolocation.clearWatch(watchIdRef.current);
  };

  return (
    <DashboardLayout title="Driver Operations" navItems={navItems}>
      <EmergencyAlertModal />
      <div className="mb-4 flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <StatusBadge status={status === 'online' ? 'online' : 'offline'} />
        {status === 'online' ? (
          <button onClick={goOffline} className="rounded-md border border-slate-200 px-3 py-2 text-sm">
            Go Offline
          </button>
        ) : (
          <button onClick={goOnline} className="rounded-md bg-green-600 px-3 py-2 text-sm text-white">
            Go Online
          </button>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ActiveTripView trip={activeTrip} />
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-2 text-sm font-semibold text-slate-900">Recent Trips</div>
          <div className="space-y-2 text-sm text-slate-700">
            {history.slice(0, 3).map((trip) => (
              <div key={trip._id} className="rounded-md border border-slate-200 px-3 py-2">
                {trip.emergencyType} - {trip.status}
              </div>
            ))}
            <div>Total trips today: {history.length}</div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

