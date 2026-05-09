import { useEffect, useState } from 'react';
import { socket } from '../../socket/socket.js';
import { SOCKET_EVENTS } from '../../constants/socketEvents.js';
import { useToast } from '../../hooks/useToast.js';

const TYPES = ['General Emergency', 'Cardiac', 'Trauma', 'Respiratory', 'Other'];

export default function BookAmbulancePage({ activeTrip }) {
  const toast = useToast();
  const [emergencyType, setEmergencyType] = useState(TYPES[0]);
  const [isLoading, setIsLoading] = useState(false);
  const [gpsDenied, setGpsDenied] = useState(false);
  const [inlineError, setInlineError] = useState('');

  useEffect(() => {
    const onBooked = (payload) => {
      setIsLoading(false);
      toast.success('Emergency request sent — finding nearest driver');
      setInlineError('');
    };
    const onSocketError = (payload) => {
      setIsLoading(false);
      const msg = payload?.message || 'Server error — please try again';
      if (msg === 'You already have an active emergency request') {
        setInlineError(msg);
        return;
      }
      toast.error(msg);
    };
    socket.on(SOCKET_EVENTS.AMBULANCE_BOOKED, onBooked);
    socket.on(SOCKET_EVENTS.SOCKET_ERROR, onSocketError);
    return () => {
      socket.off(SOCKET_EVENTS.AMBULANCE_BOOKED, onBooked);
      socket.off(SOCKET_EVENTS.SOCKET_ERROR, onSocketError);
    };
  }, [toast]);

  const requestAmbulance = () => {
    if (activeTrip) return;
    setIsLoading(true);
    setInlineError('');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        socket.emit(SOCKET_EVENTS.REQUEST_AMBULANCE, {
          longitude: position.coords.longitude,
          latitude: position.coords.latitude,
          emergencyType,
        });
      },
      () => {
        setGpsDenied(true);
        setIsLoading(false);
        toast.error('Location access denied — please enable GPS');
      }
    );
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="text-sm font-semibold text-slate-900">Book Ambulance</div>
      <div className="mt-3">
        <label className="text-xs font-medium text-slate-700">Emergency Type</label>
        <select
          value={emergencyType}
          onChange={(e) => setEmergencyType(e.target.value)}
          className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
        >
          {TYPES.map((type) => (
            <option key={type}>{type}</option>
          ))}
        </select>
      </div>
      {activeTrip && <div className="mt-3 text-sm text-red-600">You already have an active emergency request.</div>}
      {inlineError && <div className="mt-3 text-sm text-red-600">{inlineError}</div>}
      <button
        type="button"
        onClick={requestAmbulance}
        disabled={isLoading || gpsDenied || Boolean(activeTrip)}
        className="mt-4 rounded-md bg-brand-red px-3 py-2 text-sm font-semibold text-white disabled:opacity-60"
      >
        Request Emergency Ambulance
      </button>
      {isLoading && <div className="mt-3 text-sm text-slate-600 animate-pulse">Finding nearest driver…</div>}
    </div>
  );
}

