'use client';

import type { BookingRecord } from '@/lib/booking-engine';
import { useRouter } from 'next/navigation';

function formatNaira(kobo: number): string {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 2,
  }).format(kobo / 100);
}

const STATUS_STYLES: Record<string, string> = {
  CONFIRMED: 'bg-green-100 text-green-800 border-green-200',
  PENDING: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  CANCELLED: 'bg-red-100 text-red-800 border-red-200',
  COMPLETED: 'bg-blue-100 text-blue-800 border-blue-200',
  REFUNDED: 'bg-gray-100 text-gray-800 border-gray-200',
};

const PAYMENT_STYLES: Record<string, string> = {
  PAID: 'bg-green-100 text-green-800 border-green-200',
  UNPAID: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  PROCESSING: 'bg-blue-100 text-blue-800 border-blue-200',
  FAILED: 'bg-red-100 text-red-800 border-red-200',
  REFUNDED: 'bg-gray-100 text-gray-800 border-gray-200',
};

function Badge({
  label,
  styleClass,
}: {
  label: string;
  styleClass: string;
}) {
  return (
    <span
      className={`inline-block rounded-full border px-3 py-0.5 text-xs font-semibold ${styleClass}`}
    >
      {label}
    </span>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}

export default function ConfirmationCard({
  booking,
}: {
  booking: BookingRecord;
}) {
  const router = useRouter();
  const isSuccess =
    booking.booking_status === 'CONFIRMED' &&
    booking.payment_status === 'PAID';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="text-4xl">{isSuccess ? '✅' : '🕐'}</div>
        <h1 className="text-xl font-bold tracking-tight">
          {isSuccess ? 'Booking Confirmed' : 'Booking Received'}
        </h1>
        <p className="text-sm text-muted-foreground">
          {isSuccess
            ? 'Your seat is reserved. Safe travels!'
            : 'Your payment is being processed. Check back shortly.'}
        </p>
      </div>

      {/* Status badges */}
      <div className="flex justify-center gap-3 flex-wrap">
        <Badge
          label={`Booking: ${booking.booking_status}`}
          styleClass={STATUS_STYLES[booking.booking_status] ?? ''}
        />
        <Badge
          label={`Payment: ${booking.payment_status}`}
          styleClass={PAYMENT_STYLES[booking.payment_status] ?? ''}
        />
      </div>

      {/* Booking details */}
      <div className="rounded-md border border-border bg-card px-4 py-4 space-y-3">
        <p className="text-sm font-semibold">Booking Details</p>
        <div className="space-y-2">
          <Row
            label="Booking ID"
            value={booking.id.slice(0, 8).toUpperCase()}
          />
          <Row label="Seat Class" value={booking.seat_class} />
          <Row label="Trip Type" value={booking.trip_type.replace('_', ' ')} />
          <Row label="Luggage" value={booking.luggage_tier} />
          <Row
            label="Passengers"
            value={`${booking.passenger_count} passenger${booking.passenger_count > 1 ? 's' : ''}`}
          />
          {booking.payment_reference && (
            <Row label="Payment Ref" value={booking.payment_reference} />
          )}
        </div>
      </div>

      {/* Fare breakdown */}
      <div className="rounded-md border border-border bg-card px-4 py-4 space-y-3">
        <p className="text-sm font-semibold">Fare Breakdown</p>
        <div className="space-y-2">
          <Row
            label="Base Fare"
            value={formatNaira(booking.breakdown.baseFareKobo)}
          />
          {booking.breakdown.luggageFeeKobo > 0 && (
            <Row
              label="Luggage Fee"
              value={formatNaira(booking.breakdown.luggageFeeKobo)}
            />
          )}
          <Row
            label="Surcharge"
            value={formatNaira(booking.breakdown.surchargeKobo)}
          />
          <div className="border-t border-border pt-2">
            <Row
              label="Total Paid"
              value={formatNaira(booking.breakdown.totalKobo)}
            />
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <button
          type="button"
          onClick={() => router.push('/bookings')}
          className="flex-1 rounded-md border border-border px-4 py-2 text-sm font-medium hover:bg-accent transition-colors"
        >
          My Bookings
        </button>
        <button
          type="button"
          onClick={() => router.push('/bookings/new')}
          className="flex-1 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          Book Again
        </button>
      </div>
    </div>
  );
}
