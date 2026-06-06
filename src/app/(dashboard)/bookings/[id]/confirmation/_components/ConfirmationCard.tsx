// src/app/(dashboard)/bookings/[id]/confirmation/_components/ConfirmationCard.tsx
'use client';

import { useRouter } from 'next/navigation';

// ─── LOCAL TYPE ───────────────────────────────────────────────────────────────
// BookingRecord was previously imported from @/lib/booking-engine (deleted).
// Declared locally using the exact fields this component consumes.

interface FareBreakdown {
  baseFareKobo:   number;
  luggageFeeKobo: number;
  surchargeKobo:  number;
  totalKobo:      number;
}

export interface BookingRecord {
  id:                string;
  booking_status:    string;
  payment_status:    string;
  seat_class:        string;
  trip_type:         string;
  luggage_tier:      string;
  passenger_count:   number;
  payment_reference?: string;
  breakdown:         FareBreakdown;
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────

function formatNaira(kobo: number): string {
  return new Intl.NumberFormat('en-NG', {
    style:                 'currency',
    currency:              'NGN',
    minimumFractionDigits: 2,
  }).format(kobo / 100);
}

// ─── STYLE MAPS (dark panel — slate text only, never light bg) ────────────────

const STATUS_STYLES: Record<string, string> = {
  CONFIRMED:   'bg-green-900/30  text-green-400  border-green-800',
  PENDING:     'bg-yellow-900/30 text-yellow-400 border-yellow-800',
  CANCELLED:   'bg-red-900/30    text-red-400    border-red-800',
  COMPLETED:   'bg-blue-900/30   text-blue-400   border-blue-800',
  REFUNDED:    'bg-slate-800/40  text-slate-400  border-slate-700',
};

const PAYMENT_STYLES: Record<string, string> = {
  PAID:        'bg-green-900/30  text-green-400  border-green-800',
  UNPAID:      'bg-yellow-900/30 text-yellow-400 border-yellow-800',
  PROCESSING:  'bg-blue-900/30   text-blue-400   border-blue-800',
  FAILED:      'bg-red-900/30    text-red-400    border-red-800',
  REFUNDED:    'bg-slate-800/40  text-slate-400  border-slate-700',
};

// ─── SUB-COMPONENTS ───────────────────────────────────────────────────────────

function Badge({ label, styleClass }: { label: string; styleClass: string }): JSX.Element {
  return (
    <span className={`inline-block rounded-full border px-3 py-0.5 text-xs font-semibold ${styleClass}`}>
      {label}
    </span>
  );
}

function Row({ label, value }: { label: string; value: string }): JSX.Element {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-slate-500">{label}</span>
      <span className="font-medium text-slate-200">{value}</span>
    </div>
  );
}

// ─── COMPONENT ────────────────────────────────────────────────────────────────

export default function ConfirmationCard({ booking }: { booking: BookingRecord }): JSX.Element {
  const router = useRouter();

  const isSuccess =
    booking.booking_status === 'CONFIRMED' &&
    booking.payment_status === 'PAID';

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="text-center space-y-2">
        <div className="text-4xl">{isSuccess ? '✅' : '🕐'}</div>
        <h1 className="text-xl font-bold tracking-tight text-slate-100">
          {isSuccess ? 'Cruise Confirmed' : 'Cruise Received'}
        </h1>
        <p className="text-sm text-slate-400">
          {isSuccess
            ? 'Your cabin is reserved. Safe Cruising!'
            : 'Your payment is being processed. Check back shortly.'}
        </p>
      </div>

      {/* Status badges */}
      <div className="flex justify-center gap-3 flex-wrap">
        <Badge
          label={`Cruise: ${booking.booking_status}`}
          styleClass={STATUS_STYLES[booking.booking_status] ?? 'bg-slate-800/40 text-slate-400 border-slate-700'}
        />
        <Badge
          label={`Payment: ${booking.payment_status}`}
          styleClass={PAYMENT_STYLES[booking.payment_status] ?? 'bg-slate-800/40 text-slate-400 border-slate-700'}
        />
      </div>

      {/* Cruise details */}
      <div className="rounded-xl border border-slate-800 bg-[#0f172a]/60 px-4 py-4 space-y-3">
        <p className="text-sm font-semibold text-slate-200">Cruise Details</p>
        <div className="space-y-2">
          <Row label="Cruise ID"   value={booking.id.slice(0, 8).toUpperCase()} />
          <Row label="Cabin Class" value={booking.seat_class} />
          <Row label="Service"     value={booking.trip_type.replace(/_/g, ' ')} />
          <Row label="Luggage"     value={booking.luggage_tier} />
          <Row
            label="Boarding"
            value={`${booking.passenger_count} passenger${booking.passenger_count > 1 ? 's' : ''}`}
          />
          {booking.payment_reference && (
            <Row label="Payment Ref" value={booking.payment_reference} />
          )}
        </div>
      </div>

      {/* Fare breakdown */}
      <div className="rounded-xl border border-slate-800 bg-[#0f172a]/60 px-4 py-4 space-y-3">
        <p className="text-sm font-semibold text-slate-200">Fare Breakdown</p>
        <div className="space-y-2">
          <Row label="Base Fare" value={formatNaira(booking.breakdown.baseFareKobo)} />
          {booking.breakdown.luggageFeeKobo > 0 && (
            <Row label="Luggage Fee" value={formatNaira(booking.breakdown.luggageFeeKobo)} />
          )}
          <Row label="Surcharge" value={formatNaira(booking.breakdown.surchargeKobo)} />
          <div className="border-t border-slate-800 pt-2">
            <Row label="Total Paid" value={formatNaira(booking.breakdown.totalKobo)} />
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <button
          type="button"
          onClick={() => router.push('/bookings')}
          className="flex-1 rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 hover:border-slate-500 hover:text-slate-100 transition-colors"
        >
          My Cruises
        </button>
        <button
          type="button"
          onClick={() => router.push('/rider/booking')}
          className="flex-1 rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-[#090D16] hover:bg-amber-400 transition-colors"
        >
          Reserve a Cruise
        </button>
      </div>

    </div>
  );
}