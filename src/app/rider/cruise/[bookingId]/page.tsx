// src/app/rider/cruise/[bookingId]/page.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useCruiseChannel, type CruiseStatus } from "@/lib/realtime/cruiseChannel";

interface CruiseBookingRow {
  id: string;
  origin_label: string;
  destination_label: string;
  status: CruiseStatus;
}

const STATUS_STYLES: Record<CruiseStatus, string> = {
  SCHEDULED: "bg-[#1e293b] border border-[#334155] text-[#94a3b8]",
  BOARDING:  "bg-sky-950/60 border border-sky-700 text-[#38bdf8]",
  EN_ROUTE:  "bg-blue-950/60 border border-blue-800 text-blue-400",
  ARRIVED:   "bg-emerald-950/60 border border-emerald-700 text-emerald-400",
  COMPLETED: "bg-emerald-950/40 border border-emerald-800 text-emerald-500",
  CANCELLED: "bg-red-950/60 border border-red-800 text-red-400",
};

export default function CruiseTrackingPage() {
  const params = useParams<{ bookingId: string }>();
  const bookingId = params?.bookingId ?? null;

  const supabaseRef = useRef(createClient());

  const [booking, setBooking] = useState<CruiseBookingRow | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!bookingId) return;
    (async () => {
      setIsLoading(true);
      const { data, error: err } = await (supabaseRef.current as any)
        .from("bookings")
        .select("id, origin_label, destination_label, status")
        .eq("id", bookingId)
        .single();

      if (err) setError(`[FETCH ERROR]: ${err.message}`);
      else setBooking(data as CruiseBookingRow);
      setIsLoading(false);
    })();
  }, [bookingId]);

  const { status: liveStatus, telemetry, eta } = useCruiseChannel({ bookingId });
  const effectiveStatus: CruiseStatus | null = liveStatus ?? booking?.status ?? null;

  return (
    <div className="min-h-screen bg-[#0f172a] text-[#f1f5f9] antialiased p-6 font-mono">
      <div className="pb-6 border-b border-[#334155] mb-6">
        <h1 className="text-lg tracking-wider font-bold text-[#f1f5f9]">GLYDN // CRUISE TRACKING</h1>
        <p className="text-[#94a3b8] text-xs mt-0.5">Live corridor status &amp; position</p>
      </div>

      {error && (
        <div className="bg-red-950/40 border border-red-800 text-red-400 text-xs px-4 py-2.5 rounded-xl mb-6">
          {error}
        </div>
      )}

      {isLoading && !booking && (
        <p className="text-[#94a3b8] text-xs animate-pulse">LOADING CRUISE...</p>
      )}

      {booking && effectiveStatus && (
        <div className="bg-[#1e293b] border border-[#334155] rounded-xl p-5 max-w-lg">
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-base font-semibold text-[#f1f5f9]">
              {booking.origin_label} → {booking.destination_label}
            </h3>
            <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${STATUS_STYLES[effectiveStatus]}`}>
              {effectiveStatus}
            </span>
          </div>

          {effectiveStatus === "EN_ROUTE" && (
            <div className="mt-4 grid grid-cols-2 gap-4 text-sm border-t border-[#334155] pt-4">
              <div>
                <p className="text-xs text-[#94a3b8]">ETA</p>
                <p className="font-medium text-[#38bdf8]">
                  {eta ? `${eta.eta_minutes} min · ${eta.distance_remaining_km.toFixed(1)} km` : "—"}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#94a3b8]">Position</p>
                <p className="font-medium text-[#f1f5f9] tabular-nums">
                  {telemetry ? `${telemetry.lat.toFixed(4)}, ${telemetry.lng.toFixed(4)}` : "—"}
                </p>
              </div>
            </div>
          )}

          {(effectiveStatus === "COMPLETED" || effectiveStatus === "CANCELLED") && (
            <div className={`mt-4 rounded-lg px-4 py-3 text-sm border ${
              effectiveStatus === "COMPLETED"
                ? "bg-emerald-950/40 border-emerald-800 text-emerald-400"
                : "bg-red-950/40 border-red-800 text-red-400"
            }`}>
              Cruise {effectiveStatus.toLowerCase()}.
            </div>
          )}
        </div>
      )}
    </div>
  );
}