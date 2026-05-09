import { useState } from 'react';
import { socket } from '../../socket/socket.js';
import { SOCKET_EVENTS } from '../../constants/socketEvents.js';
import TripTimeline from '../../components/TripTimeline.jsx';
import HandoverReportForm from './HandoverReportForm.jsx';

export default function ActiveTripView({ trip }) {
  const [showReport, setShowReport] = useState(false);
  const [hospitalName, setHospitalName] = useState('');

  if (!trip) return null;
  const tripId = trip._id;
  const status = trip.status;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-2 text-sm font-semibold text-slate-900">Active Trip</div>
      <TripTimeline status={status} />
      <div className="mt-3 flex flex-wrap gap-2">
        {status === 'driver_assigned' && (
          <button
            type="button"
            onClick={() => socket.emit(SOCKET_EVENTS.ARRIVED_PATIENT, { tripId })}
            className="rounded-md bg-slate-900 px-3 py-2 text-sm text-white"
          >
            Arrived at Patient
          </button>
        )}
        {status === 'driver_arrived' && (
          <>
            <input
              value={hospitalName}
              onChange={(e) => setHospitalName(e.target.value)}
              placeholder="Hospital name"
              className="rounded-md border border-slate-200 px-3 py-2 text-sm"
            />
            <button
              type="button"
              onClick={() =>
                socket.emit(SOCKET_EVENTS.MOVING_TO_HOSPITAL, {
                  tripId,
                  hospitalName,
                })
              }
              className="rounded-md bg-slate-900 px-3 py-2 text-sm text-white"
            >
              Moving to Hospital
            </button>
          </>
        )}
        {status === 'in_transit' && (
          <button
            type="button"
            onClick={() => socket.emit(SOCKET_EVENTS.ARRIVED_HOSPITAL, { tripId })}
            className="rounded-md bg-slate-900 px-3 py-2 text-sm text-white"
          >
            Arrived at Hospital
          </button>
        )}
        {status === 'arrived_hospital' && (
          <button
            type="button"
            onClick={() => {
              socket.emit(SOCKET_EVENTS.COMPLETE_TRIP, { tripId });
              setShowReport(true);
            }}
            className="rounded-md bg-green-600 px-3 py-2 text-sm text-white"
          >
            Complete Trip
          </button>
        )}
      </div>
      {showReport && <HandoverReportForm tripId={tripId} onClose={() => setShowReport(false)} />}
    </div>
  );
}

