import { useEffect, useMemo, useState } from 'react';
import { socket } from '../../socket/socket.js';
import { SOCKET_EVENTS } from '../../constants/socketEvents.js';
import TripTimeline from '../../components/TripTimeline.jsx';
import { useToast } from '../../hooks/useToast.js';

export default function ActiveTripPanel({ trip }) {
  const toast = useToast();
  const [state, setState] = useState(trip);
  const [eta, setEta] = useState(trip?.eta || null);
  const [showCancel, setShowCancel] = useState(false);

  useEffect(() => setState(trip), [trip]);

  useEffect(() => {
    const onStatus = (payload) => {
      setState((prev) => ({ ...prev, ...payload }));
      if (payload?.status === 'completed') toast.success('Trip completed successfully');
    };
    const onAssigned = (payload) => {
      setState((prev) => ({ ...prev, ...payload }));
      if (payload.eta) setEta(payload.eta);
      toast.success('Driver assigned — help is on the way');
    };
    socket.on(SOCKET_EVENTS.TRIP_STATUS_UPDATE, onStatus);
    socket.on(SOCKET_EVENTS.TRIP_ASSIGNED, onAssigned);
    return () => {
      socket.off(SOCKET_EVENTS.TRIP_STATUS_UPDATE, onStatus);
      socket.off(SOCKET_EVENTS.TRIP_ASSIGNED, onAssigned);
    };
  }, [toast]);

  useEffect(() => {
    if (!eta || eta <= 0) return undefined;
    const id = setInterval(() => setEta((v) => (v && v > 0 ? v - 1 : 0)), 60000);
    return () => clearInterval(id);
  }, [eta]);

  const status = useMemo(() => state?.status || 'pending', [state]);

  const cancelTrip = () => {
    socket.emit(SOCKET_EVENTS.CANCEL_TRIP, { tripId: state?._id || state?.tripId });
    setShowCancel(false);
  };

  if (!state) return null;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-3 text-sm font-semibold text-slate-900">Active Emergency Trip</div>
      <div className="grid gap-4 md:grid-cols-2">
        <TripTimeline status={status} />
        <div className="space-y-2 text-sm text-slate-700">
          <div>Emergency: {state.emergencyType || 'General Emergency'}</div>
          <div>ETA: {eta != null ? `${eta} min` : 'Calculating...'}</div>
          <div>Driver: {state.driverName || 'Awaiting assignment'}</div>
          <div>Phone: {state.driverPhone || '--'}</div>
        </div>
      </div>
      {status === 'pending' && (
        <div className="mt-4">
          {!showCancel ? (
            <button
              type="button"
              onClick={() => setShowCancel(true)}
              className="rounded-md border border-red-200 px-3 py-2 text-sm text-red-700"
            >
              Cancel Request
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-sm text-slate-700">Cancel this emergency request?</span>
              <button type="button" onClick={cancelTrip} className="rounded-md bg-red-600 px-3 py-1.5 text-xs text-white">
                Yes, Cancel
              </button>
              <button
                type="button"
                onClick={() => setShowCancel(false)}
                className="rounded-md border border-slate-200 px-3 py-1.5 text-xs text-slate-700"
              >
                Keep
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

