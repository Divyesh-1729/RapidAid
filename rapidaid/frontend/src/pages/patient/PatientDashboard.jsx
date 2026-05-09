import { useEffect, useState } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout.jsx';
import OnlineIndicator from '../../components/OnlineIndicator.jsx';
import BookAmbulancePage from './BookAmbulancePage.jsx';
import ActiveTripPanel from './ActiveTripPanel.jsx';
import ChatPanel from './ChatPanel.jsx';
import PatientProfilePage from './PatientProfilePage.jsx';
import { getPatientActiveTrip } from '../../services/tripService.js';
import { useAuthStore } from '../../store/authStore.js';

const navItems = [
  { label: 'Dashboard', to: '/patient' },
  { label: 'Book Ambulance', to: '/patient' },
  { label: 'My Trips', to: '/patient' },
  { label: 'Profile', to: '/patient' },
];

export default function PatientDashboard() {
  const user = useAuthStore((s) => s.user);
  const [activeTrip, setActiveTrip] = useState(null);

  useEffect(() => {
    getPatientActiveTrip()
      .then((res) => setActiveTrip(res.data.trip || null))
      .catch(() => setActiveTrip(null));
  }, []);

  return (
    <DashboardLayout title="Patient Operations" navItems={navItems}>
      <div className="mb-4 flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div>
          <div className="text-sm font-semibold text-slate-900">RapidAid</div>
          <div className="text-sm text-slate-600">{user?.name}</div>
        </div>
        <OnlineIndicator />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <BookAmbulancePage activeTrip={activeTrip} />
        <PatientProfilePage />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <ActiveTripPanel trip={activeTrip} />
        <ChatPanel tripId={activeTrip?._id} />
      </div>
    </DashboardLayout>
  );
}

