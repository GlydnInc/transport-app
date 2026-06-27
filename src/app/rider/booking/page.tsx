// src/app/rider/booking/page.tsx
import React from 'react';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import RouteSearchShell from '@/app/(dashboard)/bookings/new/_components/RouteSearchShell';
import type { RouteRecord } from '@/app/(dashboard)/bookings/new/_components/RouteSearchShell';
import { MapPin, Clock, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';

type BookingStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'DISPUTED';

interface BookingRow {
  id:                  string;
  created_at:          string;
  status:              BookingStatus;
  ride_class:          string;
  category:            string;
  origin_label:        string;
  destination_label:   string;
  seat_count:          number;
  total_fare_pence:    number;
}

function StatusBadge({ status }: { status: BookingStatus }): JSX.Element {
  const map: Record<BookingStatus, { label: string; cls: string; icon: React.ReactNode }> = {
    PENDING:     { label: 'Pending',     cls: 'border-yellow-600/40 bg-yellow-900/20 text-yellow-400',  icon: <Clock       className="h-3 w-3" /> },
    CONFIRMED:   { label: 'Confirmed',   cls: 'border-sky-600/40    bg-sky-900/20    text-sky-400',     icon: <CheckCircle className="h-3 w-3" /> },
    IN_PROGRESS: { label: 'Active',      cls: 'border-sky-600/40    bg-sky-900/20    text-sky-400',     icon: <MapPin      className="h-3 w-3" /> },
    COMPLETED:   { label: 'Completed',   cls: 'border-green-600/40  bg-green-900/20  text-green-400',   icon: <CheckCircle className="h-3 w-3" /> },
    CANCELLED:   { label: 'Cancelled',   cls: 'border-red-600/40    bg-red-900/20    text-red-400',     icon: <XCircle     className="h-3 w-3" /> },
    DISPUTED:    { label: 'Disputed',    cls: 'border-rose-600/40   bg-rose-900/20   text-rose-400',    icon: <AlertTriangle className="h-3 w-3" /> },
  };
  const cfg = map[status] ?? map['PENDING'];
  return (
    <span className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 font-mono text-[9px] uppercase tracking-widest ${cfg.cls}`}>
      {cfg.icon}
      {cfg.label}
    </span>
  );
}

function BookingCard({ booking }: { booking: BookingRow }): JSX.Element {
  const createdDate = new Date(booking.created_at).toLocaleDateString('en-NG', {
    day: '2-digit', month: 'short', year: 'numeric',
  });
  const totalNaira = (booking.total_fare_pence / 100).toLocaleString('en-NG', {
    minimumFractionDigits: 2,
  });

  return (
    <div className="rounded-xl border border-[#334155] bg-[#1e293b] p-4 shadow-lg transition-all hover:border-slate-600">
      <div className="mb-3 flex items-start justify-between">
        <div>
          <p className="font-mono text-[9px] uppercase tracking-widest text-neutral-500">
            {createdDate} · {booking.ride_class} · {booking.category}
          </p>
          <p className="mt-0.5 font-mono text-[10px] text-neutral-600">
            #{booking.id.slice(0, 8).toUpperCase()}
          </p>
        </div>
        <StatusBadge status={booking.status} />
      </div>

      <div className="mb-3 space-y-1.5">
        <div className="flex items-start gap-2">
          <MapPin className="mt-0.5 h-3 w-3 shrink-0 text-sky-400" />
          <p className="font-mono text-xs text-slate-300 leading-tight">
            {booking.origin_label}
          </p>
        </div>
        <div className="flex items-start gap-2">
          <MapPin className="mt-0.5 h-3 w-3 shrink-0 text-slate-500" />
          <p className="font-mono text-xs text-slate-400 leading-tight">
            {booking.destination_label}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-[#334155] pt-3">
        <span className="font-mono text-[10px] uppercase tracking-widest text-neutral-500">
          {booking.seat_count} seat{booking.seat_count !== 1 ? 's' : ''}
        </span>
        <span className="font-mono text-sm font-black text-sky-400">₦{totalNaira}</span>
      </div>
    </div>
  );
}

export default async function RiderBookingPage() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: routeRows } = await (supabase as any)
    .from('routes')
    .select(
      'id, origin_label, origin_lat, origin_lng, destination_label, destination_lat, destination_lng, distance_km, duration_sec, polyline, available_classes, available_categories'
    )
    .eq('is_active', true)
    .order('origin_label', { ascending: true });

  const routes: RouteRecord[] = (routeRows ?? []).map((r: any) => ({
    id:                   r.id,
    origin_label:         r.origin_label        ?? '',
    origin_lat:           r.origin_lat          ?? 0,
    origin_lng:           r.origin_lng          ?? 0,
    destination_label:    r.destination_label   ?? '',
    destination_lat:      r.destination_lat     ?? 0,
    destination_lng:      r.destination_lng     ?? 0,
    distance_km:          r.distance_km         ?? 0,
    duration_sec:         r.duration_sec        ?? 0,
    polyline:             r.polyline            ?? '',
    available_classes:    r.available_classes   ?? [],
    available_categories: r.available_categories ?? [],
  }));

  const { data: bookings } = await (supabase as any)
    .from('bookings')
    .select(
      'id, created_at, status, ride_class, category, origin_label, destination_label, seat_count, total_fare_pence'
    )
    .eq('cruiser_id', user.id) // FIX: was passenger_id (does not exist on bookings)
    .order('created_at', { ascending: false })
    .limit(10);

  const history = (bookings ?? []) as BookingRow[];

  return (
    <main className="min-h-screen bg-[#0f172a] px-4 py-8">
      <div className="mx-auto max-w-2xl space-y-8">

        <div className="border-b border-[#334155] pb-4">
          <h1 className="font-mono text-xl font-black uppercase tracking-widest text-slate-100">
            Schedule a Cruise
          </h1>
          <p className="mt-1 font-mono text-[11px] text-slate-400">
            Search corridors, review fares, and schedule your Cruise.
          </p>
        </div>

        <RouteSearchShell routes={routes} userId={user.id} />

        <section>
          <h2 className="mb-4 font-mono text-sm font-bold uppercase tracking-widest text-slate-300">
            Recent Cruises
          </h2>

          {history.length === 0 ? (
            <div className="rounded-xl border border-[#334155] bg-[#1e293b] p-8 text-center">
              <MapPin className="mx-auto mb-3 h-8 w-8 text-neutral-700" />
              <p className="font-mono text-xs uppercase tracking-widest text-neutral-500">
                No Cruises yet
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {history.map((b) => (
                <BookingCard key={b.id} booking={b} />
              ))}
            </div>
          )}
        </section>

      </div>
    </main>
  );
}