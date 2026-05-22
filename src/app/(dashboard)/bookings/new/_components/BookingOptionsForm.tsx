'use client';

import { useState } from 'react';
import type { RouteRecord } from '@/lib/booking-engine';

export type SeatClassLiteral   = any;
export type TripTypeLiteral    = any;
export type LuggageTierLiteral = any;

const SEAT_CLASSES = [
  { value: 'ECONOMY',  label: 'Economy',      note: 'Standard comfort' },
  { value: 'BUSINESS', label: 'Business',     note: 'Extra legroom'    },
  { value: 'FIRST',    label: 'First Class',  note: 'Premium seating'  },
];

const TRIP_TYPES = [
  { value: 'ONE_WAY',    label: 'One Way'    },
  { value: 'ROUND_TRIP', label: 'Round Trip' },
];

const LUGGAGE_TIERS = [
  { value: 'NONE',    label: 'No Luggage',   note: 'Included' },
  { value: 'CABIN',   bg: 'Cabin Bag',       note: '+₦150'    },
  { value: 'CHECKED', label: 'Checked Bag',  note: '+₦350'    },
  { value: 'EXTRA',   label: 'Extra Bag',    note: '+₦550'    },
];

interface Props {
  route: RouteRecord;
  onConfirm: (
    seatClass: any,
    tripType: any,
    luggageTier: any,
    passengerCount: number
  ) => void;
  onBack: () => void;
}

function OptionButton({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-lg border p-3 text-left text-sm transition-all outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
        selected
          ? 'border-amber-500 bg-amber-500/10 text-amber-500'
          : 'border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700 hover:bg-slate-900/80'
      }`}
    >
      {children}
    </button>
  );
}

export default function BookingOptionsForm({ route, onConfirm, onBack }: Props) {
  const [seatClass, setSeatClass] = useState<any>('ECONOMY');
  const [tripType, setTripType] = useState<any>('ONE_WAY');
  const [luggageTier, setLuggageTier] = useState<any>('NONE');
  const [passengerCount, setPassengerCount] = useState(1);

  return (
    <div className="space-y-6 max-w-xl mx-auto">
      <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
        <div className="flex items-center justify-between">
          <p className="text-base font-medium text-slate-100">
            {route.origin} <span className="text-slate-500 mx-1">→</span> {route.destination}
          </p>
          <span className="text-xs font-semibold px-2 py-0.5 bg-slate-800 text-slate-400 rounded-full">
            {route.available_seats} left
          </span>
        </div>
        <div className="flex gap-3 text-xs text-slate-400 mt-2 border-t border-slate-800/60 pt-2">
          <span>{route.distance_km} km</span>
          <span className="text-slate-700">•</span>
          <span>~{route.estimated_duration_min} mins</span>
        </div>
      </div>

      <fieldset className="space-y-2.5">
        <legend className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Seat Class
        </legend>
        <div className="grid grid-cols-3 gap-2">
          {SEAT_CLASSES.map(({ value, label, note }) => (
            <OptionButton
              key={value}
              selected={seatClass === value}
              onClick={() => setSeatClass(value)}
            >
              <span className="block font-medium tracking-tight">{label}</span>
              <span className="block text-xs text-slate-500 mt-0.5">{note}</span>
            </OptionButton>
          ))}
        </div>
      </fieldset>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <fieldset className="space-y-2.5">
          <legend className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Trip Type
          </legend>
          <div className="grid grid-cols-2 gap-2">
            {TRIP_TYPES.map(({ value, label }) => (
              <OptionButton
                key={value}
                selected={tripType === value}
                onClick={() => setTripType(value)}
              >
                <span className="block font-medium tracking-tight">{label}</span>
              </OptionButton>
            ))}
          </div>
        </fieldset>

        <div className="space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Passengers
          </p>
          <div className="flex items-center h-[46px] bg-slate-900 border border-slate-800 rounded-lg px-2 w-fit">
            <button
              type="button"
              disabled={passengerCount <= 1}
              onClick={() => setPassengerCount((n) => Math.max(1, n - 1))}
              className="w-8 h-8 rounded-md text-slate-400 font-medium hover:bg-slate-800 hover:text-slate-200 transition-colors disabled:opacity-30 disabled:pointer-events-none"
            >
              −
            </button>
            <span className="text-sm font-semibold text-slate-200 w-10 text-center font-mono">
              {passengerCount}
            </span>
            <button
              type="button"
              disabled={passengerCount >= Math.min(route.available_seats, 10)}
              onClick={() => setPassengerCount((n) => Math.min(route.available_seats, 10, n + 1))}
              className="w-8 h-8 rounded-md text-slate-400 font-medium hover:bg-slate-800 hover:text-slate-200 transition-colors disabled:opacity-30 disabled:pointer-events-none"
            >
              +
            </button>
          </div>
        </div>
      </div>

      <fieldset className="space-y-2.5">
        <legend className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Luggage Option
        </legend>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {LUGGAGE_TIERS.map(({ value, label, note, bg }) => (
            <OptionButton
              key={value}
              selected={luggageTier === value}
              onClick={() => setLuggageTier(value)}
            >
              <span className="block font-medium tracking-tight text-xs sm:text-sm">{label || bg}</span>
              <span className="block text-xs text-slate-500 mt-0.5">{note}</span>
            </OptionButton>
          ))}
        </div>
      </fieldset>

      <div className="flex gap-3 pt-4 border-t border-slate-800/80">
        <button
          type="button"
          onClick={onBack}
          className="flex-1 rounded-lg border border-slate-800 bg-transparent px-4 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-900 hover:text-slate-100 transition-colors"
        >
          Back to Routes
        </button>
        <button
          type="button"
          onClick={() => onConfirm(seatClass, tripType, luggageTier, passengerCount)}
          className="flex-1 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-500 transition-colors focus-visible:ring-2 focus-visible:ring-emerald-500 outline-none"
        >
          Review Fare
        </button>
      </div>
    </div>
  );
}
