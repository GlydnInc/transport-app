'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { computeFare, DEFAULT_OVERRIDES } from '@/lib/pricingEngine';
import { createBooking } from '@/lib/booking-engine';
import type { BookingDraft } from './RouteSearchShell';

function formatNaira(kobo: number): string {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 2,
  }).format(kobo / 100);
}

function LabelRow({
  label,
  value,
  bold,
}: {
  label: string;
  value: string;
  bold?: boolean;
}) {
  return (
    <div className={`flex justify-between text-sm ${bold ? 'font-semibold' : 'text-muted-foreground'}`}>
      <span>{label}</span>
      <span className={bold ? 'text-foreground' : ''}>{value}</span>
    </div>
  );
}

export default function FareSummary({
  draft,
  userId,
  onBack,
}: {
  draft: BookingDraft;
  userId: string;
  onBack: () => void;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Compute fare client-side for display using default overrides
  // Server will recompute against live admin overrides on createBooking
  const { breakdown } = computeFare(
    {
      seatClass: draft.seatClass,
      tripType: draft.tripType,
      luggageTier: draft.luggageTier,
      vehicleModel: draft.route.vehicle_model,
      passengerCount: draft.passengerCount,
    },
    DEFAULT_OVERRIDES
  );

  async function handleConfirmAndPay() {
    setError(null);
    setLoading(true);

    // Step 1: Create booking record in DB
    const result = await createBooking({
      userId,
      routeId: draft.route.id,
      seatClass: draft.seatClass,
      tripType: draft.tripType,
      luggageTier: draft.luggageTier,
      passengerCount: draft.passengerCount,
    });

    if (!result.success || !result.booking) {
      setError(result.error ?? 'Failed to create booking.');
      setLoading(false);
      return;
    }

    // Step 2: Initiate Kora Pay checkout
    const payRes = await fetch('/api/payments/initiate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bookingId: result.booking.id }),
    });

    const payData = await payRes.json();

    if (!payRes.ok || !payData.checkoutUrl) {
      setError(payData.error ?? 'Payment initiation failed.');
      setLoading(false);
      return;
    }

    // Step 3: Redirect to Kora Pay hosted checkout
    router.push(payData.checkoutUrl);
  }

  return (
    <div className="space-y-5">
      {/* Route summary */}
      <div className="rounded-md border border-border bg-muted px-4 py-3 space-y-1">
        <p className="font-semibold text-sm">
          {draft.route.origin} → {draft.route.destination}
        </p>
        <p className="text-xs text-muted-foreground">
          {new Date(draft.route.departure_time).toLocaleString('en-NG', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })}
        </p>
      </div>

      {/* Booking options summary */}
      <div className="rounded-md border border-border bg-card px-4 py-3 space-y-2">
        <LabelRow label="Seat Class" value={draft.seatClass} />
        <LabelRow label="Trip Type" value={draft.tripType.replace('_', ' ')} />
        <LabelRow label="Luggage" value={draft.luggageTier} />
        <LabelRow
          label="Passengers"
          value={`${draft.passengerCount} passenger${draft.passengerCount > 1 ? 's' : ''}`}
        />
      </div>

      {/* Fare breakdown */}
      <div className="rounded-md border border-border bg-card px-4 py-4 space-y-3">
        <p className="text-sm font-semibold">Fare Breakdown</p>
        <div className="space-y-2">
          <LabelRow
            label="Base Fare"
            value={formatNaira(breakdown.baseFareKobo)}
          />
          {breakdown.luggageFeeKobo > 0 && (
            <LabelRow
              label="Luggage Fee"
              value={formatNaira(breakdown.luggageFeeKobo)}
            />
          )}
          <LabelRow
            label="Surcharge"
            value={formatNaira(breakdown.surchargeKobo)}
          />
          <div className="border-t border-border pt-2">
            <LabelRow
              label="Total"
              value={formatNaira(breakdown.totalKobo)}
              bold
            />
          </div>
        </div>
        <p className="text-xs text-muted-foreground">
          * Final fare is confirmed at checkout. Displayed amount uses standard rates.
        </p>
      </div>

      {error && (
        <p className="text-sm text-destructive rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2">
          {error}
        </p>
      )}

      <div className="flex gap-3 pt-1">
        <button
          type="button"
          onClick={onBack}
          disabled={loading}
          className="flex-1 rounded-md border border-border px-4 py-2 text-sm font-medium hover:bg-accent transition-colors disabled:opacity-50"
        >
          Back
        </button>
        <button
          type="button"
          onClick={handleConfirmAndPay}
          disabled={loading}
          className="flex-1 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50"
        >
          {loading ? 'Processing…' : 'Confirm & Pay'}
        </button>
      </div>
    </div>
  );
}
