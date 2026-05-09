import { Link, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/authStore.js';
import { useToast } from '../hooks/useToast.js';

export default function DashboardLayout({ title, navItems, children }) {
  const location = useLocation();
  const logout = useAuthStore((s) => s.logout);
  const toast = useToast();

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto grid max-w-7xl grid-cols-[220px_1fr] gap-6 p-4">
        <aside className="rounded-xl border border-slate-200 bg-slate-900 p-4 text-slate-100 shadow-sm">
          <div className="mb-4 text-base font-semibold">RapidAid</div>
          <nav className="space-y-1">
            {navItems.map((item) => {
              const active = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`block rounded-md px-3 py-2 text-sm ${
                    active ? 'bg-slate-700 text-white' : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <button
            type="button"
            onClick={() => {
              logout();
              toast.success('Logged out of RapidAid');
            }}
            className="mt-6 w-full rounded-md border border-slate-700 px-3 py-2 text-sm text-slate-200 hover:bg-slate-800"
          >
            Logout
          </button>
        </aside>
        <main>
          <div className="mb-4 text-lg font-semibold text-slate-900">{title}</div>
          {children}
        </main>
      </div>
    </div>
  );
}

