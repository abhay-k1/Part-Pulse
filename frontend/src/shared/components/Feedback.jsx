import { AlertCircle, Loader2 } from 'lucide-react';

export function Spinner({ label = 'Loading...' }) {
  return (
    <div role="status" className="inline-flex items-center gap-2.5 text-sm font-medium text-[#4A5060]">
      <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

export function ErrorMessage({ message, onRetry }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#C42B31]/30 bg-[#FDECEC] px-4 py-3 text-sm font-medium text-[#8A1F24]"
    >
      <span className="inline-flex items-center gap-2">
        <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{message}</span>
      </span>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="rounded-full border border-[#8A1F24] px-3 py-1 text-xs font-semibold hover:bg-[#8A1F24] hover:text-white"
        >
          Try again
        </button>
      )}
    </div>
  );
}
