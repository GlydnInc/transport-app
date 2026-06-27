// src/components/dispatch/DispatchView.tsx
'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import CheckinButton from '@/components/cruiser/CheckinButton';
import {
  useCruiseChannel,
  type CruiseStatus,
  type CruiseStatusPayload,
} from '@/lib/realtime/cruiseChannel';

export type BookingType = 'SHARED' | 'CHARTER' | 'EXPRESS' | 'EXECUTIVE' | 'TRAVEL';
export type BookingStatus = 'CONFIRMED' | 'CHECKED_IN' | 'CANCELLED' | 'COMPLETED';

export interface DispatchViewData {
  id: string;
  departure_at: string;
  status: CruiseStatus;
  booking_type: BookingType;
  corridor: {
    boarding_point_label: string;
    destination_label: string;
  };
  vehicle: {
    id: string;
    soc_pct: number | null;
    plate_number: string | null;
  } | null;
  booking: {
    id: string;
    status: BookingStatus;
    checkin_at: string | null;
  } | null;
}

interface DispatchViewProps {
  dispatch: DispatchViewData;
}

const CHECKIN_OPEN_HOURS = 12;
const CHECKIN_CLOSE_HOURS = 2;
const SOC_MIN_PCT = 40;

function statusBadgeClass(status: CruiseStatus): string {
  switch (status) {
    case 'SCHEDULED':
      return 'bg-[#1e293b] border border-[#334155] text-[#94a3b8]';
    case 'BOARDING':
      return 'bg-sky-950/60 border border-sky-700 text-[#38bdf8]';
    case 'EN_ROUTE':
      return 'bg-blue-950/60 border border-blue-800 text-blue-400';
    case 'ARRIVED':
      return 'bg-emerald-950/60 border border-emerald-700 text-emerald-400';
    case 'COMPLETED':
      return 'bg-emerald-950/40 border border-emerald-800 text-emerald-500';
    case 'CANCELLED':
      return 'bg-red-950/60 border border-red-800 text-red-400';
    default:
      return 'bg-[#1e293b] border border-[#334155] text-[#94a3b8]';
  }
}

function formatCountdown(ms: number): string {
  if (ms <= 0) return '00:00:00';
  const totalSeconds = Math.floor(ms / 1000);
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return [h, m, s].map((n) => String(n).padStart(2, '0')).join(':');
}

export default function DispatchView({ dispatch }: DispatchViewProps) {
  const [now, setNow] = useState<Date>(new Date());
  const [justCheckedIn, setJustCheckedIn] = useState<string | null>(null);

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const onCruiseStatus = useCallback((_payload: CruiseStatusPayload) => {}, []);

  const { status: liveStatus, telemetry, eta } = useCruiseChannel({
    bookingId: dispatch.booking?.id ?? null,
    onStatusChange: onCruiseStatus,
  });

  const effectiveStatus: CruiseStatus = liveStatus ?? dispatch.status;

  const departure = useMemo(() => new Date(dispatch.departure_at), [dispatch.departure_at]);
  const windowOpen = useMemo(
    () => new Date(departure.getTime() - CHECKIN_OPEN_HOURS * 3_600_000),
    [departure],
  );
  const windowClose = useMemo(
    () => new Date(departure.getTime() - CHECKIN_CLOSE_HOURS * 3_600_000),
    [departure],
  );

  const isShare = dispatch.booking_type === 'SHARED';
  const hasActiveBooking =
    dispatch.booking !== null &&
    (dispatch.booking.status === 'CONFIRMED' || dispatch.booking.status === 'CHECKED_IN');
  const alreadyCheckedIn = dispatch.booking?.checkin_at !== null && dispatch.booking?.checkin_at !== undefined;

  const windowState: 'before' | 'open' | 'closed' =
    now < windowOpen ? 'before' : now < windowClose ? 'open' : 'closed';

  const socBlocked = dispatch.vehicle?.soc_pct !== null &&
    dispatch.vehicle?.soc_pct !== undefined &&
    dispatch.vehicle.soc_pct < SOC_MIN_PCT;

  const canShowCheckin =
    isShare && hasActiveBooking && !alreadyCheckedIn && effectiveStatus !== 'CANCELLED';

  return (
    <div className="rounded-xl border border-[#334155] bg-[#1e293b] p-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-[#94a3b8] uppercase tracking-wide">Corridor</p>
          <h3 className="text-base font-semibold text-[#f1f5f9]">
            {dispatch.corridor.boarding_point_label} → {dispatch.corridor.destination_label}
          </h3>
        </div>
        <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${statusBadgeClass(effectiveStatus)}`}>
          {effectiveStatus}
        </span>
      </div>

      {/* Departure / SOC */}
      <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
        <div>
          <p className="text-xs text-[#94a3b8]">Departure</p>
          <p className="font-medium text-[#f1f5f9]">
            {departure.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
          </p>
        </div>
        <div>
          <p className="text-xs text-[#94a3b8]">Vehicle SOC</p>
          <p className={`font-medium ${socBlocked ? 'text-red-400' : 'text-[#f1f5f9]'}`}>
            {dispatch.vehicle?.soc_pct !== null && dispatch.vehicle?.soc_pct !== undefined
              ? `${dispatch.vehicle.soc_pct}%`
              : '—'}
          </p>
        </div>
      </div>

      {/* Live telemetry / ETA (EN_ROUTE) */}
      {effectiveStatus === 'EN_ROUTE' && (telemetry || eta) && (
        <div className="mt-4 grid grid-cols-2 gap-4 text-sm border-t border-[#334155] pt-4">
          {eta && (
            <div>
              <p className="text-xs text-[#94a3b8]">ETA</p>
              <p className="font-medium text-[#38bdf8]">{eta.eta_minutes} min · {eta.distance_remaining_km.toFixed(1)} km</p>
            </div>
          )}
          {telemetry && (
            <div>
              <p className="text-xs text-[#94a3b8]">Last Position</p>
              <p className="font-medium text-[#f1f5f9] tabular-nums">
                {telemetry.lat.toFixed(4)}, {telemetry.lng.toFixed(4)}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Check-in section (SHARE only) */}
      {isShare && hasActiveBooking && effectiveStatus !== 'CANCELLED' && (
        <div className="mt-5 border-t border-[#334155] pt-4">
          {alreadyCheckedIn || justCheckedIn ? (
            <div className="rounded-lg bg-emerald-950/40 border border-emerald-800 px-4 py-3 text-emerald-400 text-sm font-medium">
              Checked in
              {dispatch.booking?.checkin_at &&
                ` at ${new Date(dispatch.booking.checkin_at).toLocaleTimeString()}`}
            </div>
          ) : windowState === 'before' ? (
            <div className="rounded-lg bg-[#0f172a] border border-[#334155] px-4 py-3 text-sm text-[#94a3b8]">
              Check-in opens in{' '}
              <span className="font-mono font-semibold text-[#f1f5f9]">
                {formatCountdown(windowOpen.getTime() - now.getTime())}
              </span>
            </div>
          ) : windowState === 'closed' ? (
            <div className="rounded-lg bg-red-950/40 border border-red-800 px-4 py-3 text-sm text-red-400">
              Check-in window has closed
            </div>
          ) : socBlocked ? (
            <div className="rounded-lg bg-red-950/40 border border-red-800 px-4 py-3 text-sm text-red-400">
              Vehicle state-of-charge below {SOC_MIN_PCT}% — clearance blocked
            </div>
          ) : (
            <>
              <p className="mb-2 text-xs text-[#94a3b8]">
                Closes in{' '}
                <span className="font-mono font-semibold text-[#f1f5f9]">
                  {formatCountdown(windowClose.getTime() - now.getTime())}
                </span>
              </p>
              {canShowCheckin && (
                <CheckinButton
                  dispatchId={dispatch.id}
                  onCheckedIn={(checkedInAt) => setJustCheckedIn(checkedInAt)}
                />
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}