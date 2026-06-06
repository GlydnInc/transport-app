// src/components/booking/RiderDashboard.tsx
'use client';

import { useState, useTransition } from 'react';
import {
  computeFare,
  type VehicleClass,
  type ServiceMode,
} from '@/lib/pricingEngine';
import { Car, Landmark, Armchair, HelpCircle } from 'lucide-react';

// ─── PROPS ────────────────────────────────────────────────────────────────────

interface RiderDashboardProps {
  userId: string;
  onConfirmBooking?: (data: {
    vehicleClass: VehicleClass;
    serviceMode:  ServiceMode;
    cabinSlot:    string;
    fareKobo:     number;
  }) => Promise<void>;
}

// ─── CLASS CONFIGURATION ──────────────────────────────────────────────────────
// Maps canonical VehicleClass + ServiceMode pairs to display metadata.
// Base fares are indicative estimates only — actual fare computed via computeFare.

interface ClassConfig {
  vehicleClass: VehicleClass;
  serviceMode:  ServiceMode;
  label:        string;
  desc:         string;
}

const CLASS_CONFIGS: ClassConfig[] = [
  {
    vehicleClass: 'ECONOMY_B',
    serviceMode:  'SHARE',
    label:        'Economy — Share',
    desc:         'Shared cabin across the Corridor. Most affordable.',
  },
  {
    vehicleClass: 'BUSINESS_B',
    serviceMode:  'SHARE',
    label:        'Business — Share',
    desc:         'Premium shared cabin with executive comfort.',
  },
  {
    vehicleClass: 'FIRST_A_PLUS',
    serviceMode:  'CHARTER',
    label:        'First Class A+ — Charter',
    desc:         'Exclusive cabin, absolute priority on The Grid.',
  },
];

// ─── CABIN SLOTS ──────────────────────────────────────────────────────────────
// Sedan cabin vocabulary: Cabin 1 (front), Cabin 2 (rear-left), Cabin 3 (rear-right).

const CABIN_SLOTS: { id: string; label: string }[] = [
  { id: 'cabin_1', label: 'Cabin 1 — Front'       },
  { id: 'cabin_2', label: 'Cabin 2 — Rear Left'    },
  { id: 'cabin_3', label: 'Cabin 3 — Rear Right'   },
  { id: 'cabin_1a', label: 'Cabin 1A — MPV Front'  },
];

// ─── FARE ESTIMATE ────────────────────────────────────────────────────────────
// Uses a representative 12 km Lagos intra-city corridor for the preview estimate.
// Actual fare is computed at booking confirmation via processBooking.

const DEMO_DISTANCE_KM   = 12;
const DEMO_DURATION_MIN  = 28;

function getEstimatedFareKobo(vehicleClass: VehicleClass, serviceMode: ServiceMode): number {
  try {
    const now        = new Date();
    const departure  = new Date(now.getTime() + 2 * 60 * 60 * 1000); // 2hrs from now
    const result = computeFare({
      vehicleClass,
      serviceMode,
      distanceKm:          DEMO_DISTANCE_KM,
      estimatedDurationMin: DEMO_DURATION_MIN,
      departureAt:         departure,
      bookingAt:           now,
      riderBadge:          'none',
      cliqqueMemberCount:  0,
    });
    return result.grandTotalKobo;
  } catch {
    // Incompatible combination (e.g. FIRST_A_PLUS + SHARE has null rate) — return 0
    return 0;
  }
}

function formatNaira(kobo: number): string {
  return (kobo / 100).toLocaleString('en-NG', { minimumFractionDigits: 2 });
}

// ─── COMPONENT ────────────────────────────────────────────────────────────────

export default function RiderDashboard({ userId, onConfirmBooking }: RiderDashboardProps): JSX.Element {
  void userId;

  const [selectedClassIdx, setSelectedClassIdx] = useState<number>(0);
  const [selectedCabin,    setSelectedCabin]    = useState<string>('cabin_2');
  const [isPending,        startTransition]     = useTransition();

  const activeConfig  = CLASS_CONFIGS[selectedClassIdx] ?? CLASS_CONFIGS[0];
  const estimatedFare = getEstimatedFareKobo(activeConfig.vehicleClass, activeConfig.serviceMode);

  function handleBookingSubmit(): void {
    if (!onConfirmBooking) return;
    startTransition(async () => {
      try {
        await onConfirmBooking({
          vehicleClass: activeConfig.vehicleClass,
          serviceMode:  activeConfig.serviceMode,
          cabinSlot:    selectedCabin,
          fareKobo:     estimatedFare,
        });
      } catch (err) {
        console.error('Cruise reservation rejected:', err);
      }
    });
  }

  return (
    <div className="w-full max-w-xl rounded-xl border border-neutral-800 bg-[#090d16] p-6 shadow-2xl">

      {/* Header */}
      <div className="mb-6 flex items-center gap-3 border-b border-neutral-800 pb-4">
        <Car className="h-5 w-5 text-amber-500" />
        <div>
          <h2 className="font-mono text-sm font-bold uppercase tracking-widest text-slate-100">
            Reserve a Cruise
          </h2>
          <p className="font-mono text-[11px] text-slate-400">
            Select your class and cabin for this Corridor
          </p>
        </div>
      </div>

      {/* Class Selection */}
      <div className="mb-5 space-y-2">
        <label className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-widest text-slate-400">
          <Landmark className="h-3.5 w-3.5 text-neutral-500" />
          Service Class
        </label>
        <div className="grid grid-cols-1 gap-2.5">
          {CLASS_CONFIGS.map((c, idx) => (
            <button
              key={`${c.vehicleClass}-${c.serviceMode}`}
              type="button"
              onClick={() => setSelectedClassIdx(idx)}
              className={`flex flex-col items-start rounded border p-3 text-left transition-all duration-200 ${
                selectedClassIdx === idx
                  ? 'border-amber-500/70 bg-amber-950/10'
                  : 'border-neutral-800 bg-[#0f172a]/60 hover:border-neutral-700'
              }`}
            >
              <div className="flex w-full items-center justify-between">
                <span className="font-mono text-xs font-bold text-slate-200">{c.label}</span>
                <span className="font-mono text-[10px] uppercase tracking-wider text-neutral-500">
                  {c.vehicleClass}
                </span>
              </div>
              <span className="mt-1 font-mono text-[11px] text-slate-400">{c.desc}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Cabin Assignment */}
      <div className="mb-6 space-y-2">
        <label className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-widest text-slate-400">
          <Armchair className="h-3.5 w-3.5 text-neutral-500" />
          Cabin Assignment
        </label>
        <div className="grid grid-cols-2 gap-2">
          {CABIN_SLOTS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSelectedCabin(s.id)}
              className={`rounded border px-3 py-2.5 text-left font-mono text-[11px] transition-all duration-200 ${
                selectedCabin === s.id
                  ? 'border-amber-500 bg-amber-950/20 font-bold text-amber-400'
                  : 'border-neutral-800 bg-[#0f172a]/40 text-slate-400 hover:border-neutral-700'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Fare Summary */}
      <div className="mb-6 rounded border border-neutral-800 bg-[#0f172a] p-4 font-mono">
        <div className="flex items-center justify-between border-b border-neutral-800/60 pb-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Fare Estimate
          </span>
          <HelpCircle className="h-3.5 w-3.5 text-neutral-600" />
        </div>
        <div className="py-3 text-[11px] leading-relaxed text-slate-400">
          {estimatedFare > 0
            ? `Estimated for a ${DEMO_DISTANCE_KM} km Corridor · ${DEMO_DURATION_MIN} min · ${activeConfig.serviceMode} service. Final fare confirmed at Boarding.`
            : `This class and service combination is not available on The Grid. Please select another.`
          }
        </div>
        <div className="flex items-baseline justify-between border-t border-neutral-800/60 pt-2">
          <span className="text-[10px] uppercase tracking-wider text-slate-400">
            Estimated Fare
          </span>
          <span className="text-sm font-bold text-amber-400">
            {estimatedFare > 0 ? `₦${formatNaira(estimatedFare)}` : '—'}
          </span>
        </div>
      </div>

      {/* Reserve CTA */}
      <button
        type="button"
        onClick={handleBookingSubmit}
        disabled={isPending || estimatedFare === 0 || !onConfirmBooking}
        className="w-full rounded border border-amber-600 bg-amber-600/10 py-3 font-mono text-xs font-bold uppercase tracking-widest text-amber-400 transition-all duration-300 hover:bg-amber-600/20 disabled:opacity-40 disabled:cursor-not-allowed"
      >
        {isPending ? 'Processing…' : 'Reserve a Cruise'}
      </button>

    </div>
  );
}