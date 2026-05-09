import { useEffect, useState } from 'react';
import { socket } from '../../socket/socket.js';
import { SOCKET_EVENTS } from '../../constants/socketEvents.js';
import IncomingAmbulanceCard from './IncomingAmbulanceCard.jsx';

export default function HospitalDashboard() {
  const [tab, setTab] = useState('incoming');
  const [incoming, setIncoming] = useState([]);

  useEffect(() => {
    const onIncoming = (payload) => setIncoming((prev) => [payload, ...prev]);
    const onUpdate = (payload) => setIncoming((prev) => [payload, ...prev]);
    socket.on(SOCKET_EVENTS.INCOMING_AMBULANCE, onIncoming);
    socket.on(SOCKET_EVENTS.PATIENT_UPDATE, onUpdate);
    return () => {
      socket.off(SOCKET_EVENTS.INCOMING_AMBULANCE, onIncoming);
      socket.off(SOCKET_EVENTS.PATIENT_UPDATE, onUpdate);
    };
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 p-4">
      <div className="mx-auto max-w-7xl rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-3 text-lg font-semibold text-slate-900">Hospital Command Center</div>
        <div className="mb-4 flex gap-2">
          {[
            ['incoming', `Incoming Ambulances (${incoming.length})`],
            ['active', 'All Active Trips'],
            ['analytics', 'Analytics'],
          ].map(([key, label]) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`rounded-md px-3 py-2 text-sm ${tab === key ? 'bg-slate-900 text-white' : 'border border-slate-200'}`}
            >
              {label}
            </button>
          ))}
        </div>
        {tab === 'incoming' && (
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {incoming.map((item, idx) => (
              <IncomingAmbulanceCard key={`${item.tripId || idx}`} item={item} />
            ))}
          </div>
        )}
        {tab !== 'incoming' && <div className="text-sm text-slate-600">Live metrics view in progress.</div>}
      </div>
    </div>
  );
}

