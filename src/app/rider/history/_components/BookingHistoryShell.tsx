// src/app/rider/history/_components/BookingHistoryShell.tsx
'use client';

import { useState } from 'react';
import { cancelBooking } from '@/app/actions/processBooking';
import type { BookingRecord } from '@/lib/booking-engine';
import type { LedgerEntry } from '@/lib/transactionLogic';

type TabKey = 'bookings' | 'transactions';
type StatusFilter = 'ALL' | 'CONFIRMED' | 'PENDING' | 'CANCELLED' | 'COMPLETED';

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

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('en-NG', {
    month:  'short',
    day:    'numeric',
    hour:   '2-digit',
    minute: '2-digit',
  });
}

const BOOKING_STATUS_STYLES: Record<string, string> = {
  CONFIRMED: 'bg-green-900/30 text-green-400 border-green-800',
  PENDING:   'bg-yellow-900/30 text-yellow-400 border-yellow-800',
  CANCELLED: 'bg-red-900/30   text-red-400   border-red-800',
  COMPLETED: 'bg-blue-900/30  text-blue-400  border-blue-800',
  REFUNDED:  'bg-muted         text-muted-foreground border-border',
};

const PAYMENT_STATUS_STYLES: Record<string, string> = {
  PAID:       'text-green-400',
  UNPAID:     'text-yellow-400',
  PROCESSING: 'text-blue-400',
  FAILED:     'text-red-400',
  REFUNDED:   'text-muted-foreground',
};

const TX_TYPE_LABELS: Record<string, string> = {
  BOOKING_PAYMENT:  'Booking Payment',
  BOOKING_REFUND:   'Booking Refund',
  WALLET_TOPUP:     'Wallet Top-Up',
  WALLET_WITHDRAWAL:'Wallet Withdrawal',
  ESCROW_HOLD:      'Escrow Hold',
  ESCROW_RELEASE:   'Escrow Release',
  ESCROW_REFUND:    'Escrow Refund',
};

function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
        BOOKING_STATUS_STYLES[status] ?? 'bg-muted text-muted-foreground border-border'
      }`}
    >
      {status}
    </span>
  );
}

function BookingCard({
  booking,
  onCancelled,
}: {
  booking:     BookingRecord;
  onCancelled: (id: string) => void;
}) {
  const [confirming, setConfirming] = useState(false);
  const [loading,    setLoading]    = useState(false);
  const [error,      setError]      = useState<string | null>(null);

  const canCancel = ['PENDING', 'CONFIRMED'].includes(booking.booking_status);

  async function handleCancel() {
    setLoading(true);
    setError(null);
    const result = await cancelBooking(booking.id);
    if (!result.success) {
      setError(result.error ?? 'Cancellation failed.');
      setLoading(false);
      setConfirming(false);
      return;
    }
    onCancelled(booking.id);
    setLoading(false);
    setConfirming(false);
  }

  return (
    <li className="rounded-xl border border-border bg-card px-4 py-4 space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-foreground dark:text-slate-200">
            #{booking.id.slice(0, 8).toUpperCase()}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">
            {formatDate(booking.created_at)}
          </p>
        </div>
        <StatusBadge status={booking.booking_status} />
      </div>

      <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
        <div>
          <span className="text-muted-foreground">Class</span>
          <span className="ml-2 font-medium text-foreground dark:text-slate-200">
            {booking.seat_class}
          </span>
        </div>
        <div>
          <span className="text-muted-foreground">Type</span>
          <span className="ml-2 font-medium text-foreground dark:text-slate-200">
            {booking.trip_type.replace('_', ' ')}
          </span>
        </div>
        <div>
          <span className="text-muted-foreground">Luggage</span>
          <span className="ml-2 font-medium text-foreground dark:text-slate-200">
            {booking.luggage_tier}
          </span>
        </div>
        <div>
          <span className="text-muted-foreground">Pax</span>
          <span className="ml-2 font-medium text-foreground dark:text-slate-200">
            {booking.passenger_count}
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-border pt-3">
        <div>
          <p className="text-xs text-muted-foreground">Total</p>
          <p className="text-sm font-bold text-foreground dark:text-slate-200">
            {formatNaira(booking.fare_kobo)}
          </p>
        </div>
        <span
          className={`text-xs font-medium ${
            PAYMENT_STATUS_STYLES[booking.payment_status] ?? 'text-muted-foreground'
          }`}
        >
          {booking.payment_status}
        </span>
      </div>

      {booking.payment_reference && (
        <p className="text-xs text-muted-foreground font-mono truncate">
          Ref: {booking.payment_reference}
        </p>
      )}

      {error && (
        <p className="text-xs text-destructive border border-destructive/30 bg-destructive/10 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      {canCancel && !confirming && (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="w-full rounded-lg border border-destructive/40 px-3 py-1.5 text-xs font-medium text-destructive hover:bg-destructive/10 transition-colors"
        >
          Cancel Booking
        </button>
      )}

      {canCancel && confirming && (
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground text-center">
            This cannot be undone. Confirm cancellation?
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setConfirming(false)}
              disabled={loading}
              className="flex-1 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground dark:text-slate-200 hover:bg-accent transition-colors disabled:opacity-50"
            >
              Keep
            </button>
            <button
              type="button"
              onClick={handleCancel}
              disabled={loading}
              className="flex-1 rounded-lg bg-destructive px-3 py-1.5 text-xs font-semibold text-white hover:bg-destructive/90 transition-colors disabled:opacity-50"
            >
              {loading ? 'Cancelling…' : 'Yes, Cancel'}
            </button>
          </div>
        </div>
      )}

      {booking.booking_status === 'PENDING' &&
        booking.payment_status === 'FAILED' && (
          <a
            href="/rider/booking"
            className="block w-full text-center rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            Retry Payment
          </a>
        )}
    </li>
  );
}

function TransactionRow({ entry }: { entry: LedgerEntry }) {
  const isCredit = [
    'WALLET_TOPUP',
    'BOOKING_REFUND',
    'ESCROW_REFUND',
    'ESCROW_RELEASE',
  ].includes(entry.transactionType);

  return (
    <li className="flex items-center justify-between py-3 border-b border-border last:border-0">
      <div className="space-y-0.5">
        <p className="text-sm font-medium text-foreground dark:text-slate-200">
          {TX_TYPE_LABELS[entry.transactionType] ?? entry.transactionType}
        </p>
        <p className="text-xs text-muted-foreground">
          {formatDateTime(entry.createdAt)}
          {entry.bookingId && (
            <span className="ml-2 font-mono">
              #{entry.bookingId.slice(0, 8).toUpperCase()}
            </span>
          )}
        </p>
      </div>
      <div className="text-right space-y-0.5">
        <p
          className={`text-sm font-bold ${
            isCredit ? 'text-green-400' : 'text-red-400'
          }`}
        >
          {isCredit ? '+' : '−'}{formatNaira(entry.amountKobo)}
        </p>
        <p className="text-xs text-muted-foreground">
          Bal: {formatNaira(entry.balanceAfterKobo)}
        </p>
      </div>
    </li>
  );
}

export default function BookingHistoryShell({
  bookings:     initialBookings,
  transactions,
  userId,
}: {
  bookings:     BookingRecord[];
  transactions: LedgerEntry[];
  userId:       string;
}) {
  const [tab,      setTab]      = useState<TabKey>('bookings');
  const [filter,   setFilter]   = useState<StatusFilter>('ALL');
  const [bookings, setBookings] = useState<BookingRecord[]>(initialBookings);

  const STATUS_FILTERS: StatusFilter[] = [
    'ALL', 'CONFIRMED', 'PENDING', 'CANCELLED', 'COMPLETED',
  ];

  const filtered = filter === 'ALL'
    ? bookings
    : bookings.filter((b) => b.booking_status === filter);

  function handleCancelled(bookingId: string) {
    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? { ...b, booking_status: 'CANCELLED' as const }
          : b
      )
    );
  }

  return (
    <div className="space-y-4">
      {/* Tabs */}
      <div className="flex border-b border-border">
        {(['bookings', 'transactions'] as TabKey[]).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`px-4 py-2.5 text-sm font-medium capitalize transition-colors border-b-2 -mb-px ${
              tab === t
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'bookings' && (
        <div className="space-y-4">
          {/* Status filter */}
          <div className="flex gap-2 flex-wrap">
            {STATUS_FILTERS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setFilter(s)}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                  filter === s
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border bg-card text-muted-foreground hover:border-primary/40'
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div className="text-center py-14 space-y-3">
              <p className="text-4xl">🚌</p>
              <p className="text-sm text-muted-foreground">
                {filter === 'ALL'
                  ? 'No bookings found.'
                  : `No ${filter.toLowerCase()} bookings.`}
              </p>
              <a
                href="/rider/booking"
                className="inline-block rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
              >
                Book a Trip
              </a>
            </div>
          ) : (
            <ul className="space-y-3">
              {filtered.map((b) => (
                <BookingCard
                  key={b.id}
                  booking={b}
                  onCancelled={handleCancelled}
                />
              ))}
            </ul>
          )}
        </div>
      )}

      {tab === 'transactions' && (
        <div>
          {transactions.length === 0 ? (
            <div className="text-center py-14">
              <p className="text-sm text-muted-foreground">
                No transactions yet.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {transactions.map((entry) => (
                <TransactionRow key={entry.id} entry={entry} />
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
