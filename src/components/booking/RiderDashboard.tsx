'use client';

import { useState, useTransition } from 'react';
import { estimateFare } from '@/lib/pricingEngine';
import { Car, Landmark, Armchair, HelpCircle } from 'lucide-react';

interface RiderDashboardProps {
  userId: string;
  onConfirmBooking?: (data: { routeClass: string; seat: string; farePence: number }) => Promise<void>;
}

const CLASSES: { id: string; label: string; base: number; desc: string }[] = [
  { id: 'economy', label: 'Economy Class', base: 450000, desc: 'Optimized hybrid multi-passenger pooling' },
  { id: 'business', label: 'Business Class', base: 720000, desc: 'Premium executive comfort through Lagos hubs' },
  { id: 'first_a_plus', label: 'First Class A+', base: 144000, desc: 'Ultra-private, absolute priority terminal routing' },
];

const SEATS: { id: string; label: string }[] = [
  { id: 'front_1', label: 'Front Cabin (Slot 1)' },
  { id: 'rear_1', label: 'Rear Window Left' },
  { id: 'rear_2', label: 'Rear Window Right' },
  { id: 'marshal', label: 'Transit Marshal Escort' },
];

export default function RiderDashboard({ userId, onConfirmBooking }: RiderDashboardProps) {
  const [selectedClass, setSelectedClass] = useState<string>('economy');
  const [selectedSeat, setSelectedSeat] = useState<string>('rear_1');
  const [bookedSeatsCount, setBookedSeatsCount] = useState<number>(1);
  const [isPending, startTransition] = useTransition();

  // Active configuration evaluation via pricing module
  const currentConfig = CLASSES.find((c) => c.id === selectedClass) ?? CLASSES[0];
  const pricingResult = estimateFare({
    baseRouteFarePence: currentConfig.base,
    bookedSeats: bookedSeatsCount,
    totalSeats: 4,
    departureAt: new Date(),
    adminBaseline: 400000, // Lagos RIF reference baseline min anchor
    isSurgePeriod: false,
  } as any);

  const absoluteFare = typeof pricingResult === 'number' ? pricingResult : (pricingResult as any)?.farePence || currentConfig.base;

  const handleBookingSubmit = () => {
    if (!onConfirmBooking) return;
    startTransition(async () => {
      try {
        await onConfirmBooking({
          routeClass: selectedClass,
          seat: selectedSeat,
          farePence: absoluteFare,
        });
      } catch (err) {
        console.error('Booking finalisation rejected:', err);
      }
    });
  };

  return (
    <div className="w-full max-w-xl rounded-xl border border-neutral-800 bg-[#090d16] p-6 shadow-2xl">
      {/* Module Title */}
      <div className="mb-6 flex items-center gap-3 border-b border-neutral-800 pb-4">
        <Car className="h-5 w-5 text-amber-500" />
        <div>
          <h2 className="font-mono text-sm font-bold uppercase tracking-widest text-slate-100">
            Rider Booking Matrix
          </h2>
          <p className="font-mono text-[11px] text-slate-400">
            Real-time multi-passenger terminal dispatch
          </p>
        </div>
      </div>

      {/* Class Selection Grid */}
      <div className="mb-5 space-y-2">
        <label className="font-mono text-[10px] font-bold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
          <Landmark className="h-3.5 w-3.5 text-neutral-500" /> Select Asset Classification
        </label>
        <div className="grid grid-cols-1 gap-2.5">
          {CLASSES.map((c) => (
            <button
              key={c.id}
              onClick={() => setSelectedClass(c.id)}
              className={`flex flex-col items-start rounded border p-3 text-left transition-all duration-200 ${
                selectedClass === c.id
                  ? 'border-amber-500/70 bg-amber-950/10'
                  : 'border-neutral-800 bg-[#0f172a]/60 hover:border-neutral-700'
              }`}
            >
              <div className="flex w-full items-center justify-between">
                <span className="font-mono text-xs font-bold text-slate-200">{c.label}</span>
                <span className="font-mono text-[10px] text-neutral-500 uppercase tracking-wider">{c.id}</span>
              </div>
              <span className="mt-1 font-mono text-[11px] text-slate-400">{c.desc}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Seat Allocation Grid */}
      <div className="mb-6 space-y-2">
        <label className="font-mono text-[10px] font-bold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
          <Armchair className="h-3.5 w-3.5 text-neutral-500" /> Secure Cabin Assignment
        </label>
        <div className="grid grid-cols-2 gap-2">
          {SEATS.map((s) => (
            <button
              key={s.id}
              onClick={() => setSelectedSeat(s.id)}
              className={`rounded border px-3 py-2.5 text-left font-mono text-[11px] transition-all duration-200 ${
                selectedSeat === s.id
                  ? 'border-amber-500 bg-amber-950/20 text-amber-400 font-bold'
                  : 'border-neutral-800 bg-[#0f172a]/40 text-slate-400 hover:border-neutral-700'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Summary Telemetry Section */}
      <div className="mb-6 rounded border border-neutral-800 bg-[#0f172a] p-4 font-mono">
        <div className="flex items-center justify-between border-b border-neutral-800/60 pb-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Calculated Engine Breakdown</span>
          <HelpCircle className="h-3.5 w-3.5 text-neutral-600" />
        </div>
        <div className="py-3 text-[11px] text-slate-400 leading-relaxed break-words">
          {typeof pricingResult === 'object' && (pricingResult as any)?.breakdown ? (pricingResult as any).breakdown : `Asset booking matrix evaluated at standard baseline rates.`}
        </div>
        <div className="flex items-baseline justify-between border-t border-neutral-800/60 pt-2">
          <span className="text-[10px] uppercase tracking-wider text-slate-400">Total Account Ledger Fare</span>
          <span className="text-sm font-bold text-amber-400">
            ₦{(absoluteFare / 100).toLocaleString('en-NG', { minimumFractionDigits: 2 })}
          </span>
        </div>
      </div>

      {/* Action Commitment Trigger */}
      <button
        onClick={handleBookingSubmit}
        disabled={isPending}
        className="w-full rounded border border-amber-600 bg-amber-600/10 py-3 font-mono text-xs font-bold uppercase tracking-widest text-amber-400 transition-all duration-300 hover:bg-amber-600/20 disabled:opacity-40"
      >
        {isPending ? 'Processing Allocation...' : 'Commit Booking Matrix'}
      </button>
    </div>
  );
}