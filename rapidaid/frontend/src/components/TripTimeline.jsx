const steps = [
  { key: 'pending', label: 'Requested' },
  { key: 'driver_assigned', label: 'Driver Assigned' },
  { key: 'driver_arrived', label: 'Driver Arrived' },
  { key: 'in_transit', label: 'In Transit' },
  { key: 'arrived_hospital', label: 'Arrived Hospital' },
  { key: 'completed', label: 'Completed' },
];

export default function TripTimeline({ status = 'pending' }) {
  const currentIndex = Math.max(steps.findIndex((s) => s.key === status), 0);
  return (
    <div className="space-y-3">
      {steps.map((step, idx) => {
        const active = idx <= currentIndex;
        return (
          <div key={step.key} className="flex items-center gap-3">
            <div className={`h-3 w-3 rounded-full ${active ? 'bg-brand-red' : 'bg-slate-200'}`} />
            <div className={`text-sm ${active ? 'text-slate-900 font-medium' : 'text-slate-500'}`}>{step.label}</div>
          </div>
        );
      })}
    </div>
  );
}

