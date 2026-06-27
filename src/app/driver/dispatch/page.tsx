// src/app/driver/dispatch/page.tsx
"use client";
export const dynamic = "force-dynamic";

import { useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { useOperatorChannel, type ManifestEventPayload } from "@/lib/realtime/operatorChannel";
import type { CruiseStatusPayload, CruiseTelemetryPayload } from "@/lib/realtime/cruiseChannel";

type ManifestStatus = "DRAFT" | "LOCKED" | "PUBLISHED" | "CLOSED" | "CANCELLED";

interface MyManifestRow {
  id: string;
  manifest_date: string;
  cruise_id: string;
  manifest_hash: string | null;
  locked_at: string | null;
  departure_sequence: unknown;
  total_seats: number;
  confirmed_cruiser_count: number;
  checked_in_cruiser_count: number;
  status: ManifestStatus;
  notes: string | null;
  created_at: string;
  booking: {
    origin_label: string;
    destination_label: string;
    scheduled_departure_at: string | null;
    cabin_class: string | null;
    route_category: string | null;
    seat_count: number | null;
    max_seats: number | null;
    total_fare_pence: number | null;
    combined_surge_multiplier: number | null;
    estimated_distance_m: number | null;
    estimated_duration_s: number | null;
    status: string | null;
  } | null;
}

const STATUS_STYLES: Record<ManifestStatus, string> = {
  DRAFT:     "bg-slate-800 border-[#334155] text-[#94a3b8]",
  LOCKED:    "bg-sky-950 border-sky-700 text-sky-400",
  PUBLISHED: "bg-emerald-950 border-emerald-700 text-emerald-400",
  CLOSED:    "bg-slate-900 border-[#334155] text-[#475569]",
  CANCELLED: "bg-red-950 border-red-800 text-red-400",
};

// CF-6 OPEN: exact booking_status_enum casing unconfirmed — using CruiseStatus values pending owner restatement
const ACTIVE_BOOKING_STATUSES = ["SCHEDULED", "BOARDING", "EN_ROUTE"];

export default function OperatorDispatchPage() {
  const supabase = createClient();

  const [manifests, setManifests] = useState<MyManifestRow[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [uid, setUid] = useState<string | null>(null);

  const [activeBookingIds, setActiveBookingIds] = useState<string[]>([]);
  const [liveStatus, setLiveStatus] = useState<Record<string, CruiseStatusPayload>>({});
  const [liveTelemetry, setLiveTelemetry] = useState<Record<string, CruiseTelemetryPayload>>({});

  useEffect(() => {
    (supabase as any).auth.getUser().then(({ data }: any) => {
      setUid(data?.user?.id ?? null);
    });
  }, [supabase]);

  const fetchMyManifests = useCallback(async () => {
    if (!uid) return;
    setIsLoading(true);
    setError(null);
    try {
      const { data, error: err } = await (supabase as any)
        .from("operator_manifests")
        .select(`
          id, manifest_date, cruise_id, manifest_hash, locked_at,
          departure_sequence, total_seats, confirmed_cruiser_count,
          checked_in_cruiser_count, status, notes, created_at,
          booking:bookings!operator_manifests_cruise_id_fkey(
            origin_label, destination_label, scheduled_departure_at,
            cabin_class, route_category, seat_count, max_seats,
            total_fare_pence, combined_surge_multiplier,
            estimated_distance_m, estimated_duration_s, status
          )
        `)
        .eq("operator_id", uid)
        .order("manifest_date", { ascending: false });

      if (err) throw err;
      setManifests((data as MyManifestRow[]) ?? []);
    } catch (e: any) {
      setError(`[FETCH ERROR]: ${e.message}`);
    } finally {
      setIsLoading(false);
    }
  }, [uid, supabase]);

  // Separate bookings query — owner-selected source for activeBookingIds
  const fetchActiveBookings = useCallback(async () => {
    if (!uid) return;
    try {
      const { data, error: err } = await (supabase as any)
        .from("bookings")
        .select("id")
        .eq("operator_id", uid)
        .in("status", ACTIVE_BOOKING_STATUSES);

      if (err) throw err;
      setActiveBookingIds(((data as { id: string }[]) ?? []).map((r) => r.id));
    } catch (e: any) {
      setError(`[ACTIVE BOOKINGS ERROR]: ${e.message}`);
    }
  }, [uid, supabase]);

  useEffect(() => {
    if (!uid) return;
    fetchMyManifests();
    fetchActiveBookings();

    const manifestChannel = (supabase as any)
      .channel(`operator-dispatch-${uid}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "operator_manifests", filter: `operator_id=eq.${uid}` },
        fetchMyManifests
      )
      .subscribe();

    const bookingsChannel = (supabase as any)
      .channel(`operator-bookings-${uid}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "bookings", filter: `operator_id=eq.${uid}` },
        fetchActiveBookings
      )
      .subscribe();

    return () => {
      (supabase as any).removeChannel(manifestChannel);
      (supabase as any).removeChannel(bookingsChannel);
    };
  }, [uid, fetchMyManifests, fetchActiveBookings, supabase]);

  const handleManifestEvent = useCallback((_payload: ManifestEventPayload) => {
    fetchMyManifests();
  }, [fetchMyManifests]);

  const handleCruiseStatus = useCallback((bookingId: string, payload: CruiseStatusPayload) => {
    setLiveStatus((prev) => ({ ...prev, [bookingId]: payload }));
    if (payload.status === "COMPLETED" || payload.status === "CANCELLED") {
      fetchActiveBookings();
    }
  }, [fetchActiveBookings]);

  const handleCruiseTelemetry = useCallback((bookingId: string, payload: CruiseTelemetryPayload) => {
    setLiveTelemetry((prev) => ({ ...prev, [bookingId]: payload }));
  }, []);

  useOperatorChannel({
    operatorId: uid,
    activeBookingIds,
    onManifestEvent: handleManifestEvent,
    onCruiseStatus: handleCruiseStatus,
    onCruiseTelemetry: handleCruiseTelemetry,
  });

  const fmtDateTime = (iso: string | null) => {
    if (!iso) return "—";
    return new Date(iso).toLocaleString("en-NG", {
      day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", hour12: false,
    });
  };

  const fmtDate = (iso: string | null) =>
    iso ? new Date(iso).toLocaleDateString("en-NG", { day: "2-digit", month: "short", year: "numeric" }) : "—";

  const fmtFare = (pence: number | null) =>
    pence != null ? `₦${(pence / 100).toLocaleString("en-NG", { minimumFractionDigits: 2 })}` : "—";

  const fmtDuration = (s: number | null) => {
    if (!s) return "—";
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  };

  const fmtDistance = (m: number | null) =>
    m != null ? `${(m / 1000).toFixed(1)} km` : "—";

  const manifestByBookingId = (bookingId: string) => manifests.find((m) => m.cruise_id === bookingId);

  const totalSeats     = manifests.reduce((a, m) => a + (m.total_seats ?? 0), 0);
  const totalConfirmed = manifests.reduce((a, m) => a + (m.confirmed_cruiser_count ?? 0), 0);
  const totalCheckedIn = manifests.reduce((a, m) => a + (m.checked_in_cruiser_count ?? 0), 0);
  const activeCount    = manifests.filter(m => m.status === "PUBLISHED" || m.status === "LOCKED").length;

  return (
    <div className="min-h-screen bg-[#0f172a] text-[#f1f5f9] antialiased p-6 font-mono">

      <div className="flex flex-col md:flex-row md:items-center md:justify-between pb-6 border-b border-[#334155] mb-6 gap-4">
        <div>
          <h1 className="text-[#f1f5f9] text-lg tracking-wider font-bold">
            GLYDN // MY DISPATCH MANIFESTS
          </h1>
          <p className="text-[#94a3b8] text-xs mt-0.5">
            Your scheduled corridors, boarding manifests &amp; cruiser capacity
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs text-[#94a3b8] uppercase tracking-wider">Live</span>
          </div>
          <button
            onClick={() => { fetchMyManifests(); fetchActiveBookings(); }}
            className="bg-[#1e293b] hover:bg-[#334155] border border-[#334155] px-3 py-1.5 rounded-lg text-xs text-[#94a3b8] transition-colors"
          >
            REFRESH
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-950/40 border border-red-800 text-red-400 text-xs px-4 py-2.5 rounded-xl mb-6 flex items-center justify-between">
          <span>{error}</span>
          <button onClick={() => setError(null)} className="text-red-500 hover:text-red-300 text-sm font-bold">×</button>
        </div>
      )}

      {!uid && !isLoading && (
        <div className="bg-[#1e293b] border border-[#334155] rounded-xl p-8 text-center text-[#94a3b8] text-xs">
          No authenticated session found. Please log in to access your dispatch manifests.
        </div>
      )}

      {uid && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            {[
              { label: "MY MANIFESTS",    value: manifests.length },
              { label: "ACTIVE",          value: activeCount },
              { label: "CRUISERS BOOKED", value: `${totalConfirmed} / ${totalSeats}` },
              { label: "CHECKED IN",      value: totalCheckedIn },
            ].map(m => (
              <div key={m.label} className="bg-[#1e293b] border border-[#334155] rounded-xl p-4">
                <span className="text-[10px] text-[#94a3b8] block tracking-widest">{m.label}</span>
                <span className="text-xl font-bold text-[#38bdf8] block mt-1 tabular-nums">{m.value}</span>
              </div>
            ))}
          </div>

          {/* LIVE CRUISE TELEMETRY */}
          {activeBookingIds.length > 0 && (
            <div className="bg-[#1e293b]/40 border border-[#334155] rounded-xl overflow-hidden mb-6">
              <div className="bg-[#1e293b]/60 px-4 py-3 border-b border-[#334155]">
                <span className="text-xs font-bold text-[#94a3b8] tracking-wide">
                  LIVE CRUISE TELEMETRY ({activeBookingIds.length})
                </span>
              </div>
              <div className="divide-y divide-[#334155]">
                {activeBookingIds.map((bid) => {
                  const m = manifestByBookingId(bid);
                  const st = liveStatus[bid];
                  const tel = liveTelemetry[bid];
                  return (
                    <div key={bid} className="p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-2 text-xs">
                      <div className="text-[#94a3b8]">
                        <span className="text-emerald-400 font-bold">{m?.booking?.origin_label ?? "???"}</span>
                        <span className="text-[#475569] mx-1">→</span>
                        <span className="text-[#38bdf8] font-bold">{m?.booking?.destination_label ?? "???"}</span>
                      </div>
                      <div className="flex items-center gap-4 text-[#94a3b8]">
                        <span>STATUS: <span className="text-[#f1f5f9] font-bold">{st?.status ?? "—"}</span></span>
                        <span>POS: <span className="text-[#f1f5f9] tabular-nums">{tel ? `${tel.lat.toFixed(4)}, ${tel.lng.toFixed(4)}` : "—"}</span></span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="bg-[#1e293b]/40 border border-[#334155] rounded-xl overflow-hidden">
            <div className="bg-[#1e293b]/60 px-4 py-3 border-b border-[#334155] flex items-center justify-between">
              <span className="text-xs font-bold text-[#94a3b8] tracking-wide">
                CORRIDOR MANIFESTS ({manifests.length})
              </span>
              {isLoading && (
                <span className="text-[10px] text-[#94a3b8] animate-pulse">LOADING MANIFESTS...</span>
              )}
            </div>

            {manifests.length === 0 && !isLoading ? (
              <div className="p-10 text-center text-[#475569] text-xs">
                No manifests assigned to your operator profile.
              </div>
            ) : (
              <div className="divide-y divide-[#334155]">
                {manifests.map(m => {
                  const isOpen = selected === m.id;
                  const bk = m.booking;
                  const fillPct = m.total_seats > 0
                    ? Math.round((m.confirmed_cruiser_count / m.total_seats) * 100)
                    : 0;

                  return (
                    <div
                      key={m.id}
                      onClick={() => setSelected(isOpen ? null : m.id)}
                      className={`p-4 cursor-pointer transition-colors ${isOpen ? "bg-[#1e293b]/40" : "hover:bg-[#1e293b]/20"}`}
                    >
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            {bk?.cabin_class && (
                              <span className="bg-[#0f172a] border border-[#334155] text-[#94a3b8] text-[9px] px-1.5 py-0.5 rounded">
                                {bk.cabin_class}
                              </span>
                            )}
                            {bk?.route_category && (
                              <span className="bg-[#0f172a] border border-[#334155] text-[#475569] text-[9px] px-1.5 py-0.5 rounded">
                                {bk.route_category}
                              </span>
                            )}
                            <span className="text-[#94a3b8] text-[9px]">
                              {fmtDate(m.manifest_date)}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 text-xs text-[#94a3b8]">
                            <span className="text-emerald-400 font-bold">
                              {bk?.origin_label ?? "???"}
                            </span>
                            <span className="text-[#475569]">→</span>
                            <span className="text-[#38bdf8] font-bold">
                              {bk?.destination_label ?? "???"}
                            </span>
                            <span className="text-[#475569] ml-1 text-[10px]">
                              DEP {fmtDateTime(bk?.scheduled_departure_at ?? null)}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-4 justify-between md:justify-end">
                          <div className="text-right">
                            <p className="text-[9px] text-[#475569] tracking-wider">CRUISERS</p>
                            <p className={`text-xs font-bold tabular-nums ${fillPct === 100 ? "text-emerald-400" : "text-[#f1f5f9]"}`}>
                              {m.confirmed_cruiser_count}/{m.total_seats}
                              <span className="text-[#475569] font-normal ml-1">({fillPct}%)</span>
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-[9px] text-[#475569] tracking-wider">CHECKED IN</p>
                            <p className="text-xs font-bold text-[#f1f5f9] tabular-nums">
                              {m.checked_in_cruiser_count}
                            </p>
                          </div>
                          <span className={`text-[10px] font-bold px-2 py-1 rounded border tracking-wider ${STATUS_STYLES[m.status] ?? STATUS_STYLES.DRAFT}`}>
                            {m.status}
                          </span>
                        </div>
                      </div>

                      {isOpen && (
                        <div className="mt-3 pt-3 border-t border-[#334155]/60 grid grid-cols-2 sm:grid-cols-4 gap-3 text-[11px] text-[#94a3b8]">
                          <div>
                            <span className="text-[9px] text-[#475569] block tracking-widest">MANIFEST ID</span>
                            <span className="text-[#f1f5f9]">{m.id.slice(0, 8)}…</span>
                          </div>
                          <div>
                            <span className="text-[9px] text-[#475569] block tracking-widest">FARE</span>
                            <span className="text-[#f1f5f9]">{fmtFare(bk?.total_fare_pence ?? null)}</span>
                          </div>
                          <div>
                            <span className="text-[9px] text-[#475569] block tracking-widest">EST. DISTANCE</span>
                            <span className="text-[#f1f5f9]">{fmtDistance(bk?.estimated_distance_m ?? null)}</span>
                          </div>
                          <div>
                            <span className="text-[9px] text-[#475569] block tracking-widest">EST. DURATION</span>
                            <span className="text-[#f1f5f9]">{fmtDuration(bk?.estimated_duration_s ?? null)}</span>
                          </div>
                          <div>
                            <span className="text-[9px] text-[#475569] block tracking-widest">SURGE</span>
                            <span className="text-[#f1f5f9]">
                              {bk?.combined_surge_multiplier != null
                                ? `${Number(bk.combined_surge_multiplier).toFixed(2)}×`
                                : "—"}
                            </span>
                          </div>
                          <div>
                            <span className="text-[9px] text-[#475569] block tracking-widest">LOCKED AT</span>
                            <span className="text-[#f1f5f9]">
                              {m.locked_at ? new Date(m.locked_at).toLocaleString("en-NG") : "NOT LOCKED"}
                            </span>
                          </div>
                          {m.notes && (
                            <div className="col-span-2 sm:col-span-4">
                              <span className="text-[9px] text-[#475569] block tracking-widest">NOTES</span>
                              <span className="text-[#94a3b8]">{m.notes}</span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}