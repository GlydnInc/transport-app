'use client';

// src/app/(dashboard)/bookings/_components/BookingsList.tsx

import { useEffect, useState } from 'react';
import type { BookingListItem } from '@/lib/bookingService';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function koboToNaira(k: number): string {
  const n = Math.floor(k / 100);
  const r = Math.floor(k % 100);
  const pad = r < 10 ? '0' : '';
  return `₦${n.toLocaleString()}.${pad}${r}`;
}

const STATUS_STYLES: Record<string, string> = {
  PENDING:          'bg-amber-500/20 text-amber-400 border border-amber-500/30',
  CONFIRMED:        'bg-sky-500/20 text-sky-400 border border-sky-500/30',
  DRIVER_ASSIGNED:  'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30',
  IN_TRANSIT:       'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30',
  COMPLETED:        'bg-slate-600/40 text-slate-400 border border-slate-600/40',
  CANCELLED:        'bg-rose-500/20 text-rose-400 border border-rose-500/30',
  DISPUTED:         'bg-orange-500/20 text-orange-400 border border-orange-500/30',
};

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString('en-NG', {
    day:    '2-digit',
    month:  'short',
    year:   'numeric',
    hour:   '2-digit',
    minute: '2-digit',
  });
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function PriorityBadge() {
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase bg-amber-500/25 text-amber-400 border border-amber-500/40">
      <svg className="w-3 h-3" viewBox="0 0 12 12" fill="currentColor">
        <path d="M6 1l1.5 3 3.5.5-2.5 2.5.6 3.5L6 9l-3.1 1.5.6-3.5L1 4.5 4.5 4z" />
      </svg>
      Priority
    </span>
  );
}

function DeficitBanner({ deficitKobo }: { deficitKobo: number }) {
  return (
    <div className="flex items-start gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 mt-2">
      <svg className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" viewBox="0 0 16 16" fill="currentColor">
        <path d="M8 1a7 7 0 100 14A7 7 0 008 1zm.75 4.5v3.25a.75.75 0 01-1.5 0V5.5a.75.75 0 011.5 0zm-.75 6a.875.875 0 110-1.75.875.875 0 010 1.75z" />
      </svg>
      <p className="text-xs text-rose-300 leading-relaxed">
        <span className="font-semibold text-rose-400">Deficit outstanding:</span>{' '}
        {koboToNaira(deficitKobo)} will be recovered in 25% installments on your next bookings.
      </p>
    </div>
  );
}

function BookingCard({ booking }: { booking: BookingListItem }) {
  const isPriority    = booking.serviceTier === 'PRIORITY';
  const hasDeficit    = (booking.deficitKobo ?? 0) > 0;
  const displayFare   = booking.negotiatedFareKobo
    ? koboToNaira(booking.negotiatedFareKobo)
    : koboToNaira(booking.grossEscrowKobo);
  const statusStyle   = STATUS_STYLES[booking.status] ?? 'bg-slate-700/40 text-slate-400';

  return (
    <div className="rounded-xl border border-slate-700/60 bg-slate-800/50 p-4 flex flex-col gap-3 hover:border-slate-600/80 transition-colors">
      {/* Header row */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono text-slate-500">
            #{booking.id.slice(0, 8).toUpperCase()}
          </span>
          {isPriority && <PriorityBadge />}
          {booking.isPeak && (
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-orange-500/20 text-orange-400 border border-orange-500/30 uppercase tracking-wider font-semibold">
              Peak
            </span>
          )}
        </div>
        <span className={`text-[11px] px-2 py-0.5 rounded-full font-semibold ${statusStyle}`}>
          {booking.status.replace('_', ' ')}
        </span>
      </div>

      {/* Route */}
      <div className="flex flex-col gap-1">
        <div className="flex items-start gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0 mt-1.5" />
          <p className="text-sm text-slate-200 leading-snug line-clamp-1">{booking.originAddress}</p>
        </div>
        <div className="flex items-start gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-rose-400 shrink-0 mt-1.5" />
          <p className="text-sm text-slate-200 leading-snug line-clamp-1">{booking.destinationAddress}</p>
        </div>
      </div>

      {/* Footer row */}
      <div className="flex items-center justify-between pt-1 border-t border-slate-700/40">
        <div className="flex flex-col gap-0.5">
          <span className="text-lg font-bold text-amber-400">{displayFare}</span>
          {booking.negotiatedFareKobo && booking.negotiatedFareKobo !== booking.grossEscrowKobo && (
            <span className="text-[11px] text-slate-500 line-through">
              {koboToNaira(booking.grossEscrowKobo)} standard
            </span>
          )}
        </div>
        <div className="text-right">
          <p className="text-xs text-slate-400">
            {booking.scheduledAt ? formatDate(booking.scheduledAt) : formatDate(booking.createdAt)}
          </p>
          <p className="text-[10px] text-slate-600 mt-0.5">
            {booking.category} · {booking.serviceTier}
          </p>
        </div>
      </div>

      {/* Deficit notice — only on bookings where deficit was incurred */}
      {hasDeficit && <DeficitBanner deficitKobo={booking.deficitKobo!} />}
    </div>
  );
}

// ─── Skeleton loader ──────────────────────────────────────────────────────────

function BookingCardSkeleton() {
  return (
    <div className="rounded-xl border border-slate-700/40 bg-slate-800/30 p-4 flex flex-col gap-3 animate-pulse">
      <div className="flex justify-between">
        <div className="h-3 w-24 bg-slate-700/60 rounded" />
        <div className="h-5 w-20 bg-slate-700/60 rounded-full" />
      </div>
      <div className="flex flex-col gap-2">
        <div className="h-3 w-3/4 bg-slate-700/60 rounded" />
        <div className="h-3 w-2/3 bg-slate-700/60 rounded" />
      </div>
      <div className="flex justify-between pt-1 border-t border-slate-700/40">
        <div className="h-6 w-20 bg-slate-700/60 rounded" />
        <div className="h-4 w-28 bg-slate-700/60 rounded" />
      </div>
    </div>
  );
}

// ─── Global deficit summary banner ───────────────────────────────────────────

function TotalDeficitBanner({ totalDeficitKobo }: { totalDeficitKobo: number }) {
  if (totalDeficitKobo <= 0) return null;
  return (
    <div className="flex items-center gap-3 rounded-xl border border-rose-500/40 bg-rose-950/40 px-4 py-3 mb-4">
      <div className="flex-1">
        <p className="text-sm font-semibold text-rose-400">
          Outstanding Credit Balance: {koboToNaira(totalDeficitKobo)}
        </p>
        <p className="text-xs text-rose-300/80 mt-0.5">
          25% of each booking fare will be applied toward recovery until cleared.
        </p>
      </div>
      <svg className="w-5 h-5 text-rose-400 shrink-0" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 5zm0 9a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
      </svg>
    </div>
  );
}

// ─── Main exported component ──────────────────────────────────────────────────

interface BookingsListProps {
  passengerId: string;
}

export function BookingsList({ passengerId }: BookingsListProps) {
  const [bookings,   setBookings]   = useState<BookingListItem[]>([]);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState<string | null>(null);
  const [activeTab,  setActiveTab]  = useState<'ALL' | 'PRIORITY' | 'STANDARD'>('ALL');

  useEffect(() => {
    async function fetchBookings() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/bookings?passengerId=${encodeURIComponent(passengerId)}&limit=50`);
        if (!res.ok) throw new Error('Failed to load bookings.');
        const json = await res.json() as { bookings?: BookingListItem[] };
        setBookings(json.bookings ?? []);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Unknown error.');
      } finally {
        setLoading(false);
      }
    }
    if (passengerId) fetchBookings();
  }, [passengerId]);

  // Compute total outstanding deficit across all bookings
  const totalDeficitKobo = bookings.reduce(
    (sum, b) => sum + (b.deficitKobo ?? 0),
    0,
  );

  const filtered = bookings.filter(b => {
    if (activeTab === 'PRIORITY') return b.serviceTier === 'PRIORITY';
    if (activeTab === 'STANDARD') return b.serviceTier !== 'PRIORITY';
    return true;
  });

  const tabs: Array<{ key: typeof activeTab; label: string }> = [
    { key: 'ALL',      label: 'All' },
    { key: 'PRIORITY', label: 'Priority' },
    { key: 'STANDARD', label: 'Standard' },
  ];

  return (
    <div className="flex flex-col gap-4">
      {/* Global deficit banner */}
      <TotalDeficitBanner totalDeficitKobo={totalDeficitKobo} />

      {/* Tab filter */}
      <div className="flex gap-1 bg-slate-800/60 border border-slate-700/40 rounded-lg p-1 w-fit">
        {tabs.map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
              activeTab === tab.key
                ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {tab.label}
            {tab.key === 'PRIORITY' && bookings.filter(b => b.serviceTier === 'PRIORITY').length > 0 && (
              <span className="ml-1.5 text-[10px] bg-amber-500/30 text-amber-300 rounded-full px-1.5 py-0.5">
                {bookings.filter(b => b.serviceTier === 'PRIORITY').length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Loading state */}
      {loading && (
        <div className="flex flex-col gap-3">
          {[1, 2, 3].map(i => <BookingCardSkeleton key={i} />)}
        </div>
      )}

      {/* Error state */}
      {!loading && error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-950/30 p-4 text-sm text-rose-400">
          {error}
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && filtered.length === 0 && (
        <div className="rounded-xl border border-slate-700/40 bg-slate-800/30 p-8 text-center">
          <p className="text-slate-400 text-sm">No {activeTab !== 'ALL' ? activeTab.toLowerCase() + ' ' : ''}bookings found.</p>
        </div>
      )}

      {/* Bookings Render */}
      {!loading && !error && filtered.length > 0 && (
        <div className="flex flex-col gap-3">
          {filtered.map(booking => (
            <BookingCard key={booking.id} booking={booking} />
          ))}
        </div>
      )}
    </div>
  );
}