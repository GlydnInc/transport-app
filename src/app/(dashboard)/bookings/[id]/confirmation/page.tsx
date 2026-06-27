// src/app/(dashboard)/bookings/[id]/confirmation/page.tsx
import { redirect }       from 'next/navigation';
import { requireUser }    from '@/lib/auth/requireUser';
import { createClient }   from '@/lib/supabase/server';
import { CalendarButton } from './CalendarButton';

interface BookingRow {
  id:                    string;
  category:              'CHARTER' | 'SHARE';
  origin_label:          string;
  destination_label:     string;
  scheduled_pickup_at:   string | null;
  total_fare_pence:      number;
  base_fare_pence:       number;
  surge_multiplier:      number;
  estimated_distance_m:  number;
  estimated_duration_s:  number;
  deficit_kobo:          number | null;
  status:                string;
  service_tier:          string | null;
}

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
  const installment25 = Math.round(grossKobo * 0.25);
  const installment75 = grossKobo - installment25;
  const baseDate       = scheduledAt ? new Date(scheduledAt) : new Date(Date.now() + 86_400_000 * 3);
  const dueNow = new Date();
  const due48h = new Date(baseDate.getTime() - 86_400_000 * 2);

  return [
    { label: '1st Installment — 25% due now', amountKobo: installment25, dueAt: dueNow.toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' }) },
    { label: '2nd Installment — 75% due 48h before departure', amountKobo: installment75, dueAt: due48h.toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' }) },
  ];
}

function statusColor(s: string): string {
  const map: Record<string, string> = {
    PAID:       'bg-emerald-500/15 text-emerald-400',
    PARTIAL:    'bg-sky-500/15 text-sky-400',
    PROCESSING: 'bg-sky-500/15 text-sky-400',
    UNPAID:     'bg-rose-500/15 text-rose-400',
  };
  return map[s?.toUpperCase()] ?? 'bg-slate-700 text-slate-400';
}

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
      'id', 'category', 'origin_label', 'destination_label',
      'scheduled_pickup_at', 'total_fare_pence', 'base_fare_pence', 'surge_multiplier',
      'estimated_distance_m', 'estimated_duration_s', 'deficit_kobo',
      'status', 'service_tier',
    ].join(', '))
    .eq('id', params.bookingId)
    .eq('cruiser_id', user.id) // FIX: was passenger_id (does not exist on bookings)
    .single() as { data: BookingRow | null; error: unknown };

  if (error || !booking) redirect('/bookings');

  const isPriority   = booking.service_tier === 'PRIORITY';
  const grossKobo     = booking.total_fare_pence;
  const surgePct      = (booking.surge_multiplier - 1) * 100; // multiplier (e.g. 1.25) -> %
  const surgeKobo      = surgePct > 0 ? Math.round(booking.base_fare_pence * (surgePct / 100)) : 0;
  const distanceKm     = booking.estimated_distance_m / 1000;
  const schedule        = isPriority
    ? installmentSchedule(grossKobo, booking.scheduled_pickup_at)
    : null;

  const paymentStatus  = ((booking.deficit_kobo ?? 0) > 0 ? 'PARTIAL' : 'PAID');
  const scheduledLabel = booking.scheduled_pickup_at
    ? new Date(booking.scheduled_pickup_at).toLocaleString('en-NG', {
        weekday: 'short', day: 'numeric', month: 'short',
        year: 'numeric', hour: '2-digit', minute: '2-digit',
      })
    : 'Immediate Available Departure';

  return (
    <main className="min-h-screen bg-[#0f172a] text-slate-100 px-4 py-10 max-w-xl mx-auto">

      <div className="mb-8">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 text-xl">✓</div>
          <div>
            <p className="text-xs text-slate-400 uppercase tracking-widest">Reservation confirmed</p>
            <p className="text-lg font-semibold text-slate-100">Reference #{booking.id.slice(-8).toUpperCase()}</p>
          </div>
        </div>
        {isPriority && (
          <span className="inline-block mt-2 text-xs font-bold tracking-widest uppercase px-2 py-1 rounded bg-sky-500/20 text-sky-400 border border-sky-500/30">
            PRIORITY
          </span>
        )}
      </div>

      <div className="bg-[#1e293b] border border-[#334155] rounded-2xl p-4 mb-4 space-y-3">
        <RouteRow label="From" value={booking.origin_label} />
        <div className="border-t border-[#334155]" />
        <RouteRow label="To"   value={booking.destination_label} />
        <div className="border-t border-[#334155]" />
        <div className="flex justify-between text-sm">
          <span className="text-slate-400">Departure</span>
          <span className="text-slate-100">{scheduledLabel}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-slate-400">Distance</span>
          <span className="text-slate-100">{distanceKm.toFixed(1)} km</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-slate-400">Est. duration</span>
          <span className="text-slate-100">{fmt(booking.estimated_duration_s)}</span>
        </div>
      </div>

      <div className="bg-[#1e293b] border border-[#334155] rounded-2xl p-4 mb-4">
        <p className="text-xs text-slate-400 uppercase tracking-widest mb-3">Fare Breakdown</p>
        <FareRow label="Base fare" amount={booking.base_fare_pence} />
        {surgeKobo > 0 && (
          <FareRow label={`Surge (${surgePct.toFixed(0)}%)`} amount={surgeKobo} accent />
        )}
        <div className="border-t border-[#334155] my-2" />
        <div className="flex justify-between">
          <span className="text-sm font-semibold text-slate-100">Total</span>
          <span className="text-sm font-bold text-sky-400">{koboToNaira(grossKobo)}</span>
        </div>
        <div className="flex justify-between mt-2 items-center">
          <span className="text-xs text-slate-400">Payment status</span>
          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${statusColor(paymentStatus)}`}>
            {paymentStatus}
          </span>
        </div>
      </div>

      {schedule && (
        <div className="bg-sky-500/5 border border-sky-500/25 rounded-2xl p-4 mb-4">
          <p className="text-xs text-sky-400 uppercase tracking-widest mb-3 font-bold">Installment Schedule</p>
          <div className="space-y-3">
            {schedule.map((inst, i) => (
              <div key={i} className="flex justify-between items-start">
                <div>
                  <p className="text-sm text-slate-100">{inst.label}</p>
                  <p className="text-xs text-slate-400">Due: {inst.dueAt}</p>
                </div>
                <span className="text-sm font-semibold text-sky-400 whitespace-nowrap ml-4">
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

      {!schedule && (
        <div className="bg-[#1e293b]/60 border border-[#334155] rounded-2xl p-4 mb-4">
          <p className="text-xs text-slate-400 mb-1">Full payment</p>
          <p className="text-sm text-slate-200">
            {koboToNaira(grossKobo)} debited from wallet at confirmation.
          </p>
        </div>
      )}

      {booking.scheduled_pickup_at && (
        <CalendarButton
          title="Glydn Departure"
          startISO={booking.scheduled_pickup_at}
          description={`${booking.origin_label} → ${booking.destination_label}`}
          location={booking.origin_label}
        />
      )}

      <div className="flex gap-3 mt-6">
        <a
          href="/bookings"
          className="flex-1 text-center text-sm py-3 rounded-xl border border-[#334155] text-slate-300 hover:border-slate-500 transition-colors"
        >
          My Reservations
        </a>
        <a
          href="/dashboard"
          className="flex-1 text-center text-sm py-3 rounded-xl bg-sky-400 text-[#0f172a] font-semibold hover:bg-sky-300 transition-colors"
        >
          Dashboard
        </a>
      </div>
    </main>
  );
}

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
      <span className={accent ? 'text-sky-400' : 'text-slate-200'}>
        {(amount / 100).toLocaleString('en-NG', { style: 'currency', currency: 'NGN', minimumFractionDigits: 2 })}
      </span>
    </div>
  );
}