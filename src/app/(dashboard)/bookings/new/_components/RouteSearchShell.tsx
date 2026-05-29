'use client';

import { useState } from 'react';
import type { RouteRecord } from '@/lib/booking-engine';

// ---------------------------------------------------------------------------
// Domain type declarations — string-union enumerations mapped cleanly inline
// ---------------------------------------------------------------------------
export const SeatClass = {
  ECONOMY: 'economy',
  BUSINESS: 'business',
  FIRST: 'first',
  PREMIUM_ECONOMY: 'premium_economy',
} as const;
export type SeatClass = (typeof SeatClass)[keyof typeof SeatClass];

export const TripType = {
  ONE_WAY: 'one_way',
  ROUND_TRIP: 'round_trip',
  MULTI_CITY: 'multi_city',
} as const;
export type TripType = (typeof TripType)[keyof typeof TripType];

export const LuggageTier = {
  NONE: 'none',
  CABIN: 'cabin',
  CHECKED: 'checked',
  EXTRA: 'extra',
} as const;
export type LuggageTier = (typeof LuggageTier)[keyof typeof LuggageTier];

import RouteSelector from './RouteSelector';
import BookingOptionsForm from './BookingOptionsForm';
import FareSummary from './FareSummary';

export interface BookingDraft {
  route: RouteRecord;
  seatClass: SeatClass;
  tripType: TripType;
  luggageTier: LuggageTier;
  passengerCount: number;
}

type Step = 'route' | 'options' | 'summary';

export default function RouteSearchShell({
  routes,
  userId,
}: {
  routes: RouteRecord[];
  userId: string;
}) {
  const [step, setStep] = useState<Step>('route');
  const [draft, setDraft] = useState<Partial<BookingDraft>>({});

  function handleRouteSelect(route: RouteRecord) {
    setDraft({ route });
    setStep('options');
  }

  function handleOptionsConfirm(
    seatClass: SeatClass,
    tripType: TripType,
    luggageTier: LuggageTier,
    passengerCount: number
  ) {
    setDraft((d) => ({ ...d, seatClass, tripType, luggageTier, passengerCount }));
    setStep('summary');
  }

  function handleBack() {
    setStep((s) => (s === 'summary' ? 'options' : 'route'));
  }

  return (
    <div className="space-y-4">
      {/* Step indicator */}
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        {(['route', 'options', 'summary'] as Step[]).map((s, i) => (
          <span
            key={s}
            className={`capitalize ${step === s ? 'text-primary font-semibold' : ''}`}
          >
            {i + 1}. {s}
            {i < 2 && <span className="ml-2">›</span>}
          </span>
        ))}
      </div>

      {step === 'route' && (
        <RouteSelector routes={routes} onSelect={handleRouteSelect} />
      )}

      {step === 'options' && draft.route && (
        <BookingOptionsForm
          route={draft.route}
          onConfirm={handleOptionsConfirm}
          onBack={handleBack}
        />
      )}

      {step === 'summary' && (draft as BookingDraft).route && (
        <FareSummary
          draft={draft as BookingDraft}
          userId={userId}
          onBack={handleBack}
        />
      )}
    </div>
  );
}