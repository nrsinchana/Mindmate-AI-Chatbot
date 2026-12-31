import { AlertCircle, CheckCircle2, X } from 'lucide-react';

export default function ToastNotification({ type = 'success', message, onClose }) {
  if (!message) return null;

  const isError = type === 'error';

  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={`animate-fade-in flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-sm shadow-card ${
        isError
          ? 'border-[#E8CFCB] bg-[#FAF1EF] text-[#8B4A42]'
          : 'border-[#C7DACD] bg-[#EEF3EE] text-[#426B55]'
      }`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        {isError ? (
          <AlertCircle className="h-4 w-4 shrink-0" />
        ) : (
          <CheckCircle2 className="h-4 w-4 shrink-0" />
        )}
        <span className="truncate font-medium">{message}</span>
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1 opacity-70 hover:opacity-100 transition"
          aria-label="Dismiss notification"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
