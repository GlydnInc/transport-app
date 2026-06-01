// src/app/(dashboard)/bookings/new/_components/RouteSearchShell.tsx
'use client';

import React, { useState, useTransition } from 'react';
import { processBooking } from '@/app/actions/processBooking';
import type { ServiceCategory, VehicleClass } from '@/lib/pricingEngine';

// ─── RouteRecord: canonical interface — imported by page.tsx from this file ───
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
  available_categories: ServiceCategory[];
}

// ─── Props interface — must exactly match what page.tsx passes ────────────────
export interface RouteSearchShellProps {
  routes: RouteRecord[];
  userId: string;
}

// ─── Service category display metadata ───────────────────────────────────────
const SERVICE_META: Record<ServiceCategory, { label: string; description: string; color: string }> = {
  SHARE:     { label: 'Share',     description: 'Share seats — most affordable',                color: 'text-emerald-400' },
  CHARTER:   { label: 'Charter',   description: 'Exclusive vehicle — full privacy',              color: 'text-sky-400'     },
  EXPRESS:   { label: 'Express',   description: 'Fast-lane dedicated service',                   color: 'text-amber-400'   },
  EXECUTIVE: { label: 'Executive', description: 'Premium cabin — business class comfort',        color: 'text-violet-400'  },
  TRAVEL:    { label: 'Travel',    description: 'Long-distance intercity routes',                color: 'text-rose-400'    },
  PRIORITY:  { label: 'Priority',  description: 'Emergency & urgency dispatch — HEV fleet only', color: 'text-red-400'    },
};

// ─── Vehicle class display labels ────────────────────────────────────────────
const VEHICLE_CLASS_LABELS: Record<VehicleClass, string> = {
  ECONOMY_B:     'Economy B',
  ECONOMY_A:     'Economy A',
  BUSINESS_B:    'Business B',
  BUSINESS_A:    'Business A',
  FIRST_A_MINUS: 'First Class A−',
  FIRST_A_PLUS:  'First Class A+',
  PREMIUM:       'Premium',
};

// ─── Component ────────────────────────────────────────────────────────────────

export default function RouteSearchShell({ routes, userId }: RouteSearchShellProps) {
  // Suppress unused — userId available for downstream auth checks
  void userId;

  const [selectedRouteId,  setSelectedRouteId]  = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<ServiceCategory | ''>('');
  const [selectedClass,    setSelectedClass]    = useState<VehicleClass | ''>('');
  const [passengerCount,   setPassengerCount]   = useState<number>(1);
  const [scheduledAt,      setScheduledAt]      = useState<string>('');
  const [isPriority,       setIsPriority]       = useState<boolean>(false);
  const [priorityReason,   setPriorityReason]   = useState<string>('');

  const [formError,  setFormError]  = useState<string>('');
  const [successMsg, setSuccessMsg] = useState<string>('');
  const [isPending,  startTransition] = useTransition();

  const selectedRoute = routes.find((r) => r.id === selectedRouteId) ?? null;

  function handleRouteChange(id: string): void {
    setSelectedRouteId(id);
    setSelectedCategory('');
    setSelectedClass('');
    setIsPriority(false);
    setFormError('');
    setSuccessMsg('');
  }

  function handleCategoryChange(cat: ServiceCategory): void {
    setSelectedCategory(cat);
    setIsPriority(cat === 'PRIORITY');
    setSelectedClass('');
    setFormError('');
    setSuccessMsg('');
  }

  const availableCategories: ServiceCategory[] = selectedRoute
    ? selectedRoute.available_categories
    : [];

  const availableClasses: VehicleClass[] = selectedRoute && selectedCategory
    ? selectedRoute.available_classes
    : [];

  function handleSubmit(e: React.FormEvent<HTMLFormElement>): void {
    e.preventDefault();
    setFormError('');
    setSuccessMsg('');

    if (!selectedRouteId)  { setFormError('Please select a route.');          return; }
    if (!selectedCategory) { setFormError('Please select a service type.');    return; }
    if (!selectedClass && selectedCategory !== 'PRIORITY') {
      setFormError('Please select a vehicle class.');
      return;
    }
    if (!scheduledAt) { setFormError('Please select a departure time.'); return; }
    if (isPriority && !priorityReason.trim()) {
      setFormError('Please provide a brief reason for the Priority request.');
      return;
    }

    const departureDate = new Date(scheduledAt);
    if (isNaN(departureDate.getTime())) {
      setFormError('Invalid departure date/time.');
      return;
    }
    if (departureDate < new Date()) {
      setFormError('Departure time must be in the future.');
      return;
    }

    if (!selectedRoute) {
      setFormError('Selected route is no longer available. Please refresh.');
      return;
    }

    startTransition(async () => {
      // Map category to the 'CHARTER' | 'SHARE' union ProcessBookingInput.category expects
      const categoryField: 'CHARTER' | 'SHARE' =
        selectedCategory === 'CHARTER' ? 'CHARTER' : 'SHARE';

      const result = await processBooking({
        // ── Route identity ──────────────────────────────────────────────
        routeId:             selectedRoute.id,
        // ── Geodetic origin fields (required by ProcessBookingInput) ────
        origin_address:      selectedRoute.origin_label,
        origin_lat:          selectedRoute.origin_lat,
        origin_lng:          selectedRoute.origin_lng,
        // ── Geodetic destination fields ─────────────────────────────────
        destination_address: selectedRoute.destination_label,
        destination_lat:     selectedRoute.destination_lat,
        destination_lng:     selectedRoute.destination_lng,
        // ── Service classification ──────────────────────────────────────
        vehicleClass:        selectedClass || 'BUSINESS_B',
        serviceCategory:     selectedCategory as ServiceCategory,
        category:            categoryField,
        // ── Trip parameters ─────────────────────────────────────────────
        passengerCount,
        scheduled_at:        departureDate.toISOString(),
        // ── Priority dispatch flags ─────────────────────────────────────
        is_priority:         isPriority,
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
        `Booking confirmed! Reference: ${result.bookingId?.slice(0, 8).toUpperCase()}`
      );
    });
  }

  return (
    <div className="space-y-8">

      {/* ── Route Selection ───────────────────────────────────────────────── */}
      <section className="rounded-xl border border-slate-800 bg-[#0f172a]/60 backdrop-blur-sm p-6 space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-widest text-amber-500">
          Select Route
        </h2>

        {routes.length === 0 ? (
          <p className="text-slate-400 text-sm">
            No routes are currently available. Please check back shortly.
          </p>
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

      {/* ── Service Category ──────────────────────────────────────────────── */}
      {selectedRoute && (
        <section className="rounded-xl border border-slate-800 bg-[#0f172a]/60 backdrop-blur-sm p-6 space-y-4">
          <h2 className="text-sm font-semibold uppercase tracking-widest text-amber-500">
            Service Type
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {availableCategories.map((cat) => {
              const meta = SERVICE_META[cat];
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleCategoryChange(cat)}
                  className={`rounded-lg border px-3 py-3 text-left transition-all ${
                    selectedCategory === cat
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
        </section>
      )}

      {/* ── Vehicle Class — hidden for PRIORITY (dispatch-assigned) ──────── */}
      {selectedRoute && selectedCategory && selectedCategory !== 'PRIORITY' && (
        <section className="rounded-xl border border-slate-800 bg-[#0f172a]/60 backdrop-blur-sm p-6 space-y-4">
          <h2 className="text-sm font-semibold uppercase tracking-widest text-amber-500">
            Vehicle Class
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

      {/* ── Priority Dispatch Context Panel ───────────────────────────────── */}
      {isPriority && (
        <section className="rounded-xl border border-red-900/60 bg-red-950/20 p-6 space-y-4">
          <div className="flex items-start gap-3">
            <span className="text-red-400 text-lg mt-0.5">⚡</span>
            <div>
              <h2 className="text-sm font-bold text-red-400 uppercase tracking-widest">
                Priority Dispatch
              </h2>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Priority is reserved for emergencies, first-responder support, urgent travel
                needs, and time-critical situations. Available vehicles are limited — HEV fleet
                only. Fare is by negotiation with assigned dispatcher. Availability restores
                immediately when a trip completes.
              </p>
            </div>
          </div>
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Reason / Context <span className="text-red-400">*</span>
            </label>
            <textarea
              value={priorityReason}
              onChange={(e) => setPriorityReason(e.target.value)}
              placeholder="e.g. Medical emergency — obstetric labour, 38 weeks..."
              rows={3}
              className="w-full rounded-lg border border-slate-700 bg-[#131926] px-3 py-2 text-sm text-slate-200 placeholder-slate-600 focus:border-amber-500 focus:outline-none resize-none"
            />
          </div>
        </section>
      )}

      {/* ── Booking Confirmation Form ─────────────────────────────────────── */}
      {selectedRoute && selectedCategory && (selectedClass || isPriority) && (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-slate-800 bg-[#0f172a]/60 backdrop-blur-sm p-6 space-y-5"
        >
          <h2 className="text-sm font-semibold uppercase tracking-widest text-amber-500">
            Trip Details
          </h2>

          {/* Passenger Count */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Passengers
            </label>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setPassengerCount((n) => Math.max(1, n - 1))}
                className="w-8 h-8 rounded-full border border-slate-700 bg-[#131926] text-slate-300 font-bold text-lg hover:border-amber-500 transition-colors"
              >
                −
              </button>
              <span className="text-slate-200 font-semibold w-6 text-center">
                {passengerCount}
              </span>
              <button
                type="button"
                onClick={() => setPassengerCount((n) => Math.min(isPriority ? 12 : 6, n + 1))}
                className="w-8 h-8 rounded-full border border-slate-700 bg-[#131926] text-slate-300 font-bold text-lg hover:border-amber-500 transition-colors"
              >
                +
              </button>
            </div>
          </div>

          {/* Departure Date & Time */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Departure Date &amp; Time
            </label>
            <input
              type="datetime-local"
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
              min={new Date().toISOString().slice(0, 16)}
              className="w-full rounded-lg border border-slate-700 bg-[#131926] px-3 py-2 text-sm text-slate-200 focus:border-amber-500 focus:outline-none"
            />
          </div>

          {/* Error */}
          {formError && (
            <p className="text-xs font-medium text-red-400 border border-red-900/40 bg-red-950/20 rounded-lg px-3 py-2">
              {formError}
            </p>
          )}

          {/* Success */}
          {successMsg && (
            <p className="text-xs font-medium text-emerald-400 border border-emerald-900/40 bg-emerald-950/20 rounded-lg px-3 py-2">
              {successMsg}
            </p>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={isPending}
            className="w-full rounded-lg bg-amber-500 px-4 py-3 text-sm font-bold text-[#090d16] uppercase tracking-widest hover:bg-amber-400 active:bg-amber-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isPending
              ? isPriority ? 'Dispatching Priority Request…' : 'Processing Booking…'
              : isPriority ? 'Request Priority Dispatch'    : 'Confirm Booking'}
          </button>
        </form>
      )}

    </div>
  );
}