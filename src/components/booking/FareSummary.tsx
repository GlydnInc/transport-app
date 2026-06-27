'use client';
// src/components/booking/FareSummary.tsx
// Step 21 / U2 — FareBreakdown display, v4 surge line, PD3 "Maximum fare applied" pill
// PD3: surge_capped=true → Gold-Ink #C9A84C pill, no numbers shown on cap
// No insurance line item — ever.
// FareBreakdown defined locally; canonical type lives in src/types/index.ts
// and will be importable once Blocker #6 (supabase gen types) is resolved.

interface FareBreakdown {
  base_fare_kobo: number;
  cabin_multiplier?: number;
  early_bird_discount_pct?: number;
  loyalty_fare_locked?: boolean;
  calendar_surge_multiplier?: number;
  prebooking_surge_multiplier?: number;
  combined_surge_multiplier?: number;
  surge_tier?: string;
  surge_capped?: boolean;
  cliqque_discount_pct?: number;
  rif_levy_kobo?: number;
  union_levy_kobo?: number;
  service_fee_kobo?: number;
  tax_kobo?: number;
  total_fare_kobo: number;
  wallet_buffer_kobo?: number;
  escrow_fare_kobo?: number;
  escrow_buffer_kobo?: number;
}

interface FareSummaryProps {
  fareBreakdown: FareBreakdown;
}

function formatKobo(kobo: number): string {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 2,
  }).format(kobo / 100);
}

const SURGE_TIER_LABELS: Record<string, string> = {
  NONE: 'Standard',
  A: 'Calendar Surge',
  B: 'Pre-booking Surge',
  C: 'Combined Surge',
  D: 'Peak Demand Surge',
};

export default function FareSummary({ fareBreakdown }: FareSummaryProps) {
  const {
    base_fare_kobo,
    cabin_multiplier = 1,
    early_bird_discount_pct = 0,
    loyalty_fare_locked = false,
    combined_surge_multiplier = 1,
    surge_tier = 'NONE',
    surge_capped = false,
    cliqque_discount_pct = 0,
    rif_levy_kobo = 0,
    union_levy_kobo = 0,
    service_fee_kobo = 0,
    tax_kobo = 0,
    total_fare_kobo,
    escrow_fare_kobo,
    escrow_buffer_kobo = 0,
  } = fareBreakdown;

  const showSurge = surge_tier !== 'NONE' && combined_surge_multiplier > 1;

  return (
    <div className="w-full rounded-xl border border-gray-200 bg-white p-5 space-y-3 text-sm">
      <h2 className="font-semibold text-base text-gray-900">Fare Summary</h2>

      <FareRow label="Base Fare" value={formatKobo(base_fare_kobo)} />

      {cabin_multiplier !== 1 && (
        <FareRow label="Cabin Class Adjustment" value={`×${cabin_multiplier.toFixed(2)}`} muted />
      )}

      {early_bird_discount_pct > 0 && (
        <FareRow
          label={`Early Bird Discount (${early_bird_discount_pct}%)`}
          value={`−${early_bird_discount_pct}%`}
          positive
        />
      )}

      {loyalty_fare_locked && (
        <FareRow label="Loyalty Fare Lock Applied" value="✓ Locked" positive />
      )}

      {/* PD3: surge_capped=true → Gold-Ink pill, never show numbers */}
      {showSurge && (
        <div className="flex items-center justify-between">
          <span className="text-gray-600">
            {SURGE_TIER_LABELS[surge_tier] ?? 'Surge'}
          </span>
          {surge_capped ? (
            <span
              className="rounded-full px-3 py-0.5 text-xs font-semibold"
              style={{ backgroundColor: '#C9A84C', color: '#fff' }}
            >
              Maximum fare applied
            </span>
          ) : (
            <span className="text-gray-800">×{combined_surge_multiplier.toFixed(2)}</span>
          )}
        </div>
      )}

      {cliqque_discount_pct > 0 && (
        <FareRow
          label={`Cliqque Discount (${cliqque_discount_pct}%)`}
          value={`−${cliqque_discount_pct}%`}
          positive
        />
      )}

      <hr className="border-gray-100" />

      {rif_levy_kobo > 0 && (
        <FareRow label="RIF Levy" value={formatKobo(rif_levy_kobo)} muted />
      )}
      {union_levy_kobo > 0 && (
        <FareRow label="Union Levy" value={formatKobo(union_levy_kobo)} muted />
      )}
      {service_fee_kobo > 0 && (
        <FareRow label="Service Fee" value={formatKobo(service_fee_kobo)} muted />
      )}
      {tax_kobo > 0 && (
        <FareRow label="Tax (7.5%)" value={formatKobo(tax_kobo)} muted />
      )}

      <hr className="border-gray-100" />

      <div className="flex items-center justify-between font-semibold text-gray-900">
        <span>Total</span>
        <span>{formatKobo(total_fare_kobo)}</span>
      </div>

      {escrow_fare_kobo !== undefined && (
        <div className="rounded-lg bg-gray-50 p-3 mt-2 space-y-1 text-xs text-gray-500">
          <div className="flex justify-between">
            <span>Fare (held in escrow)</span>
            <span>{formatKobo(escrow_fare_kobo)}</span>
          </div>
          {escrow_buffer_kobo > 0 && (
            <div className="flex justify-between">
              <span>Security Buffer</span>
              <span>{formatKobo(escrow_buffer_kobo)}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function FareRow({
  label,
  value,
  muted,
  positive,
}: {
  label: string;
  value: string;
  muted?: boolean;
  positive?: boolean;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className={muted ? 'text-gray-400' : 'text-gray-600'}>{label}</span>
      <span
        className={
          positive ? 'text-green-600 font-medium' : muted ? 'text-gray-400' : 'text-gray-800'
        }
      >
        {value}
      </span>
    </div>
  );
}