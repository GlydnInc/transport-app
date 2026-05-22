'use client';

import { useState } from 'react';
import { cancelBooking } from '@/lib/booking-engine';
import type { BookingRecord, BookingStatus } from '@/lib/booking-engine';

function formatNaira(kobo: number): string {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 2,
  }).format(kobo / 100);
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-NG', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

const STATUS_PILL: Record<BookingStatus, string> = {
  PENDING:   'bg-yellow-100 text-yellow-800 border-yellow-200',
  CONFIRMED: 'bg-green-100  text-green-800  border-green-200',
  CANCELLED: 'bg-red-100    text-red-800    border-red-200',
  COMPLETED: 'bg-blue-100   text-blue-800   border-blue-200',
  REFUNDED:  'bg-gray-100   text-gray-800   border-gray-200',
};

const CANCELLABLE: BookingStatus[] = ['PENDING', 'CONFIRMED'];

export default function BookingCard({
  booking,
  userId,
  onCancelled,
}: {
  booking: BookingRecord;
  userId: string;
  onCancelled: (id: string) => void;
}) {
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  async function handleCancel() {
    setCancelling(true);
    setError(null);

    const result = await cancelBooking(booking.id, userId);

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
    <li className="rounded-md border border-border bg-card px-4 py-4 space-y-3">
      {/* Header row */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-sm font-semibold">
            Booking #{booking.id.slice(0, 8).toUpperCase()}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">
            {formatDate(booking.created_at)}
          </p>
        </div>
        <span
          className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${
            STATUS_PILL[booking.booking_status]
          }`}
        >
          {booking.booking_status}
        </span>
      </div>

      {/* Trip meta */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <span>Class: <strong className="text-foreground">{booking.seat_class}</strong></span>
        <span>Type: <strong className="text-foreground">{booking.trip_type.replace('_', ' ')}</strong></span>
        <span>Luggage: <strong className="text-foreground">{booking.luggage_tier}</strong></span>
        <span>
          Passengers: <strong className="text-foreground">{booking.passenger_count}</strong>
        </span>
      </div>

      {/* Fare */}
      <div className="flex items-center justify-between border-t border-border pt-3">
        <span className="text-xs text-muted-foreground">Total</span>
        <span className="text-sm font-bold">
          {formatNaira(booking.fare_kobo)}
        </span>
      </div>

      {/* Payment reference */}
      {booking.payment_reference && (
        <p className="text-xs text-muted-foreground">
          Ref: <span className="font-mono">{booking.payment_reference}</span>
        </p>
      )}

      {/* Error */}
      {error && (
        <p className="text-xs text-destructive border border-destructive/30 bg-destructive/10 rounded px-2 py-1">
          {error}
        </p>
      )}

      {/* Cancel flow */}
      {canCancel && !confirmOpen && (
        <button
          type="button"
          onClick={() => setConfirmOpen(true)}
          className="w-full rounded-md border border-destructive/50 px-3 py-1.5 text-xs font-medium text-destructive hover:bg-destructive/10 transition-colors"
        >
          Cancel Booking
        </button>
      )}

      {canCancel && confirmOpen && (
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground text-center">
            Are you sure? This action cannot be undone.
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setConfirmOpen(false)}
              disabled={cancelling}
              className="flex-1 rounded-md border border-border px-3 py-1.5 text-xs font-medium hover:bg-accent transition-colors disabled:opacity-50"
            >
              Keep Booking
            </button>
            <button
              type="button"
              onClick={handleCancel}
              disabled={cancelling}
              className="flex-1 rounded-md bg-destructive px-3 py-1.5 text-xs font-semibold text-white hover:bg-destructive/90 transition-colors disabled:opacity-50"
            >
              {cancelling ? 'Cancelling…' : 'Yes, Cancel'}
            </button>
          </div>
        </div>
      )}

      {/* Retry payment for failed/unpaid */}
      {booking.booking_status === 'PENDING' &&
        booking.payment_status === 'FAILED' && (
          <a
            href={`/bookings/new`}
            className="block w-full text-center rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            Retry Payment
          </a>
        )}
    </li>
  );
}
