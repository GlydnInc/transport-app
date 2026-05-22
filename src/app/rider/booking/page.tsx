'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { createBookingService } from '@/lib/bookingService';
import { debitWalletForBooking, getWallet } from '@/lib/transactionLogic';
import { computeFare, DEFAULT_OVERRIDES } from '@/lib/pricingEngine';
import type { RouteRecord, BookingRecord } from '@/lib/booking-engine';
import type { WalletRecord } from '@/lib/transactionLogic';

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
            <div className={`h-px w-4 sm:w-8 mx-1 ${i < idx ? 'bg-primary' : 'bg-border'}`} />
          )}
        </div>
      ))}
    </div>
  );
}

function SelectionPill({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: React.ReactNode }) {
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

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <p className="text-sm font-semibold text-foreground dark:text-slate-200 mb-2">{children}</p>;
}

function ErrorBanner({ message }: { message: string }) {
  return <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">{message}</div>;
}

function BreakdownRow({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div className={`flex justify-between text-sm ${bold ? 'font-semibold text-foreground dark:text-slate-200' : 'text-muted-foreground'}`}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}

function NavButtons({ onBack, onNext, nextLabel, loading, disabled }: { onBack?: () => void; onNext: () => void; nextLabel: string; loading?: boolean; disabled?: boolean }) {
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

function RouteStep({ routes, onSelect }: { routes: RouteRecord[]; onSelect: (r: RouteRecord) => void }) {
  const [query, setQuery] = useState('');
  const filtered = routes.filter(
    (r) => r.origin.toLowerCase().includes(query.toLowerCase()) || r.destination.toLowerCase().includes(query.toLowerCase())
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
        <p className="text-center text-sm text-muted-foreground py-8">No routes match your search.</p>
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
                  <span className="text-sm font-semibold text-foreground dark:text-slate-200">{route.origin} → {route.destination}</span>
                  <span className="text-xs text-muted-foreground capitalize">{route.vehicle_model.replace(/_/g, ' ')}</span>
                </div>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{formatDeparture(route.departure_time)}</span>
                  <span>{route.available_seats} seats left</span>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function OptionsStep({ draft, onChange, onBack, onNext }: { draft: Partial<BookingDraft>; onChange: (patch: Partial<BookingDraft>) => void; onBack: () => void; onNext: () => void }) {
  const route = draft.route!;
  const seatClass = draft.seatClass ?? 'ECONOMY';
  const tripType = draft.tripType ?? 'ONE_WAY';
  const luggageTier = draft.luggageTier ?? 'NONE';
  const passengerCount = draft.passengerCount ?? 1;

  return (
    <div className="space-y-5">
      <div className="rounded-lg border border-border bg-muted px-4 py-3">
        <p className="text-sm font-semibold text-foreground dark:text-slate-200">{route.origin} → {route.destination}</p>
      </div>
      <div>
        <SectionLabel>Seat Class</SectionLabel>
        <div className="grid grid-cols-3 gap-2">
          {['ECONOMY', 'BUSINESS', 'FIRST'].map((c) => (
            <SelectionPill key={c} selected={seatClass === c} onClick={() => onChange({ seatClass: c as SeatClassLiteral })}>
              <span className="block font-medium capitalize">{c.toLowerCase()}</span>
            </SelectionPill>
          ))}
        </div>
      </div>
      <div>
        <SectionLabel>Passengers</SectionLabel>
        <div className="flex items-center gap-4">
          <button type="button" onClick={() => onChange({ passengerCount: Math.max(1, passengerCount - 1) })} className="w-10 h-10 rounded-lg border border-border bg-card text-foreground dark:text-slate-200 text-xl font-bold">−</button>
          <span className="text-base font-bold text-foreground dark:text-slate-200 w-4 text-center">{passengerCount}</span>
          <button type="button" onClick={() => onChange({ passengerCount: Math.min(route.available_seats, 10, passengerCount + 1) })} className="w-10 h-10 rounded-lg border border-border bg-card text-foreground dark:text-slate-200 text-xl font-bold">+</button>
        </div>
      </div>
      <NavButtons onBack={onBack} onNext={onNext} nextLabel="Review Fare" />
    </div>
  );
}

function FareStep({ draft, breakdown, wallet, onBack, onNext }: { draft: BookingDraft; breakdown: FareBreakdown; wallet: WalletRecord | null; onBack: () => void; onNext: () => void }) {
  const hasEnoughBalance = wallet ? wallet.balanceKobo >= breakdown.totalKobo : false;
  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-border bg-card px-4 py-4 space-y-3">
        <p className="text-sm font-semibold text-foreground dark:text-slate-200">Fare Breakdown</p>
        <div className="space-y-2">
          <BreakdownRow label="Base Fare" value={formatNaira(breakdown.baseFareKobo)} />
          <div className="border-t border-border pt-2">
            <BreakdownRow label="Total" value={formatNaira(breakdown.totalKobo)} bold />
          </div>
        </div>
      </div>
      {wallet && (
        <div className={`rounded-lg border px-4 py-3 flex items-center justify-between ${hasEnoughBalance ? 'border-border bg-card' : 'border-destructive/40 bg-destructive/5'}`}>
          <div>
            <p className="text-xs text-muted-foreground">Wallet Balance</p>
            <p className="text-sm font-semibold text-foreground dark:text-slate-200">{formatNaira(wallet.balanceKobo)}</p>
          </div>
        </div>
      )}
      <NavButtons onBack={onBack} onNext={onNext} nextLabel="Confirm & Pay" disabled={wallet ? !hasEnoughBalance : false} />
    </div>
  );
}

function ConfirmStep({ draft, breakdown, onBack, onConfirm, loading, error }: { draft: BookingDraft; breakdown: FareBreakdown; onBack: () => void; onConfirm: () => void; loading: boolean; error: string | null }) {
  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-border bg-muted px-4 py-4 space-y-3">
        <p className="text-sm font-semibold text-foreground dark:text-slate-200">Confirm Your Booking</p>
        <BreakdownRow label="Total Charge" value={formatNaira(breakdown.totalKobo)} bold />
      </div>
      {error && <ErrorBanner message={error} />}
      <NavButtons onBack={onBack} onNext={onConfirm} nextLabel="Confirm & Pay" loading={loading} />
    </div>
  );
}

export default function RiderBookingPage() {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
  const [routes, setRoutes] = useState<RouteRecord[]>([]);
  const [wallet, setWallet] = useState<WalletRecord | null>(null);
  const [step, setStep] = useState<Step>('route');
  const [draft, setDraft] = useState<Partial<BookingDraft>>({});
  const [breakdown, setBreakdown] = useState<FareBreakdown | null>(null);
  const [booking, setBooking] = useState<BookingRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const bootstrap = useCallback(async () => {
    setLoading(true);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      router.replace('/login');
      return;
    }
    setUserId(user.id);
    const [routeRes, walletRes] = await Promise.all([
      (supabase.from('routes' as any) as any).select('*').eq('active', true),
      getWallet(user.id),
    ]);
    if (!routeRes.error) setRoutes((routeRes.data ?? []) as RouteRecord[]);
    if (walletRes.success && walletRes.wallet) setWallet(walletRes.wallet);
    setLoading(false);
  }, [router]);

  useEffect(() => { bootstrap(); }, [bootstrap]);

  useEffect(() => {
    if (!draft.route || !draft.seatClass || !draft.tripType || !draft.luggageTier || !draft.passengerCount) return;
    const { breakdown: bd } = computeFare({
      seatClass: draft.seatClass as any,
      tripType: draft.tripType as any,
      luggageTier: draft.luggageTier as any,
      vehicleModel: draft.route.vehicle_model,
      passengerCount: draft.passengerCount,
    }, DEFAULT_OVERRIDES);
    setBreakdown(bd);
  }, [draft]);

  async function handleConfirm() {
    if (!userId || !draft.route || !breakdown) return;
    setSubmitting(true);
    const bookingResult = await createBookingService({
      userId,
      routeId: draft.route.id,
      seatClass: draft.seatClass!,
      tripType: draft.tripType!,
      luggageTier: draft.luggageTier!,
      passengerCount: draft.passengerCount!,
    });
    if (!bookingResult.success || !bookingResult.booking) {
      setError(bookingResult.error ?? 'Booking failed.');
      setSubmitting(false);
      return;
    }
    if (wallet && wallet.balanceKobo >= breakdown.totalKobo) {
      const debitResult = await debitWalletForBooking(userId, bookingResult.booking.id, breakdown.totalKobo);
      if (!debitResult.success) {
        setError(debitResult.error ?? 'Payment failed.');
        setSubmitting(false);
        return;
      }
      setBooking({ ...bookingResult.booking, booking_status: 'CONFIRMED', payment_status: 'PAID' } as BookingRecord);
      setStep('success');
    } else {
      const payRes = await fetch('/api/payments/initiate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookingId: bookingResult.booking.id }),
      });
      const payData = await payRes.json();
      if (!payRes.ok || !payData.checkoutUrl) {
        setError(payData.error ?? 'Payment failed.');
        setSubmitting(false);
        return;
      }
      router.push(payData.checkoutUrl);
    }
    setSubmitting(false);
  }

  if (loading) return <div className="p-8 text-center">Loading...</div>;

  return (
    <main className="max-w-lg mx-auto p-4">
      <h1 className="text-xl font-bold mb-4">Book Your Ride</h1>
      {step !== 'success' && <StepIndicator current={step} />}
      {step === 'route' && <RouteStep routes={routes} onSelect={(r: any) => { setDraft({ route: r, seatClass: 'ECONOMY', tripType: 'ONE_WAY', luggageTier: 'NONE', passengerCount: 1 }); setStep('options'); }} />}
      {step === 'options' && <OptionsStep draft={draft} onChange={(p) => setDraft((v) => ({ ...v, ...p }))} onBack={() => setStep('route')} onNext={() => setStep('fare')} />}
      {step === 'fare' && breakdown && <FareStep draft={draft as BookingDraft} breakdown={breakdown} wallet={wallet} onBack={() => setStep('options')} onNext={() => setStep('confirm')} />}
      {step === 'confirm' && breakdown && <ConfirmStep draft={draft as BookingDraft} breakdown={breakdown} onBack={() => setStep('fare')} onConfirm={handleConfirm} loading={submitting} error={error} />}
      {step === 'success' && <div className="text-center p-4">🎉 Booking Confirmed!</div>}
    </main>
  );
}
