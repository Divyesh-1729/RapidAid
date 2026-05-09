import { useUiStore } from '../store/uiStore.js';

export default function ConnectionBanner() {
  const isConnected = useUiStore((s) => s.isConnected);
  if (isConnected) return null;

  return (
    <div className="fixed inset-x-0 top-0 z-50 bg-amber-500 px-4 py-2 text-sm font-medium text-white">
      <div className="mx-auto flex max-w-5xl items-center gap-2">
        <span className="h-3 w-3 animate-spin rounded-full border-2 border-white border-t-transparent" />
        Real-time connection lost. Reconnecting…
      </div>
    </div>
  );
}

