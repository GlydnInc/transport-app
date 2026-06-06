// src/app/rider/history/_components/BookingHistoryShell.tsx
'use client';

import { useState } from 'react';
import { cancelBooking } from '@/app/actions/processBooking';

// ─── LOCAL TYPES ──────────────────────────────────────────────────────────────

export interface BookingRecord {
  id:                string;
  created_at:        string;
  booking_status:    'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED' | 'IN_PROGRESS' | 'DISPUTED';
  seat_class:        string;
  trip_type:         string;
  luggage_tier:      string;
  passenger_count:   number;
  fare_kobo:         number;
  payment_status:    string;
  payment_reference?: string;
}

export interface LedgerEntry {
  id:                string;
  createdAt:         string;
  transactionType:   string;
  amountKobo:        number;
  balanceAfterKobo:  number;
  bookingId:         string | null | undefined; // nullable from DB; undefined when absent
}

type TabKey       = 'bookings' | 'transactions';
type StatusFilter = 'ALL' | 'CONFIRMED' | 'PENDING' | 'CANCELLED' | 'COMPLETED';

// ─── FORMATTERS ───────────────────────────────────────────────────────────────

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

// ─── STYLE MAPS ───────────────────────────────────────────────────────────────

const BOOKING_STATUS_STYLES: Record<string, string> = {
  CONFIRMED:   'bg-green-900/30  text-green-400  border-green-800',
  PENDING:     'bg-yellow-900/30 text-yellow-400 border-yellow-800',
  CANCELLED:   'bg-red-900/30    text-red-400    border-red-800',
  COMPLETED:   'bg-blue-900/30   text-blue-400   border-blue-800',
  IN_PROGRESS: 'bg-amber-900/30  text-amber-400  border-amber-800',
  DISPUTED:    'bg-orange-900/30 text-orange-400 border-orange-800',
};

const PAYMENT_STATUS_STYLES: Record<string, string> = {
  PAID:       'text-green-400',
  UNPAID:     'text-yellow-400',
  PROCESSING: 'text-blue-400',
  FAILED:     'text-red-400',
  REFUNDED:   'text-slate-400',
};

const TX_TYPE_LABELS: Record<string, string> = {
  BOOKING_PAYMENT:   'Booking Payment',
  BOOKING_REFUND:    'Booking Refund',
  WALLET_TOPUP:      'Wallet Top-Up',
  WALLET_WITHDRAWAL: 'Wallet Withdrawal',
  ESCROW_HOLD:       'Escrow Hold',
  ESCROW_RELEASE:    'Escrow Release',
  ESCROW_REFUND:     'Escrow Refund',
  DEFICIT_RECORD:    'Deficit Record',
  DEFICIT_RECOVERY:  'Deficit Recovery',
  PRIORITY_FEE:      'Priority Fee',
  NEGOTIATED_FARE:   'Negotiated Fare',
};

// ─── STATUS BADGE ─────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: string }): JSX.Element {
  const cls = BOOKING_STATUS_STYLES[status] ?? 'bg-slate-900/30 text-slate-400 border-slate-700';
  return (
    <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${cls}`}>
      {status}
    </span>
  );
}

// ─── BOOKING CARD ─────────────────────────────────────────────────────────────

interface BookingCardProps {
  booking:     BookingRecord;
  onCancelled: (id: string) => void;
}

function BookingCard({ booking, onCancelled }: BookingCardProps): JSX.Element {
  const [confirming, setConfirming] = useState<boolean>(false);
  const [loading,    setLoading]    = useState<boolean>(false);
  const [cardError,  setCardError]  = useState<string | null>(null);

  const canCancel =
    booking.booking_status === 'PENDING' ||
    booking.booking_status === 'CONFIRMED';

  function requestConfirm(): void {
    setConfirming(true);
  }

  function dismissConfirm(): void {
    setConfirming(false);
  }

  async function handleCancel(): Promise<void> {
    setLoading(true);
    setCardError(null);
    try {
      const result = await cancelBooking(booking.id);
      if (!result.success) {
        setCardError(result.error ?? 'Cancellation failed.');
        setLoading(false);
        setConfirming(false);
        return;
      }
      onCancelled(booking.id);
    } catch {
      setCardError('Unexpected error. Please try again.');
    }
    setLoading(false);
    setConfirming(false);
  }

  return (
    <li className="rounded-xl border border-slate-800 bg-[#0f172a]/60 px-4 py-4 space-y-3 list-none">

      {/* Header row */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-slate-200">
            #{booking.id.slice(0, 8).toUpperCase()}
          </p>
          <p className="text-xs text-slate-500 mt-0.5">{formatDate(booking.created_at)}</p>
        </div>
        <StatusBadge status={booking.booking_status} />
      </div>

      {/* Detail grid */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
        <div>
          <span className="text-slate-500">Class</span>
          <span className="ml-2 font-medium text-slate-200">{booking.seat_class}</span>
        </div>
        <div>
          <span className="text-slate-500">Type</span>
          <span className="ml-2 font-medium text-slate-200">
            {booking.trip_type.replace(/_/g, ' ')}
          </span>
        </div>
        <div>
          <span className="text-slate-500">Luggage</span>
          <span className="ml-2 font-medium text-slate-200">{booking.luggage_tier}</span>
        </div>
        <div>
          <span className="text-slate-500">Boarding</span>
          <span className="ml-2 font-medium text-slate-200">{booking.passenger_count}</span>
        </div>
      </div>

      {/* Fare row */}
      <div className="flex items-center justify-between border-t border-slate-800 pt-3">
        <div>
          <p className="text-xs text-slate-500">Total</p>
          <p className="text-sm font-bold text-slate-200">{formatNaira(booking.fare_kobo)}</p>
        </div>
        <span
          className={`text-xs font-medium ${
            PAYMENT_STATUS_STYLES[booking.payment_status] ?? 'text-slate-400'
          }`}
        >
          {booking.payment_status}
        </span>
      </div>

      {/* Payment reference */}
      {booking.payment_reference && (
        <p className="text-xs text-slate-500 font-mono truncate">
          Ref: {booking.payment_reference}
        </p>
      )}

      {/* Inline error */}
      {cardError && (
        <p className="text-xs text-red-400 border border-red-900/40 bg-red-950/20 rounded-lg px-3 py-2">
          {cardError}
        </p>
      )}

      {/* Cancel — first prompt */}
      {canCancel && !confirming && (
        <button
          type="button"
          onClick={requestConfirm}
          className="w-full rounded-lg border border-red-900/40 px-3 py-1.5 text-xs font-medium text-red-400 hover:bg-red-950/20 transition-colors"
        >
          Cancel Cruise
        </button>
      )}

      {/* Cancel — confirmation */}
      {canCancel && confirming && (
        <div className="space-y-2">
          <p className="text-xs text-slate-400 text-center">
            This cannot be undone. Confirm cancellation?
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={dismissConfirm}
              disabled={loading}
              className="flex-1 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800 transition-colors disabled:opacity-50"
            >
              Keep
            </button>
            <button
              type="button"
              onClick={handleCancel}
              disabled={loading}
              className="flex-1 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-500 transition-colors disabled:opacity-50"
            >
              {loading ? 'Cancelling…' : 'Yes, Cancel'}
            </button>
          </div>
        </div>
      )}

      {/* Retry payment CTA */}
      {booking.booking_status === 'PENDING' && booking.payment_status === 'FAILED' && (
        <a
          href="/rider/booking"
          className="block w-full text-center rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-[#090d16] hover:bg-amber-400 transition-colors"
        >
          Retry Payment
        </a>
      )}

    </li>
  );
}

// ─── TRANSACTION ROW ──────────────────────────────────────────────────────────

function TransactionRow({ entry }: { entry: LedgerEntry }): JSX.Element {
  const isCredit = [
    'WALLET_TOPUP',
    'BOOKING_REFUND',
    'ESCROW_REFUND',
    'ESCROW_RELEASE',
  ].includes(entry.transactionType);

  return (
    <li className="flex items-center justify-between py-3 border-b border-slate-800 last:border-0 list-none">
      <div className="space-y-0.5">
        <p className="text-sm font-medium text-slate-200">
          {TX_TYPE_LABELS[entry.transactionType] ?? entry.transactionType}
        </p>
        <p className="text-xs text-slate-500">
          {formatDateTime(entry.createdAt)}
          {entry.bookingId && (
            <span className="ml-2 font-mono">
              #{entry.bookingId.slice(0, 8).toUpperCase()}
            </span>
          )}
        </p>
      </div>
      <div className="text-right space-y-0.5">
        <p className={`text-sm font-bold ${isCredit ? 'text-green-400' : 'text-red-400'}`}>
          {isCredit ? '+' : '−'}{formatNaira(entry.amountKobo)}
        </p>
        <p className="text-xs text-slate-500">
          Bal: {formatNaira(entry.balanceAfterKobo)}
        </p>
      </div>
    </li>
  );
}

// ─── SHELL ────────────────────────────────────────────────────────────────────

export default function BookingHistoryShell({
  bookings:     initialBookings,
  transactions,
  userId,
}: {
  bookings:     BookingRecord[];
  transactions: LedgerEntry[];
  userId:       string;
}): JSX.Element {
  void userId;

  const [tab,      setTab]      = useState<TabKey>('bookings');
  const [filter,   setFilter]   = useState<StatusFilter>('ALL');
  const [bookings, setBookings] = useState<BookingRecord[]>(initialBookings);

  const STATUS_FILTERS: StatusFilter[] = [
    'ALL', 'CONFIRMED', 'PENDING', 'CANCELLED', 'COMPLETED',
  ];

  const filtered: BookingRecord[] =
    filter === 'ALL'
      ? bookings
      : bookings.filter((b) => b.booking_status === filter);

  function handleCancelled(bookingId: string): void {
    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId ? { ...b, booking_status: 'CANCELLED' as const } : b
      )
    );
  }

  return (
    <div className="space-y-4">

      {/* Tabs */}
      <div className="flex border-b border-slate-800">
        {(['bookings', 'transactions'] as TabKey[]).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`px-4 py-2.5 text-sm font-medium capitalize transition-colors border-b-2 -mb-px ${
              tab === t
                ? 'border-amber-500 text-amber-400'
                : 'border-transparent text-slate-500 hover:text-slate-300'
            }`}
          >
            {t === 'bookings' ? 'Cruises' : 'Transactions'}
          </button>
        ))}
      </div>

      {/* Bookings Tab */}
      {tab === 'bookings' && (
        <div className="space-y-4">

          {/* Status filters */}
          <div className="flex gap-2 flex-wrap">
            {STATUS_FILTERS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setFilter(s)}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                  filter === s
                    ? 'border-amber-500 bg-amber-500/10 text-amber-400'
                    : 'border-slate-700 bg-[#131926] text-slate-400 hover:border-slate-500'
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          {/* Empty state */}
          {filtered.length === 0 ? (
            <div className="text-center py-14 space-y-3">
              <p className="text-4xl">🚌</p>
              <p className="text-sm text-slate-400">
                {filter === 'ALL'
                  ? 'No Cruises found.'
                  : `No ${filter.toLowerCase()} Cruises.`}
              </p>
              <a
                href="/rider/booking"
                className="inline-block rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-[#090d16] hover:bg-amber-400 transition-colors"
              >
                Schedule a Cruise
              </a>
            </div>
          ) : (
            <ul className="space-y-3">
              {filtered.map((b) => (
                <BookingCard key={b.id} booking={b} onCancelled={handleCancelled} />
              ))}
            </ul>
          )}

        </div>
      )}

      {/* Transactions Tab */}
      {tab === 'transactions' && (
        <div>
          {transactions.length === 0 ? (
            <div className="text-center py-14">
              <p className="text-sm text-slate-400">No transactions yet.</p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-800">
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