// src/components/booking/BookingsList.tsx
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Zap,
  AlertTriangle,
  Clock,
  CheckCircle2,
  XCircle,
  Loader2,
  MapPin,
  Navigation,
  RefreshCw,
} from 'lucide-react';

// ─── Types ────────────────────────────────────────────────────────────────────

interface BookingRow {
  id: string;
  status: string;
  category: 'CHARTER' | 'SHARE';
  origin_address: string;
  destination_address: string;
  scheduled_at: string | null;
  created_at: string;
  gross_escrow_kobo: number;
  base_fare: number;
  surge_bps: number;
  is_peak: boolean;
  dispatch_mode: string | null;
  payment_status: string | null;
  driver_id: string | null;
}

interface BookingsListProps {
  passengerId: string;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function koboToNaira(kobo: number): string {
  return (kobo / 100).toLocaleString('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 2,
  });
}

function fmtDate(iso: string): string {
  return new Date(iso).toLocaleString('en-NG', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

// ─── Status Badge ─────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { cls: string; icon: React.ReactNode }> = {
    PENDING:         { cls: 'bg-amber-500/10 border-amber-500/30 text-amber-400',   icon: <Clock className="h-3 w-3" /> },
    CONFIRMED:       { cls: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400', icon: <CheckCircle2 className="h-3 w-3" /> },
    DRIVER_ASSIGNED: { cls: 'bg-sky-500/10 border-sky-500/30 text-sky-400',         icon: <CheckCircle2 className="h-3 w-3" /> },
    IN_TRANSIT:      { cls: 'bg-sky-400/10 border-sky-400/30 text-sky-300',         icon: <Navigation className="h-3 w-3" /> },
    COMPLETED:       { cls: 'bg-neutral-700/20 border-neutral-700 text-neutral-400', icon: <CheckCircle2 className="h-3 w-3" /> },
    CANCELLED:       { cls: 'bg-red-500/10 border-red-500/30 text-red-400',         icon: <XCircle className="h-3 w-3" /> },
    DISPUTED:        { cls: 'bg-orange-500/10 border-orange-500/30 text-orange-400', icon: <AlertTriangle className="h-3 w-3" /> },
    DEFICIT:         { cls: 'bg-red-600/10 border-red-600/30 text-red-400',         icon: <AlertTriangle className="h-3 w-3" /> },
  };

  const config = map[status] ?? { cls: 'bg-neutral-800 border-neutral-700 text-neutral-400', icon: null };

  return (
    <span className={`inline-flex items-center gap-1 border px-2 py-0.5 rounded font-mono text-[9px] uppercase tracking-widest ${config.cls}`}>
      {config.icon}
      {status.replace('_', ' ')}
    </span>
  );
}

// ─── Booking Card ─────────────────────────────────────────────────────────────

function BookingCard({ b }: { b: BookingRow }) {
  const isPriority = b.dispatch_mode === 'PRIORITY';
  const hasDeficit = b.payment_status === 'DEFICIT';

  return (
    <div className={`rounded-lg border bg-[#0d1220] transition-colors ${
      isPriority ? 'border-amber-500/20' : 'border-neutral-800'
    }`}>
      {/* Deficit banner */}
      {hasDeficit && (
        <div className="flex items-center gap-2 px-3 py-2 bg-red-500/10 border-b border-red-500/20 rounded-t-lg">
          <AlertTriangle className="h-3 w-3 text-red-400 shrink-0" />
          <p className="font-mono text-[10px] text-red-400">
            Insufficient funds — top up wallet to confirm this reservation.
          </p>
        </div>
      )}

      <div className="p-4">
        {/* Header row */}
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex items-center gap-2 flex-wrap">
            {isPriority && (
              <span className="inline-flex items-center gap-1 bg-amber-500/15 border border-amber-500/30 text-amber-400 font-mono text-[9px] uppercase tracking-widest px-2 py-0.5 rounded">
                <Zap className="h-2.5 w-2.5" />
                Priority
              </span>
            )}
            <span className="font-mono text-[9px] uppercase tracking-widest text-neutral-500 border border-neutral-800 px-2 py-0.5 rounded">
              {b.category}
            </span>
            {b.is_peak && (
              <span className="font-mono text-[9px] uppercase tracking-widest text-orange-400 border border-orange-500/20 px-2 py-0.5 rounded">
                Peak
              </span>
            )}
          </div>
          <StatusBadge status={b.payment_status === 'DEFICIT' ? 'DEFICIT' : b.status} />
        </div>

        {/* Route */}
        <div className="space-y-1.5 mb-3">
          <div className="flex items-start gap-2">
            <MapPin className="h-3 w-3 text-amber-500 mt-0.5 shrink-0" />
            <p className="font-mono text-xs text-slate-300 leading-snug line-clamp-1">
              {b.origin_address}
            </p>
          </div>
          <div className="flex items-start gap-2">
            <Navigation className="h-3 w-3 text-slate-500 mt-0.5 shrink-0" />
            <p className="font-mono text-xs text-slate-400 leading-snug line-clamp-1">
              {b.destination_address}
            </p>
          </div>
        </div>

        {/* Footer row */}
        <div className="flex items-center justify-between pt-2 border-t border-neutral-800/60">
          <div>
            <p className="font-mono text-[10px] text-neutral-500">
              {b.scheduled_at ? `Dep: ${fmtDate(b.scheduled_at)}` : fmtDate(b.created_at)}
            </p>
            <p className="font-mono text-[9px] text-neutral-600 mt-0.5">
              REF {b.id.slice(0, 8).toUpperCase()}
            </p>
          </div>
          <div className="text-right">
            <p className="font-mono text-sm font-bold text-slate-200 tabular-nums">
              {koboToNaira(b.base_fare)}
            </p>
            {b.surge_bps > 0 && (
              <p className="font-mono text-[9px] text-orange-400">
                +{(b.surge_bps / 100).toFixed(0)}% surge
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── BookingsList Component ───────────────────────────────────────────────────

export default function BookingsList({ passengerId }: BookingsListProps) {
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/bookings?passengerId=${passengerId}`, {
        cache: 'no-store',
      });
      if (!res.ok) throw new Error(`Server error: ${res.status}`);
      const json = await res.json();
      setBookings(json.bookings ?? []);
    } catch (e: any) {
      setError(e.message ?? 'Failed to load bookings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [passengerId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-5 w-5 text-amber-500 animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center gap-3 py-12">
        <AlertTriangle className="h-5 w-5 text-red-400" />
        <p className="font-mono text-xs text-red-400">{error}</p>
        <button
          onClick={load}
          className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-amber-400 hover:text-amber-300 transition-colors"
        >
          <RefreshCw className="h-3 w-3" /> Retry
        </button>
      </div>
    );
  }

  if (bookings.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 py-16 text-center">
        <Navigation className="h-8 w-8 text-neutral-700" />
        <div>
          <p className="font-mono text-sm text-slate-400">No reservations found.</p>
          <p className="font-mono text-[11px] text-neutral-600 mt-1">
            Your confirmed bookings will appear here.
          </p>
        </div>
        <Link
          href="/bookings/new"
          className="flex items-center gap-2 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-400 font-mono text-[10px] uppercase tracking-widest px-4 py-2 rounded transition-colors"
        >
          <Zap className="h-3 w-3" /> New Booking
        </Link>
      </div>
    );
  }

  // Separate deficit/pending from rest for priority surfacing
  const deficitBookings = bookings.filter((b) => b.payment_status === 'DEFICIT');
  const others = bookings.filter((b) => b.payment_status !== 'DEFICIT');

  return (
    <div className="space-y-3">
      {/* Deficit summary banner */}
      {deficitBookings.length > 0 && (
        <div className="flex items-start gap-3 bg-red-500/8 border border-red-500/25 rounded-lg px-4 py-3">
          <AlertTriangle className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-red-400">
              {deficitBookings.length} reservation{deficitBookings.length > 1 ? 's' : ''} pending payment
            </p>
            <p className="font-mono text-[10px] text-slate-500 mt-0.5">
              Fund your wallet to confirm these reservations.
            </p>
          </div>
          <Link
            href="/dashboard/wallet"
            className="ml-auto shrink-0 font-mono text-[10px] text-amber-400 hover:text-amber-300 uppercase tracking-widest transition-colors"
          >
            Fund →
          </Link>
        </div>
      )}

      {/* Deficit bookings first */}
      {deficitBookings.map((b) => <BookingCard key={b.id} b={b} />)}

      {/* Rest of bookings */}
      {others.map((b) => <BookingCard key={b.id} b={b} />)}

      {/* Refresh */}
      <button
        onClick={load}
        className="w-full flex items-center justify-center gap-2 font-mono text-[10px] uppercase tracking-widest text-neutral-600 hover:text-neutral-400 py-2 transition-colors"
      >
        <RefreshCw className="h-3 w-3" /> Refresh
      </button>
    </div>
  );
}