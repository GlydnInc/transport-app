// src/app/(dashboard)/bookings/[id]/confirmation/page.tsx
import { redirect }       from 'next/navigation';
import { requireUser }    from '@/lib/auth/requireUser';
import { createClient }   from '@/lib/supabase/server';
import { CalendarButton } from './CalendarButton';

// ─── Types ────────────────────────────────────────────────────────────────────

interface BookingRow {
  id:                  string;
  category:            'CHARTER' | 'SHARE';
  origin_address:      string;
  destination_address: string;
  scheduled_at:        string | null;
  gross_escrow_kobo:   number;
  base_fare:           number;
  surge_bps:           number;
  is_peak:             boolean;
  distance_km:         number;
  duration_sec:        number;
  payment_status:      string | null;
  status:              string;
  dispatch_mode:       string | null;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function koboToNaira(k: number): string {
  return (k / 100).toLocaleString('en-NG', {
    style:    'currency',
    currency: 'NGN',
    minimumFractionDigits: 2,
  });
}

function fmt(sec: number): string {
  const m = Math.round(sec / 60);
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)}h ${m % 60}m`;
}

function installmentSchedule(
  grossKobo: number,
  scheduledAt: string | null,
): { label: string; amountKobo: number; dueAt: string }[] {
  const installment25  = Math.round(grossKobo * 0.25);
  const installment75  = grossKobo - installment25;
  const baseDate       = scheduledAt ? new Date(scheduledAt) : new Date(Date.now() + 86_400_000 * 3);

  const dueNow = new Date();
  const due72h = new Date(baseDate.getTime() - 86_400_000 * 2); // 48h before departure

  return [
    {
      label:      '1st Installment — 25% due now',
      amountKobo: installment25,
      dueAt:      dueNow.toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' }),
    },
    {
      label:      '2nd Installment — 75% due 48h before departure',
      amountKobo: installment75,
      dueAt:      due72h.toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' }),
    },
  ];
}

function statusColor(s: string): string {
  const map: Record<string, string> = {
    PAID:        'bg-emerald-500/15 text-emerald-400',
    PARTIAL:     'bg-amber-500/15 text-amber-400',
    PROCESSING:  'bg-sky-500/15 text-sky-400',
    UNPAID:      'bg-rose-500/15 text-rose-400',
  };
  return map[s?.toUpperCase()] ?? 'bg-slate-700 text-slate-400';
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default async function BookingConfirmationPage({
  params,
}: {
  params: { bookingId: string };
}) {
  const user     = await requireUser();
  const supabase = await createClient();

  const { data: booking, error } = await (supabase as any)
    .from('bookings')
    .select([
      'id', 'category', 'origin_address', 'destination_address',
      'scheduled_at', 'gross_escrow_kobo', 'base_fare', 'surge_bps',
      'is_peak', 'distance_km', 'duration_sec', 'payment_status',
      'status', 'dispatch_mode',
    ].join(', '))
    .eq('id', params.bookingId)
    .eq('passenger_id', user.id)
    .single() as { data: BookingRow | null; error: unknown };

  if (error || !booking) redirect('/bookings');

  const isPriority      = booking.dispatch_mode === 'PRIORITY';
  const grossKobo       = booking.gross_escrow_kobo;
  const surgeFactor     = booking.surge_bps / 10000; // bps → multiplier
  const surgeKobo       = Math.round(booking.base_fare * surgeFactor * 100);
  const baseFareKobo    = Math.round(booking.base_fare * 100);
  const schedule        = isPriority
    ? installmentSchedule(grossKobo, booking.scheduled_at)
    : null;

  const paymentStatus   = booking.payment_status?.toUpperCase() ?? 'UNPAID';
  const scheduledLabel  = booking.scheduled_at
    ? new Date(booking.scheduled_at).toLocaleString('en-NG', {
        weekday: 'short', day: 'numeric', month: 'short',
        year: 'numeric', hour: '2-digit', minute: '2-digit',
      })
    : 'Immediate Available Departure';

  return (
    <main className="min-h-screen bg-[#090D16] text-slate-100 px-4 py-10 max-w-xl mx-auto">

      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 text-xl">✓</div>
          <div>
            <p className="text-xs text-slate-400 uppercase tracking-widest">Booking confirmed</p>
            <p className="text-lg font-semibold text-slate-100">Reference #{booking.id.slice(-8).toUpperCase()}</p>
          </div>
        </div>
        {isPriority && (
          <span className="inline-block mt-2 text-xs font-bold tracking-widest uppercase px-2 py-1 rounded bg-amber-500/20 text-amber-400 border border-amber-500/30">
            PRIORITY
          </span>
        )}
      </div>

      {/* Route card */}
      <div className="bg-slate-800/50 border border-slate-700/60 rounded-2xl p-4 mb-4 space-y-3">
        <RouteRow label="From" value={booking.origin_address} />
        <div className="border-t border-slate-700/40" />
        <RouteRow label="To"   value={booking.destination_address} />
        <div className="border-t border-slate-700/40" />
        <div className="flex justify-between text-sm">
          <span className="text-slate-400">Departure</span>
          <span className="text-slate-100">{scheduledLabel}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-slate-400">Distance</span>
          <span className="text-slate-100">{booking.distance_km.toFixed(1)} km</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-slate-400">Est. duration</span>
          <span className="text-slate-100">{fmt(booking.duration_sec)}</span>
        </div>
      </div>

      {/* Fare breakdown */}
      <div className="bg-slate-800/50 border border-slate-700/60 rounded-2xl p-4 mb-4">
        <p className="text-xs text-slate-400 uppercase tracking-widest mb-3">Fare Breakdown</p>
        <FareRow label="Base fare"  amount={baseFareKobo} />
        {surgeKobo > 0 && (
          <FareRow label={`Surge (${(surgeFactor * 100).toFixed(0)}%)`} amount={surgeKobo} accent />
        )}
        {booking.is_peak && (
          <FareRow label="Peak period premium" amount={Math.round(grossKobo * 0.05)} accent />
        )}
        <div className="border-t border-slate-700/40 my-2" />
        <div className="flex justify-between">
          <span className="text-sm font-semibold text-slate-100">Total</span>
          <span className="text-sm font-bold text-amber-400">{koboToNaira(grossKobo)}</span>
        </div>
        <div className="flex justify-between mt-2 items-center">
          <span className="text-xs text-slate-400">Payment status</span>
          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${statusColor(paymentStatus)}`}>
            {paymentStatus}
          </span>
        </div>
      </div>

      {/* PRIORITY installment schedule */}
      {schedule && (
        <div className="bg-amber-500/5 border border-amber-500/25 rounded-2xl p-4 mb-4">
          <p className="text-xs text-amber-400 uppercase tracking-widest mb-3 font-bold">Installment Schedule</p>
          <div className="space-y-3">
            {schedule.map((inst, i) => (
              <div key={i} className="flex justify-between items-start">
                <div>
                  <p className="text-sm text-slate-100">{inst.label}</p>
                  <p className="text-xs text-slate-400">Due: {inst.dueAt}</p>
                </div>
                <span className="text-sm font-semibold text-amber-400 whitespace-nowrap ml-4">
                  {koboToNaira(inst.amountKobo)}
                </span>
              </div>
            ))}
          </div>
          <p className="text-xs text-slate-500 mt-3">
            Remaining balance will be debited from your wallet automatically 48h before departure.
          </p>
        </div>
      )}

      {/* Standard (non-priority) info */}
      {!schedule && (
        <div className="bg-slate-800/40 border border-slate-700/40 rounded-2xl p-4 mb-4">
          <p className="text-xs text-slate-400 mb-1">Full payment</p>
          <p className="text-sm text-slate-200">
            {koboToNaira(grossKobo)} debited from wallet at confirmation.
          </p>
        </div>
      )}

      {/* Calendar CTA */}
      {booking.scheduled_at && (
        <CalendarButton
          title="Glydn Departure"
          startISO={booking.scheduled_at}
          description={`${booking.origin_address} → ${booking.destination_address}`}
          location={booking.origin_address}
        />
      )}

      {/* Actions */}
      <div className="flex gap-3 mt-6">
        <a
          href="/bookings"
          className="flex-1 text-center text-sm py-3 rounded-xl border border-slate-700 text-slate-300 hover:border-slate-500 transition-colors"
        >
          My Bookings
        </a>
        <a
          href="/dashboard"
          className="flex-1 text-center text-sm py-3 rounded-xl bg-amber-500 text-[#090D16] font-semibold hover:bg-amber-400 transition-colors"
        >
          Dashboard
        </a>
      </div>
    </main>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function RouteRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-slate-400 shrink-0">{label}</span>
      <span className="text-slate-100 text-right ml-4 truncate max-w-[240px]">{value}</span>
    </div>
  );
}

function FareRow({
  label, amount, accent,
}: { label: string; amount: number; accent?: boolean }) {
  return (
    <div className="flex justify-between text-sm mb-1">
      <span className="text-slate-400">{label}</span>
      <span className={accent ? 'text-amber-400' : 'text-slate-200'}>
        {(amount / 100).toLocaleString('en-NG', { style: 'currency', currency: 'NGN', minimumFractionDigits: 2 })}
      </span>
    </div>
  );
}