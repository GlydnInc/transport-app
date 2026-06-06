'use client';

import React, { useState, useTransition } from 'react';
import { processBooking } from '@/app/actions/processBooking';
import type { BookingSubCategory } from '@/lib/bookingTypes';
import type { VehicleClass } from '@/lib/pricingEngine';

// ─── RouteRecord ──────────────────────────────────────────────────────────────
export interface RouteRecord {
  id:                   string;
  origin_label:         string;
  origin_lat:           number;
  origin_lng:           number;
  destination_label:    string;
  destination_lat:      number;
  destination_lng:      number;
  distance_km:          number;
  duration_sec:         number;
  polyline:             string;
  available_classes:    VehicleClass[];
  available_categories: BookingSubCategory[];
}

export interface RouteSearchShellProps {
  routes: RouteRecord[];
  userId: string;
}

// ─── Service sub-category display metadata ────────────────────────────────────
// "Share First" collapses SHARE_FIRST_PLUS / SHARE_FIRST_MINUS under one label.
type DisplayCategory =
  | 'CHARTER'
  | 'SHARE_ECONOMY_A'
  | 'SHARE_ECONOMY_B'
  | 'SHARE_BUSINESS_A'
  | 'SHARE_BUSINESS_B'
  | 'SHARE_FIRST'; // UI-only collapsed label

const SERVICE_DISPLAY_META: Record<DisplayCategory, { label: string; description: string; color: string }> = {
  CHARTER:          { label: 'Charter',          description: 'Exclusive Cruise — full privacy',                color: 'text-sky-400'     },
  SHARE_ECONOMY_A:  { label: 'Share Economy A',  description: 'Shared Cruise — Economy A class',               color: 'text-emerald-400' },
  SHARE_ECONOMY_B:  { label: 'Share Economy B',  description: 'Shared Cruise — Economy B class',               color: 'text-emerald-500' },
  SHARE_BUSINESS_A: { label: 'Share Business A', description: 'Shared Cruise — Business A cabin',              color: 'text-amber-400'   },
  SHARE_BUSINESS_B: { label: 'Share Business B', description: 'Shared Cruise — Business B cabin',              color: 'text-amber-500'   },
  SHARE_FIRST:      { label: 'Share First',       description: 'First Class shared Cruise — select tier below', color: 'text-violet-400'  },
};

const SHARE_FIRST_SUB_META: Record<'SHARE_FIRST_PLUS' | 'SHARE_FIRST_MINUS', { label: string; description: string }> = {
  SHARE_FIRST_PLUS:  { label: 'First Class A+', description: 'Premium First — executive comfort' },
  SHARE_FIRST_MINUS: { label: 'First Class A−', description: 'First Class entry — elevated comfort' },
};

const VEHICLE_CLASS_LABELS: Record<VehicleClass, string> = {
  ECONOMY_B:     'Economy B',
  ECONOMY_A:     'Economy A',
  BUSINESS_B:    'Business B',
  BUSINESS_A:    'Business A',
  FIRST_A_MINUS: 'First Class A−',
  FIRST_A_PLUS:  'First Class A+',
  PREMIUM:       'Premium',
};

// Derive the set of DisplayCategory values from a list of BookingSubCategory
function toDisplayCategories(subs: BookingSubCategory[]): DisplayCategory[] {
  const set = new Set<DisplayCategory>();
  for (const s of subs) {
    if (s === 'CHARTER')           set.add('CHARTER');
    else if (s === 'SHARE_ECONOMY_A')  set.add('SHARE_ECONOMY_A');
    else if (s === 'SHARE_ECONOMY_B')  set.add('SHARE_ECONOMY_B');
    else if (s === 'SHARE_BUSINESS_A') set.add('SHARE_BUSINESS_A');
    else if (s === 'SHARE_BUSINESS_B') set.add('SHARE_BUSINESS_B');
    else if (s === 'SHARE_FIRST_PLUS' || s === 'SHARE_FIRST_MINUS') set.add('SHARE_FIRST');
  }
  return Array.from(set);
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function RouteSearchShell({ routes, userId }: RouteSearchShellProps) {
  void userId;

  const [selectedRouteId,      setSelectedRouteId]      = useState<string>('');
  const [selectedDisplay,      setSelectedDisplay]      = useState<DisplayCategory | ''>('');
  const [selectedFirstSub,     setSelectedFirstSub]     = useState<'SHARE_FIRST_PLUS' | 'SHARE_FIRST_MINUS' | ''>('');
  const [selectedClass,        setSelectedClass]        = useState<VehicleClass | ''>('');
  const [passengerCount,       setPassengerCount]       = useState<number>(1);
  const [scheduledAt,          setScheduledAt]          = useState<string>('');

  const [formError,  setFormError]  = useState<string>('');
  const [successMsg, setSuccessMsg] = useState<string>('');
  const [isPending,  startTransition] = useTransition();

  const selectedRoute = routes.find((r) => r.id === selectedRouteId) ?? null;

  const displayCategories: DisplayCategory[] = selectedRoute
    ? toDisplayCategories(selectedRoute.available_categories)
    : [];

  const availableClasses: VehicleClass[] = selectedRoute && selectedDisplay
    ? selectedRoute.available_classes
    : [];

  function handleRouteChange(id: string): void {
    setSelectedRouteId(id);
    setSelectedDisplay('');
    setSelectedFirstSub('');
    setSelectedClass('');
    setFormError('');
    setSuccessMsg('');
  }

  function handleDisplayCategoryChange(cat: DisplayCategory): void {
    setSelectedDisplay(cat);
    setSelectedFirstSub('');
    setSelectedClass('');
    setFormError('');
    setSuccessMsg('');
  }

  // Resolve the actual BookingSubCategory from UI selections
  function resolveSubCategory(): BookingSubCategory | null {
    if (!selectedDisplay) return null;
    if (selectedDisplay === 'SHARE_FIRST') {
      if (!selectedFirstSub) return null;
      return selectedFirstSub;
    }
    return selectedDisplay as BookingSubCategory;
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>): void {
    e.preventDefault();
    setFormError('');
    setSuccessMsg('');

    if (!selectedRouteId)  { setFormError('Please select a Corridor.');          return; }
    if (!selectedDisplay)  { setFormError('Please select a service type.');       return; }
    if (selectedDisplay === 'SHARE_FIRST' && !selectedFirstSub) {
      setFormError('Please select First Class A+ or A−.');
      return;
    }
    if (!selectedClass)    { setFormError('Please select a cabin class.');        return; }
    if (!scheduledAt)      { setFormError('Please select a departure time.');     return; }

    const departureDate = new Date(scheduledAt);
    if (isNaN(departureDate.getTime())) { setFormError('Invalid departure time.'); return; }
    if (departureDate < new Date())     { setFormError('Departure must be in the future.'); return; }
    if (!selectedRoute) { setFormError('Route no longer available. Please refresh.'); return; }

    const subCategory = resolveSubCategory();
    if (!subCategory) { setFormError('Please complete your service selection.'); return; }

    startTransition(async () => {
      const result = await processBooking({
        routeId:             selectedRoute.id,
        origin_address:      selectedRoute.origin_label,
        origin_lat:          selectedRoute.origin_lat,
        origin_lng:          selectedRoute.origin_lng,
        destination_address: selectedRoute.destination_label,
        destination_lat:     selectedRoute.destination_lat,
        destination_lng:     selectedRoute.destination_lng,
        vehicleClass:        selectedClass as VehicleClass,
        serviceSubCategory:  subCategory,
        passengerCount,
        scheduled_at:        departureDate.toISOString(),
        is_priority:         false,
        distanceM:           Math.round(selectedRoute.distance_km * 1000),
        durationSec:         selectedRoute.duration_sec,
      });

      if (!result.success) {
        setFormError(result.error ?? 'Booking failed. Please try again.');
        return;
      }
      if (result.checkoutUrl) {
        window.location.href = result.checkoutUrl;
        return;
      }
      setSuccessMsg(
        `Cruise confirmed! Reference: ${result.bookingId?.slice(0, 8).toUpperCase()}`
      );
    });
  }

  return (
    <div className="space-y-8">

      {/* ── Corridor (Route) Selection ───────────────────────────────────── */}
      <section className="rounded-xl border border-slate-800 bg-[#0f172a]/60 backdrop-blur-sm p-6 space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-widest text-amber-500">
          Select Corridor
        </h2>
        {routes.length === 0 ? (
          <p className="text-slate-400 text-sm">No corridors currently available.</p>
        ) : (
          <div className="grid gap-3">
            {routes.map((route) => (
              <button
                key={route.id}
                type="button"
                onClick={() => handleRouteChange(route.id)}
                className={`w-full text-left rounded-lg border px-4 py-3 transition-all ${
                  selectedRouteId === route.id
                    ? 'border-amber-500 bg-amber-500/10'
                    : 'border-slate-700 bg-[#131926] hover:border-slate-500'
                }`}
              >
                <p className="text-sm font-semibold text-slate-200">
                  {route.origin_label} → {route.destination_label}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {route.distance_km.toFixed(1)} km · est. {Math.round(route.duration_sec / 60)} min
                </p>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* ── Service Type ─────────────────────────────────────────────────── */}
      {selectedRoute && (
        <section className="rounded-xl border border-slate-800 bg-[#0f172a]/60 backdrop-blur-sm p-6 space-y-4">
          <h2 className="text-sm font-semibold uppercase tracking-widest text-amber-500">
            Service Type
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {displayCategories.map((cat) => {
              const meta = SERVICE_DISPLAY_META[cat];
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleDisplayCategoryChange(cat)}
                  className={`rounded-lg border px-3 py-3 text-left transition-all ${
                    selectedDisplay === cat
                      ? 'border-amber-500 bg-amber-500/10'
                      : 'border-slate-700 bg-[#131926] hover:border-slate-600'
                  }`}
                >
                  <p className={`text-xs font-bold uppercase tracking-wider ${meta.color}`}>
                    {meta.label}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5 leading-snug">
                    {meta.description}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Share First sub-options — shown only when SHARE_FIRST selected */}
          {selectedDisplay === 'SHARE_FIRST' && (
            <div className="mt-4 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Select First Class Tier
              </p>
              <div className="grid grid-cols-2 gap-3">
                {(Object.keys(SHARE_FIRST_SUB_META) as Array<'SHARE_FIRST_PLUS' | 'SHARE_FIRST_MINUS'>).map((key) => {
                  const sub = SHARE_FIRST_SUB_META[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSelectedFirstSub(key)}
                      className={`rounded-lg border px-3 py-3 text-left transition-all ${
                        selectedFirstSub === key
                          ? 'border-amber-500 bg-amber-500/10'
                          : 'border-slate-700 bg-[#131926] hover:border-slate-600'
                      }`}
                    >
                      <p className="text-xs font-bold text-violet-400 uppercase tracking-wider">
                        {sub.label}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">{sub.description}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      )}

      {/* ── Cabin Class ──────────────────────────────────────────────────── */}
      {selectedRoute && selectedDisplay && (selectedDisplay !== 'SHARE_FIRST' || selectedFirstSub) && (
        <section className="rounded-xl border border-slate-800 bg-[#0f172a]/60 backdrop-blur-sm p-6 space-y-4">
          <h2 className="text-sm font-semibold uppercase tracking-widest text-amber-500">
            Cabin Class
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {availableClasses.map((cls) => (
              <button
                key={cls}
                type="button"
                onClick={() => setSelectedClass(cls)}
                className={`rounded-lg border px-3 py-3 text-left transition-all ${
                  selectedClass === cls
                    ? 'border-amber-500 bg-amber-500/10'
                    : 'border-slate-700 bg-[#131926] hover:border-slate-600'
                }`}
              >
                <p className="text-xs font-semibold text-slate-300">
                  {VEHICLE_CLASS_LABELS[cls]}
                </p>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* ── Trip Details Form ─────────────────────────────────────────────── */}
      {selectedRoute && selectedDisplay && selectedClass &&
       (selectedDisplay !== 'SHARE_FIRST' || selectedFirstSub) && (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-slate-800 bg-[#0f172a]/60 backdrop-blur-sm p-6 space-y-5"
        >
          <h2 className="text-sm font-semibold uppercase tracking-widest text-amber-500">
            Cruise Details
          </h2>

          {/* Passenger Count */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Boarding Count
            </label>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setPassengerCount((n) => Math.max(1, n - 1))}
                className="w-8 h-8 rounded-full border border-slate-700 bg-[#131926] text-slate-300 font-bold text-lg hover:border-amber-500 transition-colors"
              >
                −
              </button>
              <span className="text-slate-200 font-semibold w-6 text-center">{passengerCount}</span>
              <button
                type="button"
                onClick={() => setPassengerCount((n) => Math.min(6, n + 1))}
                className="w-8 h-8 rounded-full border border-slate-700 bg-[#131926] text-slate-300 font-bold text-lg hover:border-amber-500 transition-colors"
              >
                +
              </button>
            </div>
          </div>

          {/* Departure */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Scheduled Departure
            </label>
            <input
              type="datetime-local"
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
              min={new Date().toISOString().slice(0, 16)}
              className="w-full rounded-lg border border-slate-700 bg-[#131926] px-3 py-2 text-sm text-slate-200 focus:border-amber-500 focus:outline-none"
            />
          </div>

          {formError && (
            <p className="text-xs font-medium text-red-400 border border-red-900/40 bg-red-950/20 rounded-lg px-3 py-2">
              {formError}
            </p>
          )}
          {successMsg && (
            <p className="text-xs font-medium text-emerald-400 border border-emerald-900/40 bg-emerald-950/20 rounded-lg px-3 py-2">
              {successMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={isPending}
            className="w-full rounded-lg bg-amber-500 px-4 py-3 text-sm font-bold text-[#090d16] uppercase tracking-widest hover:bg-amber-400 active:bg-amber-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isPending ? 'Processing Cruise…' : 'Confirm Cruise'}
          </button>
        </form>
      )}

    </div>
  );
}