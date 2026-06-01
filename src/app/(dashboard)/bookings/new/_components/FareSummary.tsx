'use client';

import React from 'react';
import { formatKoboAsNaira } from '@/lib/pricingEngine';
import { Receipt, Zap, Clock, MapPin, Users, Tag, ShieldCheck } from 'lucide-react';

export interface FareSummaryProps {
  baseFareKobo:     number;
  distanceFareKobo: number;
  timeFareKobo:     number;
  surgeAmountKobo:  number;
  platformFeeKobo:  number;
  taxAmountKobo:    number;
  discountKobo:     number;
  totalFareKobo:    number;
  isPeak:           boolean;
  distanceKm:       number;
  durationSec:      number;
  seatsBooked:      number;
  rideClass:        'BUS' | 'CAR';
  category:         'SHARED' | 'CHARTER';
}

function Row({
  label,
  value,
  accent,
  icon,
}: {
  label: string;
  value: string;
  accent?: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between py-1.5 border-b border-neutral-800/50 last:border-0">
      <span className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-widest text-slate-400">
        {icon}
        {label}
      </span>
      <span className={`font-mono text-xs font-semibold ${accent ?? 'text-slate-200'}`}>
        {value}
      </span>
    </div>
  );
}

export default function FareSummary({
  baseFareKobo,
  distanceFareKobo,
  timeFareKobo,
  surgeAmountKobo,
  platformFeeKobo,
  taxAmountKobo,
  discountKobo,
  totalFareKobo,
  isPeak,
  distanceKm,
  durationSec,
  seatsBooked,
  rideClass,
  category,
}: FareSummaryProps) {
  const durationMin = Math.ceil(durationSec / 60);

  return (
    <div className="w-full rounded-xl border border-neutral-800 bg-[#090d16] p-5 shadow-2xl">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between border-b border-neutral-800 pb-3">
        <div className="flex items-center gap-2">
          <Receipt className="h-4 w-4 text-amber-500" />
          <h3 className="font-mono text-sm font-bold uppercase tracking-widest text-slate-100">
            Fare Breakdown
          </h3>
        </div>
        <div className="flex items-center gap-2">
          {isPeak && (
            <span className="flex items-center gap-1 rounded border border-amber-600/40 bg-amber-900/20 px-2 py-0.5 font-mono text-[9px] uppercase tracking-widest text-amber-400">
              <Zap className="h-2.5 w-2.5" /> Peak
            </span>
          )}
          <span className="rounded border border-neutral-700 bg-neutral-800/40 px-2 py-0.5 font-mono text-[9px] uppercase tracking-widest text-slate-400">
            {rideClass}
          </span>
          <span className="rounded border border-neutral-700 bg-neutral-800/40 px-2 py-0.5 font-mono text-[9px] uppercase tracking-widest text-slate-400">
            {category}
          </span>
        </div>
      </div>

      {/* Trip Metadata */}
      <div className="mb-4 grid grid-cols-3 gap-2">
        <div className="rounded border border-neutral-800 bg-[#0f172a]/60 p-2 text-center">
          <MapPin className="mx-auto mb-0.5 h-3 w-3 text-neutral-500" />
          <p className="font-mono text-[10px] text-neutral-500 uppercase tracking-widest">Distance</p>
          <p className="font-mono text-xs font-bold text-slate-200">{distanceKm.toFixed(1)} km</p>
        </div>
        <div className="rounded border border-neutral-800 bg-[#0f172a]/60 p-2 text-center">
          <Clock className="mx-auto mb-0.5 h-3 w-3 text-neutral-500" />
          <p className="font-mono text-[10px] text-neutral-500 uppercase tracking-widest">Duration</p>
          <p className="font-mono text-xs font-bold text-slate-200">{durationMin} min</p>
        </div>
        <div className="rounded border border-neutral-800 bg-[#0f172a]/60 p-2 text-center">
          <Users className="mx-auto mb-0.5 h-3 w-3 text-neutral-500" />
          <p className="font-mono text-[10px] text-neutral-500 uppercase tracking-widest">Seats</p>
          <p className="font-mono text-xs font-bold text-slate-200">{seatsBooked}</p>
        </div>
      </div>

      {/* Fare Rows */}
      <div className="mb-4 space-y-0">
        <Row label="Base Fare"     value={formatKoboAsNaira(baseFareKobo)}     icon={<Receipt className="h-3 w-3" />} />
        <Row label="Distance Fare" value={formatKoboAsNaira(distanceFareKobo)} icon={<MapPin className="h-3 w-3" />} />
        <Row label="Time Fare"     value={formatKoboAsNaira(timeFareKobo)}     icon={<Clock className="h-3 w-3" />} />
        {surgeAmountKobo > 0 && (
          <Row label="Surge Premium" value={formatKoboAsNaira(surgeAmountKobo)} accent="text-amber-400" icon={<Zap className="h-3 w-3" />} />
        )}
        <Row label="Platform Fee"  value={formatKoboAsNaira(platformFeeKobo)}  icon={<ShieldCheck className="h-3 w-3" />} />
        <Row label="Tax (VAT)"     value={formatKoboAsNaira(taxAmountKobo)}    icon={<Receipt className="h-3 w-3" />} />
        {discountKobo > 0 && (
          <Row label="Discount" value={`-${formatKoboAsNaira(discountKobo)}`} accent="text-green-400" icon={<Tag className="h-3 w-3" />} />
        )}
      </div>

      {/* Total */}
      <div className="flex items-center justify-between rounded border border-amber-600/30 bg-amber-900/10 px-4 py-3">
        <span className="font-mono text-xs font-bold uppercase tracking-widest text-slate-300">
          Total Payable
        </span>
        <span className="font-mono text-lg font-black text-amber-400">
          {formatKoboAsNaira(totalFareKobo)}
        </span>
      </div>

      {/* Kobo integer disclosure */}
      <p className="mt-2 text-center font-mono text-[9px] uppercase tracking-widest text-neutral-600">
        All values computed and stored in Kobo integers
      </p>
    </div>
  );
}