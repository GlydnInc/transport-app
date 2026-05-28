'use client';

import { useState, useTransition } from 'react';
import { checkInPassenger, BookingRepository, Booking } from '@/lib/bookingService';
import { ShieldCheck, UserCheck, Clock, Layers, AlertCircle } from 'lucide-react';

interface DispatchProps {
  repo: BookingRepository;
  bookingId: string;
  initialBookingState?: Booking;
}

export default function DispatchView({ repo, bookingId, initialBookingState }: DispatchProps) {
  const [booking, setBooking] = useState<Booking | null>(initialBookingState ?? null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleCheckIn = () => {
    setErrorMsg(null);
    startTransition(async () => {
      try {
        const updatedBooking = await checkInPassenger(bookingId, repo);
        setBooking(updatedBooking);
      } catch (err: any) {
        setErrorMsg(err?.message ?? 'Passenger check-in operation faulted');
        console.error('Check-in exception triggered:', err);
      }
    });
  };

  return (
    <div className="w-full max-w-md rounded-xl border border-neutral-800 bg-[#090d16] p-6 shadow-2xl">
      {/* Header telemetry wrapper */}
      <div className="mb-5 flex items-center gap-3 border-b border-neutral-800 pb-4">
        <ShieldCheck className="h-5 w-5 text-emerald-500" />
        <div>
          <h2 className="font-mono text-sm font-bold uppercase tracking-widest text-slate-100">
            Driver Dispatch Terminal
          </h2>
          <p className="font-mono text-[11px] text-slate-400">
            Cabin verification & manifest security checkpoints
          </p>
        </div>
      </div>

      {/* Live State Data Manifest */}
      <div className="mb-5 rounded border border-neutral-800 bg-[#0f172a]/70 p-4 font-mono space-y-2.5">
        <div className="flex justify-between items-center text-[10px] text-neutral-500 uppercase tracking-wider pb-1 border-b border-neutral-800">
          <span>Metadata Spec</span>
          <span>Current Asset Value</span>
        </div>
        <div className="flex justify-between text-[11px]">
          <span className="text-slate-400 flex items-center gap-1.5"><Layers className="h-3 w-3 text-neutral-500" /> Target Token</span>
          <span className="text-slate-200 truncate max-w-[180px]">{bookingId}</span>
        </div>
        <div className="flex justify-between text-[11px]">
          <span className="text-slate-400 flex items-center gap-1.5"><Clock className="h-3 w-3 text-neutral-500" /> Manifest Status</span>
          <span className={`font-bold uppercase ${
            booking?.status === 'checked_in' ? 'text-emerald-400' : 'text-amber-500'
          }`}>
            {booking?.status ?? 'confirmed'}
          </span>
        </div>
      </div>

      {/* Fault Indicator State Handling */}
      {errorMsg && (
        <div className="mb-5 flex items-start gap-2.5 rounded border border-red-900 bg-red-950/20 p-3 font-mono text-[11px] text-red-400">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-500" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Transaction Control Action */}
      <button
        onClick={handleCheckIn}
        disabled={isPending || booking?.status === 'checked_in'}
        className={`w-full rounded border font-mono text-xs font-bold uppercase tracking-widest py-3 flex items-center justify-center gap-2 transition-all duration-300 ${
          booking?.status === 'checked_in'
            ? 'border-neutral-800 bg-neutral-900/40 text-neutral-600 cursor-not-allowed'
            : 'border-emerald-600 bg-emerald-600/10 text-emerald-400 hover:bg-emerald-600/20'
        }`}
      >
        <UserCheck className="h-4 w-4" />
        {isPending ? 'Verifying Credentials...' : booking?.status === 'checked_in' ? 'Manifest Finalised' : 'Confirm Cabin Check-In'}
      </button>
    </div>
  );
}