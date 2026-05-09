import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../lib/axios.js';
import { useToast } from '../../hooks/useToast.js';

const ROLES = [
  { value: 'patient', label: 'Patient' },
  { value: 'driver', label: 'Ambulance Driver' },
  { value: 'hospital_admin', label: 'Hospital Admin' },
  { value: 'cfr_responder', label: 'CFR Responder' },
];

export default function RegisterPage() {
  const navigate = useNavigate();
  const toast = useToast();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('patient');
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const normalizedEmail = useMemo(() => email.trim().toLowerCase(), [email]);

  const validate = () => {
    const next = {};
    if (!name.trim()) next.name = 'Name is required';
    if (!normalizedEmail) next.email = 'Email is required';
    else if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) next.email = 'Enter a valid email';
    if (!password) next.password = 'Password is required';
    else if (password.length < 6) next.password = 'Password must be at least 6 characters';
    if (!role) next.role = 'Role is required';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setIsSubmitting(true);
    try {
      await api.post('/auth/register', { name: name.trim(), email: normalizedEmail, password, role });
      toast.success('Account created successfully');
      navigate('/login', { replace: true });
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
        <div className="mt-1 text-sm text-slate-600">Create your account</div>

        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <div>
            <label className="text-xs font-medium text-slate-700">Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-300"
              placeholder="Full name"
              autoComplete="name"
            />
            {errors.name && <div className="mt-1 text-xs text-red-600">{errors.name}</div>}
          </div>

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
            {errors.email && <div className="mt-1 text-xs text-red-600">{errors.email}</div>}
          </div>

          <div>
            <label className="text-xs font-medium text-slate-700">Password</label>
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-300"
              placeholder="At least 6 characters"
              autoComplete="new-password"
            />
            {errors.password && <div className="mt-1 text-xs text-red-600">{errors.password}</div>}
          </div>

          <div>
            <label className="text-xs font-medium text-slate-700">Role</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-slate-300"
            >
              {ROLES.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
            {errors.role && <div className="mt-1 text-xs text-red-600">{errors.role}</div>}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-md bg-brand-red px-3 py-2 text-sm font-semibold text-white disabled:opacity-60"
          >
            {isSubmitting ? 'Creating…' : 'Create Account'}
          </button>
        </form>

        <div className="mt-4 text-sm text-slate-600">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-slate-900 underline underline-offset-2">
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}

