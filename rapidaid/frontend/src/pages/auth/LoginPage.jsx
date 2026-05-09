import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../../lib/axios.js';
import { useAuthStore } from '../../store/authStore.js';
import { useToast } from '../../hooks/useToast.js';

export default function LoginPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const login = useAuthStore((s) => s.login);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const { data } = await api.post('/auth/login', { email, password });
      login(data.user, data.token);
      toast.success('Welcome back to RapidAid');
      const role = data.user?.role;
      if (role === 'patient') navigate('/patient', { replace: true });
      else if (role === 'driver') navigate('/driver', { replace: true });
      else if (role === 'hospital_admin') navigate('/hospital', { replace: true });
      else if (role === 'cfr_responder') navigate('/cfr', { replace: true });
      else navigate('/', { replace: true });
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Server error — please try again');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="text-lg font-semibold text-slate-900">RapidAid</div>
        <div className="mt-1 text-sm text-slate-600">Sign in to continue</div>

        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <div>
            <label className="text-xs font-medium text-slate-700">Email</label>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-300"
              placeholder="you@example.com"
              autoComplete="email"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-700">Password</label>
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-300"
              placeholder="••••••••"
              autoComplete="current-password"
            />
          </div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-md bg-brand-red px-3 py-2 text-sm font-semibold text-white disabled:opacity-60"
          >
            {isSubmitting ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        <div className="mt-4 text-sm text-slate-600">
          New here?{' '}
          <Link to="/register" className="font-medium text-slate-900 underline underline-offset-2">
            Create an account
          </Link>
        </div>
      </div>
    </div>
  );
}

