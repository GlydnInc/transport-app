'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { createBookingService } from '@/lib/bookingService';
import { debitWalletForBooking, getWallet } from '@/lib/transactionLogic';
import { computeFare, DEFAULT_OVERRIDES } from '@/lib/pricingEngine';
import type { RouteRecord, BookingRecord } from '@/lib/booking-engine';
import type { WalletRecord } from '@/lib/transactionLogic';

// ─── Types ────────────────────────────────────────────────────────────────────

type SeatClassLiteral   = 'ECONOMY' | 'BUSINESS' | 'FIRST';
type TripTypeLiteral    = 'ONE_WAY' | 'ROUND_TRIP';
type LuggageTierLiteral = 'NONE' | 'CABIN' | 'CHECKED' | 'EXTRA';
type Step = 'route' | 'options' | 'fare' | 'confirm' | 'success';

interface BookingDraft {
  route:          RouteRecord;
  seatClass:      SeatClassLiteral;
  tripType:       TripTypeLiteral;
  luggageTier:    LuggageTierLiteral;
  passengerCount: number;
}

interface FareBreakdown {
  baseFareKobo:    number;
  surchargeKobo:   number;
  luggageFeeKobo:  number;
  totalKobo:       number;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatNaira(kobo: number): string {
  return new Intl.NumberFormat('en-NG', {
    style:                 'currency',
    currency:              'NGN',
    minimumFractionDigits: 2,
  }).format(kobo / 100);
}

function formatDeparture(iso: string): string {
  return new Date(iso).toLocaleString('en-NG', {
    weekday: 'short',
    month:   'short',
    day:     'numeric',
    hour:    '2-digit',
    minute:  '2-digit',
  });
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function StepIndicator({ current }: { current: Step }) {
  const steps: { key: Step; label: string }[] = [
    { key: 'route',   label: 'Route'   },
    { key: 'options', label: 'Options' },
    { key: 'fare',    label: 'Fare'    },
    { key: 'confirm', label: 'Confirm' },
  ];
  const idx = steps.findIndex((s) => s.key === current);
  return (
    <div className="flex items-center gap-1 mb-6">
      {steps.map((s, i) => (
        <div key={s.key} className="flex items-center gap-1">
          <div
            className={`flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold transition-colors ${
              i < idx
                ? 'bg-primary text-primary-foreground'
                : i === idx
                ? 'bg-primary text-primary-foreground ring-2 ring-primary/30'
                : 'bg-muted text-muted-foreground'
            }`}
          >
            {i < idx ? '✓' : i + 1}
          </div>
          <span
            className={`text-xs font-medium hidden sm:inline ${
              i === idx ? 'text-foreground dark:text-slate-200' : 'text-muted-foreground'
            }`}
          >
            {s.label}
          </span>
          {i < steps.length - 1 && (
            <div
              className={`h-px w-4 sm:w-8 mx-1 ${
                i < idx ? 'bg-primary' : 'bg-border'
              }`}
            />
          )}
        </div>
      ))}
    </div>
  );
}

function SelectionPill({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-lg border px-3 py-2.5 text-left text-sm w-full transition-all ${
        selected
          ? 'border-primary bg-primary/10 text-primary'
          : 'border-border bg-card text-foreground dark:text-slate-200 hover:border-primary/40'
      }`}
    >
      {children}
    </button>
  );
}

// ─── Section Label ────────────────────────────────────────────────────────────

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-sm font-semibold text-foreground dark:text-slate-200 mb-2">
      {children}
    </p>
  );
}

function ErrorBanner({ message }: { message: string }) {
  return (
    <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
      {message}
    </div>
  );
}

function BreakdownRow({
  label,
  value,
  bold,
}: {
  label: string;
  value: string;
  bold?: boolean;
}) {
  return (
    <div
      className={`flex justify-between text-sm ${
        bold
          ? 'font-semibold text-foreground dark:text-slate-200'
          : 'text-muted-foreground'
      }`}
    >
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}

function NavButtons({
  onBack,
  onNext,
  nextLabel,
  loading,
  disabled,
}: {
  onBack?:   () => void;
  onNext:    () => void;
  nextLabel: string;
  loading?:  boolean;
  disabled?: boolean;
}) {
  return (
    <div className="flex gap-3 pt-4">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          disabled={loading}
          className="flex-1 rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-foreground dark:text-slate-200 hover:bg-accent transition-colors disabled:opacity-50"
        >
          Back
        </button>
      )}
      <button
        type="button"
        onClick={onNext}
        disabled={disabled || loading}
        className="flex-1 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50"
      >
        {loading ? 'Processing…' : nextLabel}
      </button>
    </div>
  );
}

// ─── Step: Route Selection ────────────────────────────────────────────────────

function RouteStep({
  routes,
  onSelect,
}: {
  routes:   RouteRecord[];
  onSelect: (r: RouteRecord) => void;
}) {
  const [query, setQuery] = useState('');

  const filtered = routes.filter(
    (r) =>
      r.origin.toLowerCase().includes(query.toLowerCase()) ||
      r.destination.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="space-y-3">
      <input
        type="text"
        placeholder="Search origin or destination…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm text-foreground dark:text-slate-200 placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
      />
      {filtered.length === 0 ? (
        <p className="text-center text-sm text-muted-foreground py-8">
          No routes match your search.
        </p>
      ) : (
        <ul className="space-y-2">
          {filtered.map((route) => (
            <li key={route.id}>
              <button
                type="button"
                onClick={() => onSelect(route)}
                className="w-full text-left rounded-lg border border-border bg-card px-4 py-3 hover:border-primary hover:bg-accent transition-colors"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-semibold text-foreground dark:text-slate-200">
                    {route.origin} → {route.destination}
                  </span>
                  <span className="text-xs text-muted-foreground capitalize">
                    {route.vehicle_model.replace(/_/g, ' ')}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{formatDeparture(route.departure_time)}</span>
                  <span>{route.available_seats} seats left</span>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {route.distance_km} km &middot; ~{route.estimated_duration_min} min
                </p>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// ─── Step: Options ────────────────────────────────────────────────────────────

function OptionsStep({
  draft,
  onChange,
  onBack,
  onNext,
}: {
  draft:    Partial<BookingDraft>;
  onChange: (patch: Partial<BookingDraft>) => void;
  onBack:   () => void;
  onNext:   () => void;
}) {
  const route          = draft.route!;
  const seatClass      = draft.seatClass      ?? 'ECONOMY';
  const tripType       = draft.tripType       ?? 'ONE_WAY';
  const luggageTier    = draft.luggageTier    ?? 'NONE';
  const passengerCount = draft.passengerCount ?? 1;

  const SEAT_CLASSES: { value: SeatClassLiteral; label: string; note: string }[] = [
    { value: 'ECONOMY',  label: 'Economy',     note: 'Standard comfort'  },
    { value: 'BUSINESS', label: 'Business',    note: 'Extra legroom'     },
    { value: 'FIRST',    label: 'First Class', note: 'Premium seating'   },
  ];

  const TRIP_TYPES: { value: TripTypeLiteral; label: string }[] = [
    { value: 'ONE_WAY',    label: 'One Way'    },
    { value: 'ROUND_TRIP', label: 'Round Trip' },
  ];

  const LUGGAGE_TIERS: { value: LuggageTierLiteral; label: string; note: string }[] = [
    { value: 'NONE',    label: 'No Luggage',  note: 'Free'  },
    { value: 'CABIN',   label: 'Cabin Bag',   note: '+₦150' },
    { value: 'CHECKED', label: 'Checked Bag', note: '+₦350' },
    { value: 'EXTRA',   label: 'Extra Bag',   note: '+₦550' },
  ];

  return (
    <div className="space-y-5">
      {/* Route banner */}
      <div className="rounded-lg border border-border bg-muted px-4 py-3">
        <p className="text-sm font-semibold text-foreground dark:text-slate-200">
          {route.origin} → {route.destination}
        </p>
        <p className="text-xs text-muted-foreground mt-0.5">
          {formatDeparture(route.departure_time)} &middot; {route.available_seats} seats
        </p>
      </div>

      {/* Seat class */}
      <div>
        <SectionLabel>Seat Class</SectionLabel>
        <div className="grid grid-cols-3 gap-2">
          {SEAT_CLASSES.map(({ value, label, note }) => (
            <SelectionPill
              key={value}
              selected={seatClass === value}
              onClick={() => onChange({ seatClass: value })}
            >
              <span className="block font-medium">{label}</span>
              <span className="block text-xs opacity-60 mt-0.5">{note}</span>
            </SelectionPill>
          ))}
        </div>
      </div>

      {/* Trip type */}
      <div>
        <SectionLabel>Trip Type</SectionLabel>
        <div className="grid grid-cols-2 gap-2">
          {TRIP_TYPES.map(({ value, label }) => (
            <SelectionPill
              key={value}
              selected={tripType === value}
              onClick={() => onChange({ tripType: value })}
            >
              <span className="block font-medium">{label}</span>
            </SelectionPill>
          ))}
        </div>
      </div>

      {/* Luggage */}
      <div>
        <SectionLabel>Luggage</SectionLabel>
        <div className="grid grid-cols-2 gap-2">
          {LUGGAGE_TIERS.map(({ value, label, note }) => (
            <SelectionPill
              key={value}
              selected={luggageTier === value}
              onClick={() => onChange({ luggageTier: value })}
            >
              <span className="block font-medium">{label}</span>
              <span className="block text-xs opacity-60 mt-0.5">{note}</span>
            </SelectionPill>
          ))}
        </div>
      </div>

      {/* Passenger count */}
      <div>
        <SectionLabel>Passengers</SectionLabel>
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => onChange({ passengerCount: Math.max(1, passengerCount - 1) })}
            className="w-10 h-10 rounded-lg border border-border bg-card text-foreground dark:text-slate-200 text-xl font-bold hover:border-primary transition-colors"
          >
            −
          </button>
          <span className="text-base font-bold text-foreground dark:text-slate-200 w-4 text-center">
            {passengerCount}
          </span>
          <button
            type="button"
            onClick={() =>
              onChange({
                passengerCount: Math.min(route.available_seats, 10, passengerCount + 1),
              })
            }
            className="w-10 h-10 rounded-lg border border-border bg-card text-foreground dark:text-slate-200 text-xl font-bold hover:border-primary transition-colors"
          >
            +
          </button>
        </div>
      </div>

      <NavButtons onBack={onBack} onNext={onNext} nextLabel="Review Fare" />
    </div>
  );
}

// ─── Step: Fare Review ────────────────────────────────────────────────────────

function FareStep({
  draft,
  breakdown,
  wallet,
  onBack,
  onNext,
}: {
  draft:     BookingDraft;
  breakdown: FareBreakdown;
  wallet:    WalletRecord | null;
  onBack:    () => void;
  onNext:    () => void;
}) {
  const hasEnoughBalance = wallet
    ? wallet.balanceKobo >= breakdown.totalKobo
    : false;

  return (
    <div className="space-y-4">
      {/* Route summary */}
      <div className="rounded-lg border border-border bg-muted px-4 py-3">
        <p className="text-sm font-semibold text-foreground dark:text-slate-200">
          {draft.route.origin} → {draft.route.destination}
        </p>
        <p className="text-xs text-muted-foreground mt-0.5">
          {formatDeparture(draft.route.departure_time)}
        </p>
      </div>

      {/* Booking options summary */}
      <div className="rounded-lg border border-border bg-card px-4 py-3 space-y-2">
        <BreakdownRow label="Seat Class"   value={draft.seatClass} />
        <BreakdownRow label="Trip Type"    value={draft.tripType.replace('_', ' ')} />
        <BreakdownRow label="Luggage"      value={draft.luggageTier} />
        <BreakdownRow
          label="Passengers"
          value={`${draft.passengerCount} passenger${draft.passengerCount > 1 ? 's' : ''}`}
        />
      </div>

      {/* Fare breakdown */}
      <div className="rounded-lg border border-border bg-card px-4 py-4 space-y-3">
        <p className="text-sm font-semibold text-foreground dark:text-slate-200">
          Fare Breakdown
        </p>
        <div className="space-y-2">
          <BreakdownRow label="Base Fare"  value={formatNaira(breakdown.baseFareKobo)}   />
          {breakdown.luggageFeeKobo > 0 && (
            <BreakdownRow label="Luggage Fee" value={formatNaira(breakdown.luggageFeeKobo)} />
          )}
          <BreakdownRow label="Surcharge"  value={formatNaira(breakdown.surchargeKobo)}  />
          <div className="border-t border-border pt-2">
            <BreakdownRow label="Total"    value={formatNaira(breakdown.totalKobo)} bold />
          </div>
        </div>
      </div>

      {/* Wallet balance */}
      {wallet && (
        <div
          className={`rounded-lg border px-4 py-3 flex items-center justify-between ${
            hasEnoughBalance
              ? 'border-border bg-card'
              : 'border-destructive/40 bg-destructive/5'
          }`}
        >
          <div>
            <p className="text-xs text-muted-foreground">Wallet Balance</p>
            <p className="text-sm font-semibold text-foreground dark:text-slate-200">
              {formatNaira(wallet.balanceKobo)}
            </p>
          </div>
          {!hasEnoughBalance && (
            <span className="text-xs text-destructive font-medium">
              Insufficient balance
            </span>
          )}
        </div>
      )}

      {!wallet && (
        <div className="rounded-lg border border-border bg-muted px-4 py-3 text-xs text-muted-foreground">
          Payment via Kora Pay at checkout.
        </div>
      )}

      <p className="text-xs text-muted-foreground px-1">
        * Final fare confirmed at booking. Displayed amount uses standard rates.
      </p>

      <NavButtons
        onBack={onBack}
        onNext={onNext}
        nextLabel="Confirm & Pay"
        disabled={wallet ? !hasEnoughBalance : false}
      />
    </div>
  );
}

// ─── Step: Confirm ────────────────────────────────────────────────────────────

function ConfirmStep({
  draft,
  breakdown,
  onBack,
  onConfirm,
  loading,
  error,
}: {
  draft:     BookingDraft;
  breakdown: FareBreakdown;
  onBack:    () => void;
  onConfirm: () => void;
  loading:   boolean;
  error:     string | null;
}) {
  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-border bg-muted px-4 py-4 space-y-3">
        <p className="text-sm font-semibold text-foreground dark:text-slate-200">
          Confirm Your Booking
        </p>
        <div className="space-y-2">
          <BreakdownRow
            label="Route"
            value={`${draft.route.origin} → ${draft.route.destination}`}
          />
          <BreakdownRow label="Departure"  value={formatDeparture(draft.route.departure_time)} />
          <BreakdownRow label="Class"      value={draft.seatClass}                                             />
          <BreakdownRow label="Trip"       value={draft.tripType.replace('_', ' ')}            />
          <BreakdownRow label="Luggage"    value={draft.luggageTier}                                           />
          <BreakdownRow
            label="Passengers"
            value={`${draft.passengerCount} passenger${draft.passengerCount > 1 ? 's' : ''}`}
          />
          <div className="border-t border-border pt-2">
            <BreakdownRow
              label="Total Charge"
              value={formatNaira(breakdown.totalKobo)}
              bold
            />
          </div>
        </div>
      </div>

      <div className="rounded-lg border border-primary/20 bg-primary/5 px-4 py-3 text-xs text-primary">
        By confirming, your wallet will be debited {formatNaira(breakdown.totalKobo)}{' '}
        and seats will be reserved immediately.
      </div>

      {error && <ErrorBanner message={error} />}

      <NavButtons
        onBack={onBack}
        onNext={onConfirm}
        nextLabel="Confirm & Pay"
        loading={loading}
      />
    </div>
  );
}

// ─── Step: Success ────────────────────────────────────────────────────────────

function SuccessStep({
  booking,
  onViewBookings,
  onBookAgain,
}: {
  booking:       BookingRecord;
  onViewBookings: () => void;
  onBookAgain:   () => void;
}) {
  return (
    <div className="space-y-6 text-center">
      <div className="space-y-2">
        <div className="text-5xl">✅</div>
        <h2 className="text-xl font-bold text-foreground dark:text-slate-200">
          Booking Confirmed!
        </h2>
        <p className="text-sm text-muted-foreground">
          Your seat has been reserved and payment processed.
        </p>
      </div>

      <div className="rounded-lg border border-border bg-card px-4 py-4 text-left space-y-2">
        <BreakdownRow
          label="Booking ID"
          value={`#${booking.id.slice(0, 8).toUpperCase()}`}
        />
        <BreakdownRow label="Class"    value={booking.seat_class}                          />
        <BreakdownRow label="Status"   value={booking.booking_status}                      />
        <BreakdownRow label="Payment"  value={booking.payment_status}                      />
        <div className="border-t border-border pt-2">
          <BreakdownRow
            label="Total Paid"
            value={formatNaira(booking.fare_kobo)}
            bold
          />
        </div>
      </div>

      <div className="flex gap-3">
        <button
          type="button"
          onClick={onViewBookings}
          className="flex-1 rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-foreground dark:text-slate-200 hover:bg-accent transition-colors"
        >
          My Bookings
        </button>
        <button
          type="button"
          onClick={onBookAgain}
          className="flex-1 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          Book Again
        </button>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function RiderBookingPage() {
  const router = useRouter();

  const [userId,     setUserId]     = useState<string | null>(null);
  const [routes,     setRoutes]     = useState<RouteRecord[]>([]);
  const [wallet,     setWallet]     = useState<WalletRecord | null>(null);
  const [step,       setStep]       = useState<Step>('route');
  const [draft,      setDraft]      = useState<Partial<BookingDraft>>({});
  const [breakdown, setBreakdown] = useState<FareBreakdown | null>(null);
  const [booking,   setBooking]   = useState<BookingRecord | null>(null);
  const [loading,   setLoading]   = useState(true);
  const [submitting,setSubmitting]= useState(false);
  const [error,     setError]     = useState<string | null>(null);

  // ── Bootstrap: session + routes + wallet ──────────────────────────────────

  const bootstrap = useCallback(async () => {
    setLoading(true);
    setError(null);

    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      router.replace('/login?redirectTo=/rider/booking');
      return;
    }

    setUserId(user.id);

    const [routeRes, walletRes] = await Promise.all([
      supabase
        .from('routes')
        .select('*')
        .eq('active', true)
        .order('departure_time', { ascending: true }),
      getWallet(user.id),
    ]);

    if (routeRes.error) {
      setError('Failed to load routes. Please refresh.');
    } else {
      setRoutes((routeRes.data ?? []) as RouteRecord[]);
    }

    if (walletRes.success && walletRes.wallet) {
      setWallet(walletRes.wallet);
    }

    setLoading(false);
  }, [router]);

  useEffect(() => { bootstrap(); }, [bootstrap]);

  // ── Fare computation whenever draft changes ────────────────────────────────

  useEffect(() => {
    if (
      !draft.route ||
      !draft.seatClass ||
      !draft.tripType ||
      !draft.luggageTier ||
      !draft.passengerCount
    ) return;

    const { breakdown: bd } = computeFare(
      {
        seatClass:      draft.seatClass      as Parameters<typeof computeFare>[0]['seatClass'],
        tripType:       draft.tripType       as Parameters<typeof computeFare>[0]['tripType'],
        luggageTier:    draft.luggageTier    as Parameters<typeof computeFare>[0]['luggageTier'],
        vehicleModel:   draft.route.vehicle_model,
        passengerCount: draft.passengerCount,
      },
      DEFAULT_OVERRIDES
    );
    setBreakdown(bd);
  }, [draft]);

  // ── Handlers ───────────────────────────────────────────────────────────────

  function patchDraft(patch: Partial<BookingDraft>) {
    setDraft((prev) => ({ ...prev, ...patch }));
  }

  function handleRouteSelect(route: RouteRecord) {
    setDraft({
      route,
      seatClass:      'ECONOMY',
      tripType:       'ONE_WAY',
      luggageTier:    'NONE',
      passengerCount: 1,
    });
    setStep('options');
  }

  function handleOptionsNext() {
    setStep('fare');
  }

  function handleFareNext() {
    setStep('confirm');
  }

  async function handleConfirm() {
    if (!userId || !draft.route || !breakdown) return;

    setSubmitting(true);
    setError(null);

    const fullDraft = draft as BookingDraft;

    // Step 1: Create booking record
    const bookingResult = await createBookingService({
      userId,
      routeId:        fullDraft.route.id,
      seatClass:      fullDraft.seatClass,
      tripType:       fullDraft.tripType,
      luggageTier:    fullDraft.luggageTier,
      passengerCount: fullDraft.passengerCount,
    });

    if (!bookingResult.success || !bookingResult.booking) {
      setError(bookingResult.error ?? 'Booking failed. Please try again.');
      setSubmitting(false);
      return;
    }

    const createdBooking = bookingResult.booking;

    // Step 2: Debit wallet if balance is sufficient
    if (wallet && wallet.balanceKobo >= breakdown.totalKobo) {
      const debitResult = await debitWalletForBooking(
        userId,
        createdBooking.id,
        breakdown.totalKobo
      );

      if (!debitResult.success) {
        setError(debitResult.error ?? 'Payment failed. Please try again.');
        setSubmitting(false);
        return;
      }

      if (debitResult.wallet) setWallet(debitResult.wallet);

      setBooking({
        ...createdBooking,
        booking_status: 'CONFIRMED',
        payment_status: 'PAID',
      } as BookingRecord);
    } else {
      // Fall through to Kora Pay hosted checkout
      const payRes = await fetch('/api/payments/initiate', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ bookingId: createdBooking.id }),
      });

      const payData = await payRes.json();

      if (!payRes.ok || !payData.checkoutUrl) {
        setError(payData.error ?? 'Payment initiation failed.');
        setSubmitting(false);
        return;
      }

      router.push(payData.checkoutUrl);
      return;
    }

    setStep('success');
    setSubmitting(false);
  }

  function handleReset() {
    setDraft({});
    setBreakdown(null);
    setBooking(null);
    setError(null);
    setStep('route');
  }

  // ── Render ─────────────────────────────────────────────────────────────────

  if (loading) {
    return (
      <main className="min-h-screen bg-background flex items-center justify-center">
        <div className="space-y-3 text-center">
          <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin mx-auto" />
          <p className="text-sm text-muted-foreground">Loading routes…</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background px-4 py-8">
      <div className="max-w-lg mx-auto space-y-2">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight text-foreground dark:text-slate-200">
            Book a Trip
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {step === 'route'
              ? 'Select your route to get started.'
              : step === 'options'
              ? 'Choose your travel preferences.'
              : step === 'fare'
              ? 'Review your fare breakdown.'
              : step === 'confirm'
              ? 'Confirm your booking details.'
              : 'Booking complete.'}
          </p>
        </div>

        {step !== 'success' && <StepIndicator current={step} />}

        {error && step !== 'confirm' && <ErrorBanner message={error} />}

        {step === 'route' && (
          <RouteStep routes={routes} onSelect={handleRouteSelect} />
        )}

        {step === 'options' && draft.route && (
          <OptionsStep
            draft={draft}
            onChange={patchDraft}
            onBack={() => setStep('route')}
            onNext={handleOptionsNext}
          />
        )}

        {step === 'fare' && draft.route && breakdown && (
          <FareStep
            draft={draft as BookingDraft}
            breakdown={breakdown}
            wallet={wallet}
            onBack={() => setStep('options')}
            onNext={handleFareNext}
          />
        )}

        {step === 'confirm' && draft.route && breakdown && (
          <ConfirmStep
            draft={draft as BookingDraft}
            breakdown={breakdown}
            onBack={() => setStep('fare')}
            onConfirm={handleConfirm}
            loading={submitting}
            error={error}
          />
        )}

        {step === 'success' && booking && (
          <SuccessStep
            booking={booking}
            onViewBookings={() => router.push('/bookings')}
            onBookAgain={handleReset}
          />
        )}
      </div>
    </main>
  );
}
