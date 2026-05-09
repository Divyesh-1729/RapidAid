import StatusBadge from '../../components/StatusBadge.jsx';

const borderByCriticality = {
  critical: 'border-red-600',
  high: 'border-amber-500',
  medium: 'border-blue-500',
  low: 'border-slate-200',
};

export default function IncomingAmbulanceCard({ item }) {
  return (
    <div className={`rounded-xl border bg-white p-4 shadow-sm ${borderByCriticality[item.criticality] || 'border-slate-200'}`}>
      <div className="flex items-center justify-between">
        <div className="text-sm font-semibold text-slate-900">{item.patientName || 'Incoming patient'}</div>
        <StatusBadge status={item.status === 'in_transit' ? 'busy' : 'pending'} />
      </div>
      <div className="mt-2 text-sm text-slate-700">
        <div>Emergency: {item.emergencyType || 'General Emergency'}</div>
        <div>Criticality: {item.criticality || 'medium'}</div>
        <div>ETA: {item.eta || 10} min</div>
      </div>
    </div>
  );
}

