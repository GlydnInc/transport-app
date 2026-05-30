"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";

// ─────────────────────────────────────────────────────────────
// TYPES & SYSTEM SCHEMAS
// ─────────────────────────────────────────────────────────────

type VehicleClass =
  | "ECONOMY_B"
  | "ECONOMY_A"
  | "BUSINESS_B"
  | "BUSINESS_A"
  | "FIRST_A_MINUS"
  | "FIRST_A_PLUS"
  | "PREMIUM";

type AssignmentStatus =
  | "SCHEDULED"
  | "STAGING"
  | "BOARDING"
  | "IN_TRANSIT"
  | "ARRIVED"
  | "COMPLETED"
  | "CANCELLED"
  | "ABORTED";

type ServiceCategory =
  | "SHARE_RIDE"
  | "CHARTER"
  | "SPECIAL_CHARTER"
  | "AIRPORT_PROTOCOL"
  | "INTERSTATE";

interface RouteStop {
  id: string;
  name: string;
  short_code: string;
  area: string;
  lat: number;
  lng: number;
}

interface VehicleSchedule {
  id: string;
  driver_id: string;
  vehicle_class: VehicleClass;
  service_category: ServiceCategory;
  scheduled_departure: string;
  estimated_arrival: string;
  actual_departure: string | null;
  total_seats: number;
  seats_available: number;
  status: AssignmentStatus;
  daily_trip_count: number;
  origin: RouteStop;
  destination: RouteStop;
  driver: {
    full_name: string;
    phone_e164: string;
  };
}

interface TripManifestSnapshot {
  id: string;
  schedule_id: string;
  total_passengers: number;
  actual_distance_km: number;
  actual_duration_min: number;
  gross_revenue_kobo: number;
  net_driver_payout_kobo: number;
  lease_covered: boolean;
  manifest_locked: boolean;
  created_at: string;
  driver: {
    full_name: string;
  };
}

export default function AdminDispatchDashboard() {
  const supabase = createClient();

  // Real-Time Active Fleet States
  const [schedules, setSchedules] = useState<VehicleSchedule[]>([]);
  const [manifests, setManifests] = useState<TripManifestSnapshot[]>([]);
  const [selectedSchedule, setSelectedSchedule] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [systemMessage, setSystemMessage] = useState<string | null>(null);

  // Filter configuration states
  const [classFilter, setClassFilter] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  // ─────────────────────────────────────────────────────────────
  // RECOVERY & FETCH SUBSYSTEMS
  // ─────────────────────────────────────────────────────────────

  const fetchOperationalData = useCallback(async () => {
    try {
      setIsLoading(true);

      // Pull schedules mapped to relational profiles
      let scheduleQuery = supabase
        .from<any, any>("vehicle_schedules")
        .select(
          `
          id, driver_id, vehicle_class, service_category, scheduled_departure,
          estimated_arrival, actual_departure, total_seats, seats_available, status, daily_trip_count,
          origin:origin_id(id, name, short_code, lat, lng),
          destination:destination_id(id, name, short_code, lat, lng),
          driver:driver_id(full_name, phone_e164)
        `
        )
        .order("scheduled_departure", { ascending: true });

      if (classFilter !== "ALL") {
        scheduleQuery = scheduleQuery.eq("vehicle_class", classFilter);
      }
      if (statusFilter !== "ALL") {
        scheduleQuery = scheduleQuery.eq("status", statusFilter);
      }

      const { data: schedData, error: schedErr } = await scheduleQuery;
      if (schedErr) throw schedErr;
      setSchedules((schedData as unknown as VehicleSchedule[]) ?? []);

      // Pull accompanying manifest snapshots targeting financial bounds
      const { data: manifestData, error: mfErr } = await supabase
        .from("trip_manifests" as any)
        .select(
          `
          id, schedule_id, total_passengers, actual_distance_km, actual_duration_min,
          gross_revenue_kobo, net_driver_payout_kobo, lease_covered, manifest_locked, created_at,
          driver:driver_id(full_name)
        `
        )
        .order("created_at", { ascending: false })
        .limit(20);

      if (mfErr) throw mfErr;
      setManifests((manifestData as unknown as TripManifestSnapshot[]) ?? []);
    } catch (err: any) {
      setSystemMessage(
        `[CRITICAL ERROR]: ${err.message ?? "Failed to pull engine telemetry states"}`
      );
    } finally {
      setIsLoading(false);
    }
  }, [classFilter, statusFilter, supabase]);

  useEffect(() => {
    fetchOperationalData();

    // Establish live listener configuration boundaries
    const channel = supabase
      .channel("table-db-dispatch-sync")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "vehicle_schedules" },
        () => {
          fetchOperationalData();
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "trip_manifests" },
        () => {
          fetchOperationalData();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchOperationalData, supabase]);

  // ─────────────────────────────────────────────────────────────
  // CONTROLLER ACTIONS
  // ─────────────────────────────────────────────────────────────

  const advanceScheduleState = async (
    id: string,
    currentStatus: AssignmentStatus
  ) => {
    let nextState: AssignmentStatus = "STAGING";
    const updatePayload: any = {};

    if (currentStatus === "SCHEDULED") {
      nextState = "STAGING";
    } else if (currentStatus === "STAGING") {
      nextState = "BOARDING";
    } else if (currentStatus === "BOARDING") {
      nextState = "IN_TRANSIT";
      updatePayload.actual_departure = new Date().toISOString();
    } else if (currentStatus === "IN_TRANSIT") {
      nextState = "ARRIVED";
      updatePayload.actual_arrival = new Date().toISOString();
    } else if (currentStatus === "ARRIVED") {
      nextState = "COMPLETED";
    } else {
      return; // Terminal state configuration
    }

    updatePayload.status = nextState;
    updatePayload.updated_at = new Date().toISOString();

    const { error } = await supabase
      .from("vehicle_schedules" as any)
      .update(updatePayload)
      .eq("id", id);

    if (error) {
      setSystemMessage(`[MUTATION ERROR]: ${error.message}`);
    } else {
      fetchOperationalData();
    }
  };

  const forceAbortTrip = async (id: string) => {
    const { error } = await supabase
      .from("vehicle_schedules" as any)
      .update({
        status: "ABORTED",
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);

    if (error) {
      setSystemMessage(`[ABORT FAILURE]: ${error.message}`);
    } else {
      fetchOperationalData();
    }
  };

  // ─────────────────────────────────────────────────────────────
  // FORMATTING REPOSITORIES (Strict Fixed-Point Focus)
  // ─────────────────────────────────────────────────────────────

  const fmt = (kobo: number) => {
    return `₦${(kobo / 100).toLocaleString("en-NG", { minimumFractionDigits: 2 })}`;
  };

  const fmtDate = (iso: string | null) => {
    if (!iso) return "—";
    return new Date(iso).toLocaleTimeString("en-NG", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-300 antialiased p-6 font-sans">
      {/* HEADER NODES */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between pb-6 border-b border-slate-900 mb-6 gap-4">
        <div>
          <h1 className="text-slate-200 text-lg font-mono tracking-wider font-bold">
            GLYDN // DISPATCH CONTROLLER
          </h1>
          <p className="text-slate-500 text-xs mt-0.5">
            Lagos Mobility-as-a-Service Hub & Manifest Routing Engine
          </p>
        </div>

        {/* FILTERS PANEL */}
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="bg-slate-900 border border-slate-800 text-slate-300 text-xs px-3 py-1.5 rounded-lg focus:outline-none focus:border-slate-700 font-mono"
          >
            <option value="ALL">ALL FLEET CLASSES</option>
            <option value="ECONOMY_B">ECONOMY_B (TRANSIT)</option>
            <option value="ECONOMY_A">ECONOMY_A (MIDIBUS)</option>
            <option value="BUSINESS_B">BUSINESS_B (MINIBUS)</option>
            <option value="BUSINESS_A">BUSINESS_A (MICROBUS)</option>
            <option value="FIRST_A_MINUS">FIRST_A_MINUS (MPV)</option>
            <option value="FIRST_A_PLUS">FIRST_A_PLUS (SEDAN)</option>
            <option value="PREMIUM">PREMIUM (SUV)</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-900 border border-slate-800 text-slate-300 text-xs px-3 py-1.5 rounded-lg focus:outline-none focus:border-slate-700 font-mono"
          >
            <option value="ALL">ALL STATUSES</option>
            <option value="SCHEDULED">SCHEDULED</option>
            <option value="STAGING">STAGING</option>
            <option value="BOARDING">BOARDING</option>
            <option value="IN_TRANSIT">IN_TRANSIT</option>
            <option value="ARRIVED">ARRIVED</option>
            <option value="COMPLETED">COMPLETED</option>
            <option value="ABORTED">ABORTED</option>
          </select>

          <button
            onClick={fetchOperationalData}
            className="bg-slate-900 hover:bg-slate-800 border border-slate-800 px-3 py-1.5 rounded-lg text-xs text-slate-400 font-mono transition-colors"
          >
            SYNC
          </button>
        </div>
      </div>

      {/* ERROR CORNER */}
      {systemMessage && (
        <div className="bg-red-950/40 border border-red-900/60 text-red-400 text-xs px-4 py-2.5 rounded-xl mb-6 font-mono flex items-center justify-between">
          <span>{systemMessage}</span>
          <button
            onClick={() => setSystemMessage(null)}
            className="text-red-600 hover:text-red-400 text-sm font-bold"
          >
            ×
          </button>
        </div>
      )}

      {/* CORE OPERATIONAL HUB DISPLAY GRID */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* LEFT & CENTER INTERFACES: SCHEDULE TRACKER */}
        <div className="xl:col-span-2 space-y-4">
          <div className="bg-slate-900/40 border border-slate-900 rounded-xl overflow-hidden">
            <div className="bg-slate-900/60 px-4 py-3 border-b border-slate-900 flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-slate-400 tracking-wide">
                ACTIVE ROUTING GRAPHS ({schedules.length})
              </span>
              {isLoading && (
                <span className="text-[10px] font-mono text-slate-600 animate-pulse">
                  READING TRANSIT BUFFERS...
                </span>
              )}
            </div>

            {schedules.length === 0 ? (
              <div className="p-8 text-center text-slate-600 text-xs font-mono">
                No active schedules match the selected filters.
              </div>
            ) : (
              <div className="divide-y divide-slate-900">
                {schedules.map((s) => {
                  const isSelected = selectedSchedule === s.id;
                  return (
                    <div
                      key={s.id}
                      className={`p-4 transition-colors cursor-pointer ${
                        isSelected ? "bg-slate-900/30" : "hover:bg-slate-900/10"
                      }`}
                      onClick={() => setSelectedSchedule(s.id)}
                    >
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-slate-200 text-xs font-mono font-medium">
                              {s.driver?.full_name ?? "UNKNOWN OPERATOR"}
                            </span>
                            <span className="bg-slate-800 text-slate-400 text-[9px] font-mono px-1.5 py-0.5 rounded">
                              {s.vehicle_class}
                            </span>
                            <span className="bg-slate-900 text-slate-500 text-[9px] font-mono px-1.5 py-0.5 rounded border border-slate-800">
                              {s.service_category.replace("_", " ")}
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-mono">
                            <span className="text-emerald-500 font-bold">
                              {s.origin?.short_code ?? "???"}
                            </span>
                            <span className="text-slate-600">→</span>
                            <span className="text-amber-500 font-bold">
                              {s.destination?.short_code ?? "???"}
                            </span>
                            <span className="text-slate-600 ml-2">|</span>
                            <span className="text-slate-500 text-[11px] ml-1">
                              Dep: {fmtDate(s.scheduled_departure)}
                            </span>
                          </div>
                        </div>

                        {/* STATUS SEALS AND MUTATION ENGINE */}
                        <div className="flex items-center gap-3 justify-between md:justify-end">
                          <div className="text-right font-mono">
                            <p className="text-[10px] text-slate-500">
                              SEATS FREE
                            </p>
                            <p
                              className={`text-xs font-bold ${
                                s.seats_available === 0
                                  ? "text-red-400"
                                  : "text-emerald-400"
                              }`}
                            >
                              {s.seats_available} / {s.total_seats}
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            <span
                              className={`text-[10px] font-mono px-2 py-1 rounded border ${
                                s.status === "IN_TRANSIT"
                                  ? "bg-emerald-950/20 border-emerald-900/60 text-emerald-400"
                                  : s.status === "BOARDING"
                                  ? "bg-amber-950/20 border-amber-900/60 text-amber-400"
                                  : s.status === "STAGING"
                                  ? "bg-blue-950/20 border-blue-900/60 text-blue-400"
                                  : s.status === "COMPLETED"
                                  ? "bg-slate-800/40 border-slate-700/40 text-slate-500"
                                  : "bg-slate-900 border-slate-800 text-slate-400"
                              }`}
                            >
                              {s.status}
                            </span>

                            {s.status !== "COMPLETED" &&
                              s.status !== "CANCELLED" &&
                              s.status !== "ABORTED" && (
                                <div className="flex items-center gap-1">
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      advanceScheduleState(s.id, s.status);
                                    }}
                                    className="bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-mono px-2 py-1 rounded transition-colors"
                                  >
                                    ADVANCE
                                  </button>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      forceAbortTrip(s.id);
                                    }}
                                    className="bg-red-950/20 hover:bg-red-900/30 text-red-400/80 text-[10px] font-mono px-1.5 py-1 rounded border border-red-900/20 transition-colors"
                                  >
                                    ABORT
                                  </button>
                                </div>
                              )}
                          </div>
                        </div>
                      </div>

                      {/* EXPANDED SUB-CONGRUENCY PARAMETERS */}
                      {isSelected && (
                        <div className="mt-3 pt-3 border-t border-slate-900/60 grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-mono text-slate-500">
                          <div>
                            <span className="text-slate-600 block text-[9px]">
                              SCHEDULE ID
                            </span>
                            <span className="text-slate-400 selection:bg-slate-800">
                              {s.id.slice(0, 8)}...
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-600 block text-[9px]">
                              ORIGIN HUB
                            </span>
                            <span className="text-slate-400 truncate block">
                              {s.origin?.name ?? "—"}
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-600 block text-[9px]">
                              DESTINATION HUB
                            </span>
                            <span className="text-slate-400 truncate block">
                              {s.destination?.name ?? "—"}
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-600 block text-[9px]">
                              DAILY TRACK
                            </span>
                            <span className="text-slate-400">
                              Trip count: {s.daily_trip_count}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT SIDEBAR PANEL: SNAPSHOT METRICS & ACCOUNTING */}
        <div className="space-y-4">
          <div className="bg-slate-900/40 border border-slate-900 rounded-xl overflow-hidden">
            <div className="bg-slate-900/60 px-4 py-3 border-b border-slate-900">
              <h2 className="text-xs font-mono font-bold text-slate-400 tracking-wide">
                LIVE AUDIT REVENUE STREAM
              </h2>
            </div>

            {manifests.length === 0 ? (
              <div className="p-6 text-center text-slate-600 text-xs font-mono">
                No trip manifests recorded in current cycle.
              </div>
            ) : (
              <div className="divide-y divide-slate-900 max-h-[580px] overflow-y-auto">
                {manifests.map((m) => (
                  <div
                    key={m.id}
                    className="p-3.5 space-y-1.5 hover:bg-slate-900/10 transition-colors"
                  >
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-slate-300 font-medium truncate max-w-[140px]">
                        {m.driver?.full_name ?? "Operator Profile"}
                      </span>
                      <span className="text-emerald-400 font-bold">
                        {fmt(m.gross_revenue_kobo)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[11px] font-mono text-slate-500">
                      <span>
                        Pax:{" "}
                        <strong className="text-slate-400">
                          {m.total_passengers}
                        </strong>{" "}
                        | {Number(m.actual_distance_km).toFixed(1)}km
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px]">
                          {fmtDate(m.created_at)}
                        </span>
                        <span
                          className={`text-[9px] px-1 rounded ${
                            m.lease_covered
                              ? "bg-emerald-950/30 text-emerald-500 border border-emerald-900/40"
                              : "bg-red-950/30 text-red-500 border border-red-900/40"
                          }`}
                        >
                          {m.lease_covered ? "✓ COVERED" : "✗ ARREARS"}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[10px] font-mono pt-1 text-slate-600 border-t border-slate-900/40">
                      <span>
                        Net Payout:{" "}
                        <strong className="text-slate-400">
                          {fmt(m.net_driver_payout_kobo)}
                        </strong>
                      </span>
                      {m.manifest_locked && (
                        <span className="text-slate-600 uppercase tracking-wider text-[8px]">
                          🔒 ARCHIVED
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}