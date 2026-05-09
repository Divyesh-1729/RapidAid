const styles = {
  online: 'bg-green-50 text-green-700 border-green-200',
  offline: 'bg-slate-100 text-slate-600 border-slate-200',
  busy: 'bg-red-50 text-red-700 border-red-200',
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  completed: 'bg-blue-50 text-blue-700 border-blue-200',
};

export default function StatusBadge({ status = 'offline' }) {
  const cls = styles[status] || styles.offline;
  const pulse = status === 'online' || status === 'busy';
  return (
    <span className={`inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-xs font-medium ${cls}`}>
      <span className={`h-2 w-2 rounded-full ${pulse ? 'animate-pulse' : ''} bg-current`} />
      {status}
    </span>
  );
}

