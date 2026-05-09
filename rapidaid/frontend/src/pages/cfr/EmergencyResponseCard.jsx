export default function EmergencyResponseCard({ emergency, onRespond, onArrive }) {
  const responded = Boolean(emergency.responded);
  return (
    <div
      className={`rounded-xl border bg-white p-4 shadow-sm ${
        emergency.isNew ? 'border-l-4 border-l-red-600 border-slate-200' : 'border-slate-200'
      }`}
    >
      <div className="text-sm font-semibold text-slate-900">{emergency.emergencyType || 'Emergency'}</div>
      <div className="mt-1 text-sm text-slate-600">
        Distance: {emergency.distanceKm || '--'} km | {emergency.timeAgo || 'Just now'}
      </div>
      {!responded ? (
        <button onClick={onRespond} className="mt-3 rounded-md bg-red-600 px-3 py-2 text-sm text-white">
          Respond Now
        </button>
      ) : (
        <button onClick={onArrive} className="mt-3 rounded-md bg-slate-900 px-3 py-2 text-sm text-white">
          Mark Arrived
        </button>
      )}
    </div>
  );
}

