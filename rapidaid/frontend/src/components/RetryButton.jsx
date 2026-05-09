export default function RetryButton() {
  return (
    <button
      type="button"
      onClick={() => window.location.reload()}
      className="rounded-md bg-brand-red px-3 py-2 text-sm font-semibold text-white"
    >
      Retry Connection
    </button>
  );
}

