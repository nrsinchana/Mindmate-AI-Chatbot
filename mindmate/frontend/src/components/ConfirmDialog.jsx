import { useEffect, useRef } from 'react';
import { AlertTriangle, X } from 'lucide-react';

export default function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  danger = false,
  loading = false,
  onConfirm,
  onCancel,
}) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      onClose={onCancel}
      className="rounded-3xl border border-[#E3ECE6] bg-white p-0 shadow-float backdrop:bg-[#303B35]/35 backdrop:backdrop-blur-xs max-w-md w-[calc(100%-2rem)]"
    >
      <div className="p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-2xl ${
                danger ? 'bg-[#FAF1EF] text-[#8B4A42]' : 'bg-[#EEF3EE] text-[#426B55]'
              }`}
            >
              <AlertTriangle className="h-5 w-5" />
            </div>
            <h3 className="font-heading text-lg font-semibold text-[#303B35]">{title}</h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl p-1.5 text-[#849087] hover:bg-[#F7F8F4] hover:text-[#303B35] transition"
            aria-label="Close dialog"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-[#849087]">{description}</p>

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="rounded-2xl border border-[#E3ECE6] bg-[#F7F8F4] px-4 py-2.5 text-sm font-medium text-[#303B35] hover:bg-[#EEF3EE] transition"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`rounded-2xl px-4 py-2.5 text-sm font-semibold text-white transition disabled:opacity-60 ${
              danger
                ? 'bg-[#B36A62] hover:bg-[#9B5750]'
                : 'bg-[#789B83] hover:bg-[#426B55]'
            }`}
          >
            {loading ? 'Processing...' : confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}
