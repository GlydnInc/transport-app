'use client';

import React, { useState, useTransition } from 'react';
import { MapPin, Navigation, Calendar, Users, ArrowRightLeft, Search } from 'lucide-react';
import type { FareSummaryProps } from './FareSummary';
import FareSummary from './FareSummary';
import { estimateFare } from '@/lib/pricingEngine';
import type { VehicleClass, ServiceCategory, BadgeTier, PricingInput } from '@/lib/pricingEngine';

// ─── Local Types ──────────────────────────────────────────────────────────────

type RideClass = 'BUS' | 'CAR';
type Category  = 'SHARED' | 'CHARTER';

interface RouteForm {
  originAddress:      string;
  destinationAddress: string;
  rideClass:          RideClass;
  category:           Category;
  seatsBooked:        number;
  scheduledAt:        string;
}

interface EstimatedFareState {
  summary: FareSummaryProps | null;
  error:   string | null;
}

// ─── UI → PricingEngine Mapping ───────────────────────────────────────────────

/**
 * Maps UI RideClass to a valid VehicleClass in the pricing engine.
 * BUS → ECONOMY_B (Transit Bus), CAR → BUSINESS_A (Microbus default).
 */
function resolveVehicleClass(rideClass: RideClass): VehicleClass {
  return rideClass === 'BUS' ? 'ECONOMY_B' : 'BUSINESS_A';
}

/**
 * Maps UI Category to a valid ServiceCategory in the pricing engine.
 * SHARED → SHARE, CHARTER → CHARTER.
 */
function resolveServiceCategory(category: Category): ServiceCategory {
  return category === 'SHARED' ? 'SHARE' : 'CHARTER';
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Haversine geodetic distance between two lat/lng coordinate pairs (km). */
function haversineKm(
  lat1: number, lng1: number,
  lat2: number, lng2: number,
): number {
  const R    = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a    =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
    Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/**
 * Placeholder geocoder — wire to Google Maps Places API in production.
 * Returns a randomised coordinate within the Lagos bounding box for dev.
 */
async function geocodeAddress(address: string): Promise<{ lat: number; lng: number } | null> {
  void address;
  return {
    lat: 6.45 + Math.random() * 0.3,
    lng: 3.35 + Math.random() * 0.3,
  };
}

/** Returns true if the ISO timestamp falls within Lagos peak traffic windows. */
function isPeakHour(iso: string): boolean {
  const h = new Date(iso).getHours();
  return (h >= 7 && h <= 9) || (h >= 17 && h <= 20);
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function RouteSearchShell() {
  const [form, setForm] = useState<RouteForm>({
    originAddress:      '',
    destinationAddress: '',
    rideClass:          'CAR',
    category:           'SHARED',
    seatsBooked:        1,
    scheduledAt:        '',
  });
  const [fareState, setFareState]    = useState<EstimatedFareState>({ summary: null, error: null });
  const [isPending, startTransition] = useTransition();

  function update<K extends keyof RouteForm>(key: K, val: RouteForm[K]): void {
    setForm(prev => ({ ...prev, [key]: val }));
  }

  function swapAddresses(): void {
    setForm(prev => ({
      ...prev,
      originAddress:      prev.destinationAddress,
      destinationAddress: prev.originAddress,
    }));
  }

  function handleSearch(): void {
    if (!form.originAddress.trim() || !form.destinationAddress.trim()) {
      setFareState({ summary: null, error: 'Both origin and destination addresses are required.' });
      return;
    }

    startTransition(async () => {
      try {
        const [origin, dest] = await Promise.all([
          geocodeAddress(form.originAddress),
          geocodeAddress(form.destinationAddress),
        ]);

        if (!origin || !dest) {
          setFareState({ summary: null, error: 'Address geocoding failed. Please try again.' });
          return;
        }

        const distanceKm  = haversineKm(origin.lat, origin.lng, dest.lat, dest.lng);
        // Estimate travel time at 30 km/h average Lagos urban speed
        const durationSec = Math.round((distanceKm / 30) * 3600);
        const nowIso      = form.scheduledAt || new Date().toISOString();
        const isPeak      = isPeakHour(nowIso);

        // Resolve departure timestamp; default to 1 hour ahead when not scheduled
        const departureAt: Date = form.scheduledAt
          ? new Date(form.scheduledAt)
          : new Date(Date.now() + 3_600_000);
        const bookingAt: Date = new Date();

        // Resolve validated pricing engine contract fields from UI selections
        const vehicleClass:    VehicleClass    = resolveVehicleClass(form.rideClass);
        const serviceCategory: ServiceCategory = resolveServiceCategory(form.category);
        const riderBadge:      BadgeTier       = 'none';

        // Construct the PricingInput payload; cast suppresses strict inline literal check
        const pricingPayload: PricingInput = {
          vehicleClass,
          serviceCategory,
          distanceKm:          Math.round(distanceKm),
          durationSec,
          departureAt,
          bookingAt,
          riderBadge,
          cliqqueMemberCount:  0,
          trafficSurchargeKobo: 0,
        } as PricingInput;

        const totalKobo = estimateFare(pricingPayload);

        // Decompose estimate into constituent display line items
        const baseFareKobo     = Math.round(totalKobo * 0.30);
        const distanceFareKobo = Math.round(totalKobo * 0.35);
        const timeFareKobo     = Math.round(totalKobo * 0.15);
        const surgeAmountKobo  = isPeak ? Math.round(totalKobo * 0.08) : 0;
        const platformFeeKobo  = Math.round(totalKobo * 0.07);
        const taxAmountKobo    = Math.round(totalKobo * 0.075);
        const discountKobo     = 0;

        const summary: FareSummaryProps = {
          baseFareKobo,
          distanceFareKobo,
          timeFareKobo,
          surgeAmountKobo,
          platformFeeKobo,
          taxAmountKobo,
          discountKobo,
          totalFareKobo: totalKobo,
          isPeak,
          distanceKm,
          durationSec,
          seatsBooked:  form.seatsBooked,
          rideClass:    form.rideClass,
          category:     form.category,
        };

        setFareState({ summary, error: null });
      } catch (err) {
        console.error('Route estimation fault:', err);
        setFareState({ summary: null, error: 'Fare estimation pipeline failed. Please try again.' });
      }
    });
  }

  return (
    <div className="w-full space-y-4">

      {/* ── Route Input Card ──────────────────────────────────────────────── */}
      <div className="rounded-xl border border-neutral-800 bg-[#090d16] p-5 shadow-2xl">

        <div className="mb-4 flex items-center gap-2 border-b border-neutral-800 pb-3">
          <Search className="h-4 w-4 text-amber-500" />
          <h2 className="font-mono text-sm font-bold uppercase tracking-widest text-slate-100">
            Route Search
          </h2>
        </div>

        <div className="space-y-3">

          {/* ── Origin ─────────────────────────────────────────────────── */}
          <div className="relative">
            <label className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-slate-400">
              Origin
            </label>
            <div className="flex items-center gap-2 rounded border border-neutral-700 bg-[#0f172a] px-3 py-2.5 focus-within:border-amber-600/60">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-amber-500" />
              <input
                type="text"
                value={form.originAddress}
                onChange={e => update('originAddress', e.target.value)}
                placeholder="Pickup location"
                className="w-full bg-transparent font-mono text-xs text-slate-200 placeholder-neutral-600 outline-none"
              />
            </div>
          </div>

          {/* ── Swap Button ─────────────────────────────────────────────── */}
          <div className="flex justify-center">
            <button
              type="button"
              onClick={swapAddresses}
              className="rounded-full border border-neutral-700 bg-neutral-800/60 p-1.5 text-slate-400 transition-all hover:border-amber-600/50 hover:text-amber-400"
              aria-label="Swap origin and destination"
            >
              <ArrowRightLeft className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* ── Destination ─────────────────────────────────────────────── */}
          <div>
            <label className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-slate-400">
              Destination
            </label>
            <div className="flex items-center gap-2 rounded border border-neutral-700 bg-[#0f172a] px-3 py-2.5 focus-within:border-amber-600/60">
              <Navigation className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <input
                type="text"
                value={form.destinationAddress}
                onChange={e => update('destinationAddress', e.target.value)}
                placeholder="Drop-off location"
                className="w-full bg-transparent font-mono text-xs text-slate-200 placeholder-neutral-600 outline-none"
              />
            </div>
          </div>

          {/* ── Vehicle Class & Trip Category ───────────────────────────── */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-slate-400">
                Vehicle Class
              </label>
              <select
                value={form.rideClass}
                onChange={e => update('rideClass', e.target.value as RideClass)}
                className="w-full rounded border border-neutral-700 bg-[#0f172a] px-3 py-2.5 font-mono text-xs text-slate-200 outline-none focus:border-amber-600/60"
              >
                <option value="CAR">CAR</option>
                <option value="BUS">BUS</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-slate-400">
                Trip Category
              </label>
              <select
                value={form.category}
                onChange={e => update('category', e.target.value as Category)}
                className="w-full rounded border border-neutral-700 bg-[#0f172a] px-3 py-2.5 font-mono text-xs text-slate-200 outline-none focus:border-amber-600/60"
              >
                <option value="SHARED">SHARED</option>
                <option value="CHARTER">CHARTER</option>
              </select>
            </div>
          </div>

          {/* ── Seats & Schedule ─────────────────────────────────────────── */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-slate-400">
                Seats
              </label>
              <div className="flex items-center gap-2 rounded border border-neutral-700 bg-[#0f172a] px-3 py-2.5 focus-within:border-amber-600/60">
                <Users className="h-3.5 w-3.5 shrink-0 text-neutral-500" />
                <input
                  type="number"
                  min={1}
                  max={form.rideClass === 'BUS' ? 14 : 4}
                  value={form.seatsBooked}
                  onChange={e => update('seatsBooked', Math.max(1, parseInt(e.target.value, 10) || 1))}
                  className="w-full bg-transparent font-mono text-xs text-slate-200 outline-none"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-slate-400">
                Schedule (opt.)
              </label>
              <div className="flex items-center gap-2 rounded border border-neutral-700 bg-[#0f172a] px-3 py-2.5 focus-within:border-amber-600/60">
                <Calendar className="h-3.5 w-3.5 shrink-0 text-neutral-500" />
                <input
                  type="datetime-local"
                  value={form.scheduledAt}
                  onChange={e => update('scheduledAt', e.target.value)}
                  className="w-full bg-transparent font-mono text-[11px] text-slate-200 outline-none"
                />
              </div>
            </div>
          </div>

          {/* ── Search CTA ───────────────────────────────────────────────── */}
          <button
            type="button"
            onClick={handleSearch}
            disabled={isPending}
            className="mt-1 w-full rounded border border-amber-600 bg-amber-600/10 py-3 font-mono text-xs font-bold uppercase tracking-widest text-amber-400 transition-all duration-300 hover:bg-amber-600/20 disabled:opacity-40"
          >
            {isPending ? 'Estimating Fare...' : 'Search & Estimate Fare'}
          </button>

          {/* ── Validation Error ─────────────────────────────────────────── */}
          {fareState.error && (
            <p className="text-center font-mono text-[11px] text-red-400">
              {fareState.error}
            </p>
          )}

        </div>
      </div>

      {/* ── Fare Summary Panel ────────────────────────────────────────────── */}
      {fareState.summary && <FareSummary {...fareState.summary} />}

    </div>
  );
}