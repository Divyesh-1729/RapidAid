import { useState } from 'react';
import api from '../../lib/axios.js';
import { useToast } from '../../hooks/useToast.js';

export default function PatientProfilePage() {
  const toast = useToast();
  const [form, setForm] = useState({
    bloodGroup: '',
    allergies: '',
    address: '',
    phone: '',
  });

  const submit = async (e) => {
    e.preventDefault();
    try {
      await api.put('/users/profile', {
        ...form,
        allergies: form.allergies ? form.allergies.split(',').map((s) => s.trim()) : [],
      });
      toast.success('Profile updated successfully');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Server error — please try again');
    }
  };

  return (
    <form onSubmit={submit} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-3 text-sm font-semibold text-slate-900">Patient Profile</div>
      <div className="grid gap-3 md:grid-cols-2">
        <input
          placeholder="Blood group"
          className="rounded-md border border-slate-200 px-3 py-2 text-sm"
          value={form.bloodGroup}
          onChange={(e) => setForm((p) => ({ ...p, bloodGroup: e.target.value }))}
        />
        <input
          placeholder="Phone"
          className="rounded-md border border-slate-200 px-3 py-2 text-sm"
          value={form.phone}
          onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
        />
        <input
          placeholder="Allergies (comma separated)"
          className="rounded-md border border-slate-200 px-3 py-2 text-sm md:col-span-2"
          value={form.allergies}
          onChange={(e) => setForm((p) => ({ ...p, allergies: e.target.value }))}
        />
        <textarea
          placeholder="Address"
          className="rounded-md border border-slate-200 px-3 py-2 text-sm md:col-span-2"
          value={form.address}
          onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
        />
      </div>
      <button type="submit" className="mt-3 rounded-md bg-slate-900 px-3 py-2 text-sm text-white">
        Save Profile
      </button>
    </form>
  );
}

