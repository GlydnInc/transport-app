import React from 'react';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import RouteSearchShell from '@/app/(dashboard)/bookings/new/_components/RouteSearchShell';
import { MapPin, Clock, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import type { Tables } from '@/types/supabase';

type Booking = Tables<'bookings'>;

// ─── Booking History Card ─────────────────────────────────────────────────────

function StatusBadge({ status }: { status: Booking['status'] }) {
  const map: Record<Booking['status'], { label: string; cls: string; icon: React.ReactNode }> = {
    PENDING:         { label: 'Pending',         cls: 'border-yellow-600/40 bg-yellow-900/20 text-yellow-400',  icon: <Clock className="h-3 w-3" /> },
    CONFIRMED:       { label: 'Confirmed',        cls: 'border-blue-600/40 bg-blue-900/20 text-blue-400',        icon: <CheckCircle className="h-3 w-3" /> },
    DRIVER_ASSIGNED: { label: 'Driver Assigned',  cls: 'border-indigo-600/40 bg-indigo-900/20 text-indigo-400',  icon: <CheckCircle className="h-3 w-3" /> },
    IN_TRANSIT:      { label: 'In Transit',       cls: 'border-amber-600/40 bg-amber-900/20 text-amber-400',    icon: <MapPin className="h-3 w-3" /> },
    COMPLETED:       { label: 'Completed',        cls: 'border-green-600/40 bg-green-900/20 text-green-400',    icon: <CheckCircle className="h-3 w-3" /> },
    CANCELLED:       { label: 'Cancelled',        cls: 'border-red-600/40 bg-red-900/20 text-red-400',          icon: <XCircle className="h-3 w-3" /> },
    DISPUTED:        { label: 'Disputed',         cls: 'border-orange-600/40 bg-orange-900/20 text-orange-400', icon: <AlertTriangle className="h-3 w-3" /> },
  };
  const cfg = map[status] ?? map.PENDING;
  return (
    <span className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 font-mono text-[9px] uppercase tracking-widest ${cfg.cls}`}>
      {cfg.icon}
      {cfg.label}
    </span>
  );
}

function BookingCard({ booking }: { booking: Booking }) {
  const createdDate = new Date(booking.created_at).toLocaleDateString('en-NG', {
    day: '2-digit', month: 'short', year: 'numeric',
  });
  const totalNaira = (booking.total_fare / 100).toLocaleString('en-NG', { minimumFractionDigits: 2 });

  return (
    <div className="rounded-xl border border-neutral-800 bg-[#090d16] p-4 shadow-lg transition-all hover:border-neutral-700">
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
          <MapPin className="mt-0.5 h-3 w-3 shrink-0 text-amber-500" />
          <p className="font-mono text-xs text-slate-300 leading-tight">{booking.origin_address}</p>
        </div>
        <div className="flex items-start gap-2">
          <MapPin className="mt-0.5 h-3 w-3 shrink-0 text-slate-500" />
          <p className="font-mono text-xs text-slate-400 leading-tight">{booking.destination_address}</p>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-neutral-800 pt-3">
        <span className="font-mono text-[10px] uppercase tracking-widest text-neutral-500">
          {booking.seats_booked} seat{booking.seats_booked !== 1 ? 's' : ''}
        </span>
        <span className="font-mono text-sm font-black text-amber-400">₦{totalNaira}</span>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default async function RiderBookingPage() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/auth/login');

  // Fetch rider's booking history — most recent 10
  const { data: bookings } = await supabase
    .from('bookings')
    .select('*')
    .eq('passenger_id', user.id)
    .order('created_at', { ascending: false })
    .limit(10);

  const history = (bookings ?? []) as Booking[];

  return (
    <main className="min-h-screen bg-[#050810] px-4 py-8">
      <div className="mx-auto max-w-2xl space-y-8">

        {/* Page Header */}
        <div className="border-b border-neutral-800 pb-4">
          <h1 className="font-mono text-xl font-black uppercase tracking-widest text-slate-100">
            Book a Journey
          </h1>
          <p className="mt-1 font-mono text-[11px] text-slate-400">
            Search routes, estimate fares, and schedule your trip.
          </p>
        </div>

        {/* Route Search & Fare Estimator */}
        <RouteSearchShell />

        {/* Booking History */}
        <section>
          <h2 className="mb-4 font-mono text-sm font-bold uppercase tracking-widest text-slate-300">
            Recent Bookings
          </h2>

          {history.length === 0 ? (
            <div className="rounded-xl border border-neutral-800 bg-[#090d16] p-8 text-center">
              <MapPin className="mx-auto mb-3 h-8 w-8 text-neutral-700" />
              <p className="font-mono text-xs uppercase tracking-widest text-neutral-500">
                No bookings yet
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {history.map(b => (
                <BookingCard key={b.id} booking={b} />
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}