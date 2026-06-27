// src/components/cruiser/CheckinButton.tsx
'use client';

import { useState, useCallback } from 'react';

// ─── Types ────────────────────────────────────────────────────────────────────

interface CheckinButtonProps {
  dispatchId: string;
  disabled?: boolean;
  onCheckedIn?: (checkedInAt: string) => void;
}

type CheckinState =
  | { phase: 'idle' }
  | { phase: 'locating' }
  | { phase: 'submitting' }
  | { phase: 'success'; checkedInAt: string }
  | { phase: 'error'; message: string; outsideGeofence?: boolean };

interface CheckinApiResponse {
  success?: boolean;
  checked_in_at?: string;
  error?: string;
  outside_geofence?: boolean;
}

// ─── Geolocation helper ───────────────────────────────────────────────────────

function getCoordinates(): Promise<{ lat: number; lng: number } | undefined> {
  return new Promise((resolve) => {
    if (!('geolocation' in navigator)) {
      resolve(undefined);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => resolve(undefined),
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 },
    );
  });
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function CheckinButton({
  dispatchId,
  disabled = false,
  onCheckedIn,
}: CheckinButtonProps) {
  const [state, setState] = useState<CheckinState>({ phase: 'idle' });

  const handleCheckin = useCallback(async () => {
    setState({ phase: 'locating' });
    const coordinates = await getCoordinates();

    setState({ phase: 'submitting' });
    try {
      const res = await fetch('/api/bookings/checkin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dispatch_id: dispatchId, coordinates }),
      });
      const data: CheckinApiResponse = await res.json();

      if (!res.ok || !data.success) {
        setState({
          phase: 'error',
          message: data.error ?? 'Check-in failed',
          outsideGeofence: data.outside_geofence,
        });
        return;
      }

      setState({ phase: 'success', checkedInAt: data.checked_in_at as string });
      onCheckedIn?.(data.checked_in_at as string);
    } catch {
      setState({ phase: 'error', message: 'Network error — try again' });
    }
  }, [dispatchId, onCheckedIn]);

  if (state.phase === 'success') {
    return (
      <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-3 text-emerald-700 text-sm font-medium">
        Checked in at {new Date(state.checkedInAt).toLocaleTimeString()}
      </div>
    );
  }

  const isBusy = state.phase === 'locating' || state.phase === 'submitting';

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={handleCheckin}
        disabled={disabled || isBusy}
        className="w-full rounded-lg bg-slate-900 px-4 py-3 text-white text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition active:scale-[0.98]"
      >
        {state.phase === 'locating' && 'Locating…'}
        {state.phase === 'submitting' && 'Checking in…'}
        {(state.phase === 'idle' || state.phase === 'error') && 'Check In'}
      </button>

      {state.phase === 'error' && (
        <p className="text-sm text-red-600">
          {state.message}
          {state.outsideGeofence && ' — move closer to the Boarding Point.'}
        </p>
      )}
    </div>
  );
}