// src/app/(dashboard)/bookings/_components/BookingCard.tsx
'use client';

import { useState } from 'react';
import { cancelBooking } from '@/app/actions/processBooking';

// ─── LOCAL TYPES ──────────────────────────────────────────────────────────────
// BookingRecord and BookingStatus previously imported from deleted @/lib/booking-engine.

export type BookingStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'CANCELLED'
  | 'COMPLETED'
  | 'IN_PROGRESS'
  | 'DISPUTED';

export interface BookingRecord {
  id:                 string;
  created_at:         string;
  booking_status:     BookingStatus;
  payment_status:     string;
  seat_class:         string;
  trip_type:          string;
  luggage_tier:       string;
  passenger_count:    number;
  fare_kobo:          number;
  payment_reference?: string;
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────

function formatNaira(kobo: number): string {
  return new Intl.NumberFormat('en-NG', {
    style:                 'currency',
    currency:              'NGN',
    minimumFractionDigits: 2,
  }).format(kobo / 100);
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-NG', {
    weekday: 'short',
    year:    'numeric',
    month:   'short',
    day:     'numeric',
  });
}

// ─── STYLE MAPS (dark panel — slate text only) ────────────────────────────────

const STATUS_PILL: Record<BookingStatus, string> = {
  PENDING:     'bg-yellow-900/30 text-yellow-400 border-yellow-800',
  CONFIRMED:   'bg-green-900/30  text-green-400  border-green-800',
  CANCELLED:   'bg-red-900/30    text-red-400    border-red-800',
  COMPLETED:   'bg-blue-900/30   text-blue-400   border-blue-800',
  IN_PROGRESS: 'bg-amber-900/30  text-amber-400  border-amber-800',
  DISPUTED:    'bg-orange-900/30 text-orange-400 border-orange-800',
};

const CANCELLABLE: BookingStatus[] = ['PENDING', 'CONFIRMED'];

// ─── COMPONENT ────────────────────────────────────────────────────────────────

export default function BookingCard({
  booking,
  onCancelled,
}: {
  booking:     BookingRecord;
  userId:      string;        // retained in props for upstream compatibility
  onCancelled: (id: string) => void;
}): JSX.Element {
  const [cancelling,   setCancelling]   = useState<boolean>(false);
  const [error,        setError]        = useState<string | null>(null);
  const [confirmOpen,  setConfirmOpen]  = useState<boolean>(false);

  async function handleCancel(): Promise<void> {
    setCancelling(true);
    setError(null);

    // cancelBooking in processBooking.ts takes (bookingId) only — no userId arg
    const result = await cancelBooking(booking.id);

    if (!result.success) {
      setError(result.error ?? 'Cancellation failed.');
      setCancelling(false);
      setConfirmOpen(false);
      return;
    }

    onCancelled(booking.id);
    setCancelling(false);
    setConfirmOpen(false);
  }

  const canCancel = CANCELLABLE.includes(booking.booking_status);

  return (
    <li className="rounded-xl border border-slate-800 bg-[#0f172a]/60 px-4 py-4 space-y-3 list-none">

      {/* Header row */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-slate-200">
            Cruise #{booking.id.slice(0, 8).toUpperCase()}
          </p>
          <p className="text-xs text-slate-500 mt-0.5">
            {formatDate(booking.created_at)}
          </p>
        </div>
        <span
          className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${
            STATUS_PILL[booking.booking_status] ?? 'bg-slate-800/40 text-slate-400 border-slate-700'
          }`}
        >
          {booking.booking_status}
        </span>
      </div>

      {/* Cruise meta */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-slate-500">
        <span>Cabin: <strong className="text-slate-200">{booking.seat_class}</strong></span>
        <span>Service: <strong className="text-slate-200">{booking.trip_type.replace(/_/g, ' ')}</strong></span>
        <span>Luggage: <strong className="text-slate-200">{booking.luggage_tier}</strong></span>
        <span>Boarding: <strong className="text-slate-200">{booking.passenger_count}</strong></span>
      </div>

      {/* Fare */}
      <div className="flex items-center justify-between border-t border-slate-800 pt-3">
        <span className="text-xs text-slate-500">Total</span>
        <span className="text-sm font-bold text-slate-200">
          {formatNaira(booking.fare_kobo)}
        </span>
      </div>

      {/* Payment reference */}
      {booking.payment_reference && (
        <p className="text-xs text-slate-500">
          Ref: <span className="font-mono text-slate-400">{booking.payment_reference}</span>
        </p>
      )}

      {/* Error */}
      {error && (
        <p className="text-xs text-red-400 border border-red-900/40 bg-red-950/20 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      {/* Cancel — first prompt */}
      {canCancel && !confirmOpen && (
        <button
          type="button"
          onClick={() => setConfirmOpen(true)}
          className="w-full rounded-lg border border-red-900/40 px-3 py-1.5 text-xs font-medium text-red-400 hover:bg-red-950/20 transition-colors"
        >
          Cancel Cruise
        </button>
      )}

      {/* Cancel — confirmation */}
      {canCancel && confirmOpen && (
        <div className="space-y-2">
          <p className="text-xs text-slate-400 text-center">
            Are you sure? This cannot be undone.
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setConfirmOpen(false)}
              disabled={cancelling}
              className="flex-1 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800 transition-colors disabled:opacity-50"
            >
              Keep Cruise
            </button>
            <button
              type="button"
              onClick={handleCancel}
              disabled={cancelling}
              className="flex-1 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-slate-100 hover:bg-red-500 transition-colors disabled:opacity-50"
            >
              {cancelling ? 'Cancelling…' : 'Yes, Cancel'}
            </button>
          </div>
        </div>
      )}

      {/* Retry payment */}
      {booking.booking_status === 'PENDING' && booking.payment_status === 'FAILED' && (
        <a
          href="/rider/booking"
          className="block w-full text-center rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-[#090D16] hover:bg-amber-400 transition-colors"
        >
          Retry Payment
        </a>
      )}

    </li>
  );
}