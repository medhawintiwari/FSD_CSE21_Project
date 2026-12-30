import { AlertTriangle, X } from 'lucide-react';

export function ConfirmModal({
  open,
  title = 'Confirm action',
  description,
  confirmLabel = 'Delete',
  loading = false,
  onConfirm,
  onCancel,
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md rounded-[14px] bg-[#161616] border border-[#2A2A2A] p-6 animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-[10px] bg-[#E47777]/10 border border-[#E47777]/25 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-4 h-4 text-[#E47777]" />
            </div>
            <h3 className="text-base font-semibold text-[#F5F5F5]">{title}</h3>
          </div>
          <button
            onClick={onCancel}
            className="text-[#5F5F5F] hover:text-[#F5F5F5] transition-colors"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="mt-4 text-sm text-[#929292] leading-relaxed">{description}</p>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button onClick={onCancel} className="btn-ghost" disabled={loading}>
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-[10px] bg-[#E47777] text-[#090909] font-medium text-sm px-4 py-2 transition-colors hover:bg-[#ec8a8a] disabled:opacity-50"
          >
            {loading ? 'Removing...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
