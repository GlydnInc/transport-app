'use client';
// src/components/booking/CancellationModal.tsx
// Step 22 / U3 — Fee preview before Cruiser confirms cancellation.
// Shows tier label + computed fee + refund amount. All refunds → GLYDN wallet only.

interface CancellationPreview {
  tier: 'NONE' | '7D_PLUS' | '7D_TO_24H' | '24H_TO_1H' | 'SUB_1H' | 'NO_SHOW';
  penalty_pct: number;
  fee_kobo: number;
  refund_kobo: number;
}

interface CancellationModalProps {
  open: boolean;
  preview: CancellationPreview | null;
  isLoading: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

const TIER_LABELS: Record<string, string> = {
  '7D_PLUS': 'More than 7 days before departure',
  '7D_TO_24H': '7 days to 24 hours before departure',
  '24H_TO_1H': '24 hours to 1 hour before departure',
  SUB_1H: 'Less than 1 hour before departure',
  NO_SHOW: 'No-show',
  NONE: 'Standard',
};

function formatKobo(kobo: number): string {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 2,
  }).format(kobo / 100);
}

export default function CancellationModal({
  open,
  preview,
  isLoading,
  onConfirm,
  onClose,
}: CancellationModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl space-y-5">
        <h2 className="text-base font-semibold text-gray-900">
          Cancel this Cruise?
        </h2>

        {preview ? (
          <>
            <div className="rounded-lg bg-gray-50 p-4 space-y-3 text-sm">
              {/* Tier */}
              <div>
                <p className="text-xs text-gray-400 uppercase tracking-wide mb-0.5">
                  Cancellation Window
                </p>
                <p className="font-medium text-gray-800">
                  {TIER_LABELS[preview.tier] ?? preview.tier}
                </p>
              </div>

              {/* Penalty */}
              <div className="flex justify-between items-center">
                <span className="text-gray-500">Cancellation Fee</span>
                <span className="font-semibold text-red-600">
                  {preview.penalty_pct === 0
                    ? 'None'
                    : `${preview.penalty_pct.toFixed(1)}% — ${formatKobo(preview.fee_kobo)}`}
                </span>
              </div>

              {/* Refund */}
              <div className="flex justify-between items-center">
                <span className="text-gray-500">Refund to GLYDN Wallet</span>
                <span className="font-semibold text-green-600">
                  {formatKobo(preview.refund_kobo)}
                </span>
              </div>
            </div>

            {preview.refund_kobo === 0 && (
              <p className="text-xs text-red-500">
                No refund will be issued for this cancellation.
              </p>
            )}

            <p className="text-xs text-gray-400">
              Refunds are credited to your GLYDN wallet only — not to your
              original payment method.
            </p>
          </>
        ) : (
          <p className="text-sm text-gray-500">Calculating cancellation fee…</p>
        )}

        <div className="flex gap-3">
          <button
            onClick={onClose}
            disabled={isLoading}
            className="flex-1 rounded-lg border border-gray-200 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            Keep Booking
          </button>
          <button
            onClick={onConfirm}
            disabled={isLoading || !preview}
            className="flex-1 rounded-lg bg-red-600 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
          >
            {isLoading ? 'Processing…' : 'Confirm Cancel'}
          </button>
        </div>
      </div>
    </div>
  );
}