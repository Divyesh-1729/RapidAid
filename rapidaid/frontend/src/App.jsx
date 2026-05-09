import { useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import AppRouter from './routes/AppRouter.jsx';
import { useAuthStore } from './store/authStore.js';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import ConnectionBanner from './components/ConnectionBanner.jsx';
import ReconnectHandler from './components/ReconnectHandler.jsx';

export default function App() {
  const hydrate = useAuthStore((s) => s.hydrate);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  return (
    <ErrorBoundary>
      <ReconnectHandler />
      <ConnectionBanner />
      <Toaster position="top-right" />
      <AppRouter />
    </ErrorBoundary>
  );
}

