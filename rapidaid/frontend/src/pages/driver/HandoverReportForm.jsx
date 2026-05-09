import { useState } from 'react';
import { submitTripReport } from '../../services/tripService.js';
import { useToast } from '../../hooks/useToast.js';

export default function HandoverReportForm({ tripId, onClose }) {
  const toast = useToast();
  const [form, setForm] = useState({
    patientCondition: '',
    criticality: 'medium',
    emergencyNotes: '',
    observations: '',
  });

  const submit = async (e) => {
    e.preventDefault();
    await submitTripReport(tripId, form);
    toast.success('Trip completed successfully');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
      <form onSubmit={submit} className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="text-sm font-semibold text-slate-900">Handover Report</div>
        <textarea
          required
          value={form.patientCondition}
          onChange={(e) => setForm((p) => ({ ...p, patientCondition: e.target.value }))}
          placeholder="Patient condition"
          className="mt-2 w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
        />
        <select
          value={form.criticality}
          onChange={(e) => setForm((p) => ({ ...p, criticality: e.target.value }))}
          className="mt-2 w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
        >
          <option value="low">low</option>
          <option value="medium">medium</option>
          <option value="high">high</option>
          <option value="critical">critical</option>
        </select>
        <textarea
          value={form.emergencyNotes}
          onChange={(e) => setForm((p) => ({ ...p, emergencyNotes: e.target.value }))}
          placeholder="Emergency notes"
          className="mt-2 w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
        />
        <textarea
          value={form.observations}
          onChange={(e) => setForm((p) => ({ ...p, observations: e.target.value }))}
          placeholder="Observations"
          className="mt-2 w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
        />
        <div className="mt-3 flex gap-2">
          <button className="rounded-md bg-slate-900 px-3 py-2 text-sm text-white">Submit</button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-slate-200 px-3 py-2 text-sm text-slate-700"
          >
            Close
          </button>
        </div>
      </form>
    </div>
  );
}

