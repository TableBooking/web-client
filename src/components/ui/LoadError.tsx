import { AlertCircle, RotateCw } from 'lucide-react';

export function LoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-5 text-rose-800">
    <p className="flex items-start gap-2"><AlertCircle className="h-5 w-5 shrink-0" aria-hidden="true" />{message}</p>
    <button type="button" onClick={onRetry} className="site-button site-button-secondary site-button-compact mt-4">
      <RotateCw className="h-4 w-4" aria-hidden="true" />Try again
    </button>
  </div>;
}
