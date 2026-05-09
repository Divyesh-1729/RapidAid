export default function UnauthorizedPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="text-sm font-semibold text-slate-900">Access Denied</div>
        <div className="mt-1 text-sm text-slate-600">
          You don’t have permission to access this area.
        </div>
      </div>
    </div>
  );
}

