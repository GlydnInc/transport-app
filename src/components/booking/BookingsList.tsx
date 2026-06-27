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

type BookingStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'DISPUTED';

interface BookingRow {
  id: string;
  status: BookingStatus;
  category: string;
  origin_label: string;
  destination_label: string;
  scheduled_departure_at: string | null;
  created_at: string;
  base_fare_pence: number;
  total_fare_pence: number;
  combined_surge_multiplier: number;
  service_tier: string | null;
  deficit_kobo: number;
  operator_id: string | null;
}

interface BookingsListProps {
  cruiserId: string;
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

function surgePct(multiplier: number): number {
  return Math.round((multiplier - 1) * 100);
}

// ─── Status Badge ─────────────────────────────────────────────────────────────

function StatusBadge({ status, hasDeficit }: { status: BookingStatus; hasDeficit: boolean }) {
  const map: Record<string, { cls: string; icon: React.ReactNode; label: string }> = {
    DEFICIT:     { cls: 'bg-red-600/10 border-red-600/30 text-red-400', icon: <AlertTriangle className="h-3 w-3" />, label: 'Deficit' },
    PENDING:     { cls: 'bg-sky-500/10 border-sky-500/30 text-sky-400', icon: <Clock className="h-3 w-3" />, label: 'Pending' },
    CONFIRMED:   { cls: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400', icon: <CheckCircle2 className="h-3 w-3" />, label: 'Confirmed' },
    IN_PROGRESS: { cls: 'bg-sky-400/10 border-sky-400/30 text-sky-300', icon: <Navigation className="h-3 w-3" />, label: 'In Progress' },
    COMPLETED:   { cls: 'bg-slate-700/20 border-[#334155] text-slate-400', icon: <CheckCircle2 className="h-3 w-3" />, label: 'Completed' },
    CANCELLED:   { cls: 'bg-red-500/10 border-red-500/30 text-red-400', icon: <XCircle className="h-3 w-3" />, label: 'Cancelled' },
    DISPUTED:    { cls: 'bg-rose-500/10 border-rose-500/30 text-rose-400', icon: <AlertTriangle className="h-3 w-3" />, label: 'Disputed' },
  };

  const key = hasDeficit ? 'DEFICIT' : status;
  const config = map[key] ?? { cls: 'bg-slate-800 border-[#334155] text-slate-400', icon: null, label: status };

  return (
    <span className={`inline-flex items-center gap-1 border px-2 py-0.5 rounded font-mono text-[9px] uppercase tracking-widest ${config.cls}`}>
      {config.icon}
      {config.label}
    </span>
  );
}

// ─── Cruise Card ──────────────────────────────────────────────────────────────

function CruiseCard({ b }: { b: BookingRow }) {
  const isPriority = b.service_tier === 'PRIORITY' || b.service_tier === 'VIP';
  const hasDeficit = b.deficit_kobo > 0;
  const surgeValue = surgePct(b.combined_surge_multiplier ?? 1);

  return (
    <div className={`rounded-lg border bg-[#1e293b] transition-colors ${
      isPriority ? 'border-sky-500/20' : 'border-[#334155]'
    }`}>
      {hasDeficit && (
        <div className="flex items-center gap-2 px-3 py-2 bg-red-500/10 border-b border-red-500/20 rounded-t-lg">
          <AlertTriangle className="h-3 w-3 text-red-400 shrink-0" />
          <p className="font-mono text-[10px] text-red-400">
            Outstanding balance — top up wallet to confirm this Reservation.
          </p>
        </div>
      )}

      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex items-center gap-2 flex-wrap">
            {isPriority && (
              <span className="inline-flex items-center gap-1 bg-sky-500/15 border border-sky-500/30 text-sky-400 font-mono text-[9px] uppercase tracking-widest px-2 py-0.5 rounded">
                <Zap className="h-2.5 w-2.5" />
                Priority
              </span>
            )}
            <span className="font-mono text-[9px] uppercase tracking-widest text-slate-400 border border-[#334155] px-2 py-0.5 rounded">
              {b.category}
            </span>
          </div>
          <StatusBadge status={b.status} hasDeficit={hasDeficit} />
        </div>

        <div className="space-y-1.5 mb-3">
          <div className="flex items-start gap-2">
            <MapPin className="h-3 w-3 text-sky-500 mt-0.5 shrink-0" />
            <p className="font-mono text-xs text-slate-300 leading-snug line-clamp-1">
              {b.origin_label}
            </p>
          </div>
          <div className="flex items-start gap-2">
            <Navigation className="h-3 w-3 text-slate-500 mt-0.5 shrink-0" />
            <p className="font-mono text-xs text-slate-400 leading-snug line-clamp-1">
              {b.destination_label}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-[#334155]/60">
          <div>
            <p className="font-mono text-[10px] text-neutral-500">
              {b.scheduled_departure_at ? `Dep: ${fmtDate(b.scheduled_departure_at)}` : fmtDate(b.created_at)}
            </p>
            <p className="font-mono text-[9px] text-neutral-600 mt-0.5">
              REF {b.id.slice(0, 8).toUpperCase()}
            </p>
          </div>
          <div className="text-right">
            <p className="font-mono text-sm font-bold text-slate-200 tabular-nums">
              {koboToNaira(b.total_fare_pence)}
            </p>
            {surgeValue > 0 && (
              <p className="font-mono text-[9px] text-rose-400">
                +{surgeValue}% surge
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── BookingsList Component ───────────────────────────────────────────────────

export default function BookingsList({ cruiserId }: BookingsListProps) {
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/bookings?cruiserId=${cruiserId}`, {
        cache: 'no-store',
      });
      if (!res.ok) throw new Error(`Server error: ${res.status}`);
      const json = await res.json();
      setBookings(json.bookings ?? []);
    } catch (e: any) {
      setError(e.message ?? 'Failed to load Reservations.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [cruiserId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-5 w-5 text-sky-500 animate-spin" />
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
          className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-sky-400 hover:text-sky-300 transition-colors"
        >
          <RefreshCw className="h-3 w-3" /> Retry
        </button>
      </div>
    );
  }

  if (bookings.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 py-16 text-center">
        <Navigation className="h-8 w-8 text-slate-600" />
        <div>
          <p className="font-mono text-sm text-slate-400">No Reservations found.</p>
          <p className="font-mono text-[11px] text-neutral-600 mt-1">
            Your confirmed Cruises will appear here.
          </p>
        </div>
        <Link
          href="/bookings/new"
          className="flex items-center gap-2 bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/30 text-sky-400 font-mono text-[10px] uppercase tracking-widest px-4 py-2 rounded transition-colors"
        >
          <Zap className="h-3 w-3" /> New Reservation
        </Link>
      </div>
    );
  }

  const deficitBookings = bookings.filter((b) => b.deficit_kobo > 0);
  const others = bookings.filter((b) => b.deficit_kobo <= 0);

  return (
    <div className="space-y-3">
      {deficitBookings.length > 0 && (
        <div className="flex items-start gap-3 bg-red-500/8 border border-red-500/25 rounded-lg px-4 py-3">
          <AlertTriangle className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-red-400">
              {deficitBookings.length} Reservation{deficitBookings.length > 1 ? 's' : ''} pending payment
            </p>
            <p className="font-mono text-[10px] text-slate-500 mt-0.5">
              Fund your wallet to confirm these Reservations.
            </p>
          </div>
          <Link
            href="/dashboard/wallet"
            className="ml-auto shrink-0 font-mono text-[10px] text-sky-400 hover:text-sky-300 uppercase tracking-widest transition-colors"
          >
            Fund →
          </Link>
        </div>
      )}

      {deficitBookings.map((b) => <CruiseCard key={b.id} b={b} />)}
      {others.map((b) => <CruiseCard key={b.id} b={b} />)}

      <button
        onClick={load}
        className="w-full flex items-center justify-center gap-2 font-mono text-[10px] uppercase tracking-widest text-neutral-600 hover:text-neutral-400 py-2 transition-colors"
      >
        <RefreshCw className="h-3 w-3" /> Refresh
      </button>
    </div>
  );
}