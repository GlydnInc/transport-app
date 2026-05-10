"use client";

/**
 * page.tsx — Rider Dashboard
 *
 * Location: src/app/dashboard/page.tsx
 *
 * A flight-booking style dashboard for riders.
 * Wires together: logic.ts, booking-engine.ts, kyc.ts
 */

import { useState, useCallback } from "react";
import {
  Plane,
  MapPin,
  Clock,
  Luggage,
  ShieldCheck,
  AlertCircle,
  ChevronRight,
  Plus,
  Minus,
  ArrowRight,
  Zap,
  Navigation,
  Package,
  CheckCircle2,
  XCircle,
  Loader2,
  Upload,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  calculateETA,
  formatETA,
  formatDuration,
  type RouteType,
  type TrafficLevel,
  type WeatherCondition,
  type ETAResult,
} from "@/lib/logic";
import {
  calculateBaggageFee,
  calculatePrice,
  generateBookingRef,
  formatPence,
  BAGGAGE_POLICY,
  type BaggageTier,
  type BookingLeg,
} from "@/lib/booking-engine";
import {
  DOCUMENT_LABELS,
  VERIFICATION_STATUS_LABELS,
  KYC_REQUIRED_DOCUMENTS,
  type DocumentType,
  type VerificationStatus,
} from "@/lib/kyc";

// ─────────────────────────────────────────────
// LOCAL TYPES
// ─────────────────────────────────────────────

type Tab = "BOOK" | "MY_TRIPS" | "KYC" | "BAGGAGE";

interface BaggageEntry {
  id: string;
  weightKg: number;
  description: string;
}

interface StopoverEntry {
  id: string;
  locationName: string;
  address: string;
}

interface DocumentUploadState {
  type: DocumentType;
  file: File | null;
  status: "idle" | "uploading" | "done" | "error";
  errorMessage?: string;
}

// ─────────────────────────────────────────────
// CONSTANTS
// ─────────────────────────────────────────────

const MOCK_KYC_STATUS: VerificationStatus = "UNVERIFIED";
const MOCK_TRIPS = [
  {
    ref: "TSAB4X2R",
    from: "Central Station",
    to: "Airport Terminal 2",
    date: "2025-08-14",
    time: "09:45",
    status: "COMPLETED",
    fare: "£14.80",
    routeType: "LINEAR" as RouteType,
  },
  {
    ref: "TSKQM7YP",
    from: "42 Park Lane",
    to: "City Hub Bus Stop",
    date: "2025-08-22",
    time: "17:20",
    status: "CONFIRMED",
    fare: "£8.64",
    routeType: "CURVY" as RouteType,
  },
];

// ─────────────────────────────────────────────
// SUB-COMPONENTS
// ─────────────────────────────────────────────

function StatusBadge({
  status,
}: {
  status: "COMPLETED" | "CONFIRMED" | "ACTIVE" | "CANCELLED" | string;
}) {
  const map: Record<string, { label: string; className: string }> = {
    COMPLETED: {
      label: "Completed",
      className: "bg-emerald-900/40 text-emerald-400 border-emerald-800",
    },
    CONFIRMED: {
      label: "Confirmed",
      className: "bg-sky-900/40 text-sky-400 border-sky-800",
    },
    ACTIVE: {
      label: "In Progress",
      className: "bg-amber-900/40 text-amber-400 border-amber-800",
    },
    CANCELLED: {
      label: "Cancelled",
      className: "bg-red-900/40 text-red-400 border-red-800",
    },
  };
  const config = map[status] ?? {
    label: status,
    className: "bg-slate-800 text-slate-400 border-slate-700",
  };
  return (
    <span
      className={cn(
        "text-xs font-medium px-2.5 py-0.5 rounded-full border",
        config.className
      )}
    >
      {config.label}
    </span>
  );
}

function RouteTypePill({ type }: { type: RouteType }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border",
        type === "LINEAR"
          ? "bg-purple-900/30 text-purple-400 border-purple-800"
          : "bg-teal-900/30 text-teal-400 border-teal-800"
      )}
    >
      {type === "LINEAR" ? (
        <Navigation className="w-3 h-3" />
      ) : (
        <Zap className="w-3 h-3" />
      )}
      {type === "LINEAR" ? "Linear" : "Curvy"}
    </span>
  );
}

function SectionCard({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "bg-slate-900 border border-slate-800 rounded-2xl p-6",
        className
      )}
    >
      {children}
    </div>
  );
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-1.5">
      {children}
    </label>
  );
}

function TextInput({
  placeholder,
  value,
  onChange,
  icon: Icon,
  className,
}: {
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  icon?: React.ElementType;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 focus-within:border-sky-500 transition-colors",
        className
      )}
    >
      {Icon && <Icon className="w-4 h-4 text-slate-500 shrink-0" />}
      <input
        className="bg-transparent text-sm text-white placeholder-slate-500 outline-none w-full"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

// ─────────────────────────────────────────────
// TAB: BOOK A RIDE
// ─────────────────────────────────────────────

function BookTab() {
  const [routeType, setRouteType] = useState<RouteType>("LINEAR");
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [stopovers, setStopovers] = useState<StopoverEntry[]>([]);
  const [traffic, setTraffic] = useState<TrafficLevel>("MODERATE");
  const [weather, setWeather] = useState<WeatherCondition>("CLEAR");
  const [baggage, setBaggage] = useState<BaggageEntry[]>([]);
  const [etaResult, setEtaResult] = useState<ETAResult | null>(null);
  const [price, setPrice] = useState<ReturnType<typeof calculatePrice> | null>(
    null
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [booked, setBooked] = useState(false);
  const [bookingRef, setBookingRef] = useState("");

  const addStopover = () => {
    setStopovers((s) => [
      ...s,
      { id: crypto.randomUUID(), locationName: "", address: "" },
    ]);
  };

  const removeStopover = (id: string) =>
    setStopovers((s) => s.filter((x) => x.id !== id));

  const updateStopover = (
    id: string,
    field: keyof StopoverEntry,
    value: string
  ) =>
    setStopovers((s) =>
      s.map((x) => (x.id === id ? { ...x, [field]: value } : x))
    );

  const addBaggage = () =>
    setBaggage((b) => [
      ...b,
      { id: crypto.randomUUID(), weightKg: 5, description: "" },
    ]);

  const removeBaggage = (id: string) =>
    setBaggage((b) => b.filter((x) => x.id !== id));

  const updateBaggage = (
    id: string,
    field: keyof BaggageEntry,
    value: string | number
  ) =>
    setBaggage((b) =>
      b.map((x) => (x.id === id ? { ...x, [field]: value } : x))
    );

  const handleSearch = useCallback(async () => {
    if (!origin || !destination) {
      setError("Please enter both origin and destination.");
      return;
    }
    setError(null);
    setLoading(true);
    setEtaResult(null);
    setPrice(null);

    try {
      // Simulate coordinates from address (production: geocode API)
      const originCoords = { lat: 51.5074 + Math.random() * 0.1, lng: -0.1278 + Math.random() * 0.1 };
      const destCoords = { lat: 51.5074 + Math.random() * 0.1, lng: -0.1278 + Math.random() * 0.1 };

      const routeStops = stopovers.map((s) => ({
        type: routeType === "CURVY" ? ("STREET_PICKUP" as const) : ("BUS_STOP" as const),
        busStop:
          routeType === "LINEAR"
            ? {
                id: s.id,
                name: s.locationName || "Bus Stop",
                coordinates: {
                  lat: 51.5074 + Math.random() * 0.05,
                  lng: -0.1278 + Math.random() * 0.05,
                },
                dwellTimeSeconds: 30,
              }
            : undefined,
        streetPickup:
          routeType === "CURVY"
            ? {
                address: s.address || s.locationName,
                coordinates: {
                  lat: 51.5074 + Math.random() * 0.05,
                  lng: -0.1278 + Math.random() * 0.05,
                },
                walkMetresToJunction: 80,
              }
            : undefined,
      }));

      const eta = calculateETA({
        routeType,
        origin: originCoords,
        destination: destCoords,
        stops: routeStops,
        traffic,
        weather,
        departureTime: new Date(),
      });

      setEtaResult(eta);

      // Calculate baggage fees
      const baggageItems = baggage.map((b) =>
        calculateBaggageFee({
          id: b.id,
          weightKg: b.weightKg,
          description: b.description,
        })
      );

      const leg: BookingLeg = {
        legNumber: 1,
        originName: origin,
        destinationName: destination,
        routeType,
        distanceKm: eta.totalDistanceKm,
        baseFarePence: 0,
        stopovers: stopovers.map((s) => ({
          id: s.id,
          locationName: s.locationName,
          address: s.address,
          scheduledDeparture: new Date().toISOString(),
          waitMinutes: 2,
          stopoverFeePence: 300,
        })),
        passengers: [
          {
            id: "p1",
            type: "ADULT",
            firstName: "Rider",
            lastName: "User",
            dateOfBirth: "1990-01-01",
            kycVerified: false,
          },
        ],
        baggage: baggageItems,
      };

      const priceResult = calculatePrice([leg]);
      setPrice(priceResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred.");
    } finally {
      setLoading(false);
    }
  }, [origin, destination, routeType, stopovers, baggage, traffic, weather]);

  const handleBook = () => {
    const ref = generateBookingRef();
    setBookingRef(ref);
    setBooked(true);
  };

  if (booked && etaResult && price) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/20 rounded-full flex items-center justify-center mb-6">
          <CheckCircle2 className="w-8 h-8 text-emerald-400" />
        </div>
        <h2 className="text-2xl font-bold mb-2">Booking Confirmed</h2>
        <p className="text-slate-400 mb-1">
          Flight code:{" "}
          <span className="text-white font-mono">{etaResult.flightCode}</span>
        </p>
        <p className="text-slate-400 mb-6">
          Booking ref:{" "}
          <span className="text-white font-mono">{bookingRef}</span>
        </p>
        <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 w-full max-w-sm text-left mb-6">
          <div className="flex justify-between text-sm mb-3">
            <span className="text-slate-400">From</span>
            <span className="font-medium">{origin}</span>
          </div>
          <div className="flex justify-between text-sm mb-3">
            <span className="text-slate-400">To</span>
            <span className="font-medium">{destination}</span>
          </div>
          <div className="flex justify-between text-sm mb-3">
            <span className="text-slate-400">ETA</span>
            <span className="font-medium">
              {formatDuration(etaResult.adjustedDurationMinutes)}
            </span>
          </div>
          <div className="border-t border-slate-700 pt-3 flex justify-between">
            <span className="text-slate-400 text-sm">Total</span>
            <span className="font-bold text-lg">{price.formattedTotal}</span>
          </div>
        </div>
        <button
          onClick={() => {
            setBooked(false);
            setEtaResult(null);
            setPrice(null);
            setOrigin("");
            setDestination("");
            setStopovers([]);
            setBaggage([]);
          }}
          className="text-sky-400 text-sm hover:text-sky-300 transition-colors"
        >
          Book another ride
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Route Type */}
      <SectionCard>
        <FieldLabel>Route Type</FieldLabel>
        <div className="grid grid-cols-2 gap-3">
          {(["LINEAR", "CURVY"] as RouteType[]).map((t) => (
            <button
              key={t}
              onClick={() => setRouteType(t)}
              className={cn(
                "flex flex-col items-start gap-1 p-4 rounded-xl border text-left transition-all",
                routeType === t
                  ? "border-sky-500 bg-sky-500/10"
                  : "border-slate-700 bg-slate-800 hover:border-slate-600"
              )}
            >
              <div className="flex items-center gap-2">
                {t === "LINEAR" ? (
                  <Navigation className="w-4 h-4 text-sky-400" />
                ) : (
                  <Zap className="w-4 h-4 text-teal-400" />
                )}
                <span className="font-semibold text-sm">
                  {t === "LINEAR" ? "Linear" : "Curvy"}
                </span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                {t === "LINEAR"
                  ? "Stops at official bus stops only. Fastest route."
                  : "Street-to-street pickup. Drops at a bus stop terminal."}
              </p>
            </button>
          ))}
        </div>
      </SectionCard>

      {/* Origin & Destination */}
      <SectionCard>
        <FieldLabel>Journey</FieldLabel>
        <div className="space-y-3">
          <TextInput
            placeholder="Pickup location"
            value={origin}
            onChange={setOrigin}
            icon={MapPin}
          />
          {stopovers.map((s, i) => (
            <div key={s.id} className="flex gap-2">
              <TextInput
                placeholder={
                  routeType === "CURVY"
                    ? `Pickup address ${i + 1}`
                    : `Bus stop ${i + 1}`
                }
                value={s.locationName}
                onChange={(v) => updateStopover(s.id, "locationName", v)}
                icon={MapPin}
                className="flex-1"
              />
              <button
                onClick={() => removeStopover(s.id)}
                className="p-3 bg-slate-800 border border-slate-700 rounded-xl text-slate-400 hover:text-red-400 hover:border-red-800 transition-colors"
              >
                <Minus className="w-4 h-4" />
              </button>
            </div>
          ))}
          <TextInput
            placeholder="Drop-off location"
            value={destination}
            onChange={setDestination}
            icon={MapPin}
          />
          <button
            onClick={addStopover}
            className="flex items-center gap-2 text-sky-400 text-sm hover:text-sky-300 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add stopover
          </button>
        </div>
      </SectionCard>

      {/* Conditions */}
      <SectionCard>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <FieldLabel>Traffic</FieldLabel>
            <select
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-3 text-sm text-white outline-none focus:border-sky-500 transition-colors"
              value={traffic}
              onChange={(e) => setTraffic(e.target.value as TrafficLevel)}
            >
              <option value="FREE">Free flow</option>
              <option value="MODERATE">Moderate</option>
              <option value="HEAVY">Heavy</option>
              <option value="GRIDLOCK">Gridlock</option>
            </select>
          </div>
          <div>
            <FieldLabel>Weather</FieldLabel>
            <select
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-3 text-sm text-white outline-none focus:border-sky-500 transition-colors"
              value={weather}
              onChange={(e) => setWeather(e.target.value as WeatherCondition)}
            >
              <option value="CLEAR">Clear</option>
              <option value="RAIN">Light rain</option>
              <option value="HEAVY_RAIN">Heavy rain</option>
              <option value="FOG">Fog</option>
              <option value="STORM">Storm</option>
              <option value="SNOW">Snow</option>
            </select>
          </div>
        </div>
      </SectionCard>

      {/* Baggage */}
      <SectionCard>
        <div className="flex items-center justify-between mb-4">
          <FieldLabel>Baggage</FieldLabel>
          <button
            onClick={addBaggage}
            className="flex items-center gap-1.5 text-xs text-sky-400 hover:text-sky-300 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Add item
          </button>
        </div>
        {baggage.length === 0 ? (
          <p className="text-sm text-slate-500">
            No baggage added. First 7 kg is always free.
          </p>
        ) : (
          <div className="space-y-3">
            {baggage.map((b) => {
              const item = calculateBaggageFee({
                id: b.id,
                weightKg: b.weightKg,
                description: b.description,
              });
              return (
                <div
                  key={b.id}
                  className="flex items-center gap-3 bg-slate-800 rounded-xl p-3 border border-slate-700"
                >
                  <Package className="w-4 h-4 text-slate-400 shrink-0" />
                  <input
                    type="number"
                    min={0.1}
                    max={50}
                    step={0.5}
                    value={b.weightKg}
                    onChange={(e) =>
                      updateBaggage(b.id, "weightKg", parseFloat(e.target.value) || 1)
                    }
                    className="w-16 bg-transparent text-sm text-white outline-none border-b border-slate-600 pb-0.5"
                  />
                  <span className="text-xs text-slate-500">kg</span>
                  <span
                    className={cn(
                      "text-xs px-2 py-0.5 rounded-full border ml-auto",
                      item.tier === "LIGHT"
                        ? "text-emerald-400 border-emerald-800 bg-emerald-900/30"
                        : item.tier === "STANDARD"
                        ? "text-amber-400 border-amber-800 bg-amber-900/30"
                        : "text-red-400 border-red-800 bg-red-900/30"
                    )}
                  >
                    {item.tier} · {item.feePence === 0 ? "Free" : formatPence(item.feePence)}
                  </span>
                  <button
                    onClick={() => removeBaggage(b.id)}
                    className="text-slate-500 hover:text-red-400 transition-colors"
                  >
                    <XCircle className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </SectionCard>

      {/* Error */}
      {error && (
        <div className="flex items-start gap-3 bg-red-900/20 border border-red-800 rounded-xl p-4 text-sm text-red-400">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      {/* Search button */}
      <button
        onClick={handleSearch}
        disabled={loading}
        className={cn(
          "w-full flex items-center justify-center gap-2 py-4 rounded-xl font-semibold text-sm transition-all",
          loading
            ? "bg-slate-700 text-slate-400 cursor-not-allowed"
            : "bg-sky-500 hover:bg-sky-400 text-white"
        )}
      >
        {loading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Calculating route...
          </>
        ) : (
          <>
            <Plane className="w-4 h-4" />
            Find my ride
          </>
        )}
      </button>

      {/* Results */}
      {etaResult && price && (
        <SectionCard className="border-sky-900">
          <div className="flex items-center justify-between mb-5">
            <div>
              <p className="text-xs text-slate-400 mb-1">
                Flight code:{" "}
                <span className="font-mono text-sky-400">
                  {etaResult.flightCode}
                </span>
              </p>
              <div className="flex items-center gap-2">
                <RouteTypePill type={etaResult.routeType} />
                <span
                  className={cn(
                    "text-xs px-2 py-0.5 rounded-full border",
                    etaResult.confidence === "HIGH"
                      ? "text-emerald-400 border-emerald-800"
                      : etaResult.confidence === "MEDIUM"
                      ? "text-amber-400 border-amber-800"
                      : "text-red-400 border-red-800"
                  )}
                >
                  {etaResult.confidence} confidence
                </span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold">{price.formattedTotal}</p>
              <p className="text-xs text-slate-400">inc. VAT</p>
            </div>
          </div>

          {/* ETA Strip */}
          <div className="grid grid-cols-3 gap-3 mb-5">
            <div className="bg-slate-800 rounded-xl p-3 text-center">
              <Clock className="w-4 h-4 text-sky-400 mx-auto mb-1" />
              <p className="text-lg font-bold">
                {formatDuration(etaResult.adjustedDurationMinutes)}
              </p>
              <p className="text-xs text-slate-500">Journey time</p>
            </div>
            <div className="bg-slate-800 rounded-xl p-3 text-center">
              <Navigation className="w-4 h-4 text-emerald-400 mx-auto mb-1" />
              <p className="text-lg font-bold">{etaResult.totalDistanceKm} km</p>
              <p className="text-xs text-slate-500">Distance</p>
            </div>
            <div className="bg-slate-800 rounded-xl p-3 text-center">
              <Plane className="w-4 h-4 text-purple-400 mx-auto mb-1" />
              <p className="text-lg font-bold">
                {formatETA(etaResult.estimatedArrivalISO)}
              </p>
              <p className="text-xs text-slate-500">Arrives at</p>
            </div>
          </div>

          {/* Delays */}
          {(etaResult.trafficDelayMinutes > 0 ||
            etaResult.weatherDelayMinutes > 0) && (
            <div className="bg-amber-900/20 border border-amber-800 rounded-xl p-3 mb-5 flex items-start gap-3">
              <AlertCircle className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
              <p className="text-xs text-amber-300">
                {etaResult.trafficDelayMinutes > 0 &&
                  `+${etaResult.trafficDelayMinutes}m traffic delay. `}
                {etaResult.weatherDelayMinutes > 0 &&
                  `+${etaResult.weatherDelayMinutes}m weather delay.`}
              </p>
            </div>
          )}

          {/* Price breakdown */}
          <div className="space-y-2 border-t border-slate-800 pt-4 mb-5">
            {price.lineItems.map((item, i) => (
              <div
                key={i}
                className="flex justify-between text-sm"
              >
                <span className="text-slate-400">{item.label}</span>
                <span className={item.label.startsWith("VAT") ? "text-slate-400" : "text-white"}>
                  {item.formattedAmount}
                </span>
              </div>
            ))}
          </div>

          <button
            onClick={handleBook}
            className="w-full flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-white font-semibold py-3.5 rounded-xl text-sm transition-colors"
          >
            <CheckCircle2 className="w-4 h-4" />
            Confirm & Book
            <ArrowRight className="w-4 h-4 ml-auto" />
          </button>
        </SectionCard>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────
// TAB: MY TRIPS
// ─────────────────────────────────────────────

function MyTripsTab() {
  return (
    <div className="space-y-4">
      {MOCK_TRIPS.map((trip) => (
        <SectionCard key={trip.ref} className="hover:border-slate-700 transition-colors cursor-pointer">
          <div className="flex items-start justify-between mb-3">
            <div>
              <p className="font-mono text-xs text-slate-500 mb-1">{trip.ref}</p>
              <div className="flex items-center gap-2">
                <StatusBadge status={trip.status} />
                <RouteTypePill type={trip.routeType} />
              </div>
            </div>
            <p className="text-lg font-bold">{trip.fare}</p>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <div className="flex flex-col items-center gap-1">
              <div className="w-2 h-2 rounded-full bg-sky-400" />
              <div className="w-0.5 h-6 bg-slate-700" />
              <div className="w-2 h-2 rounded-full bg-emerald-400" />
            </div>
            <div className="space-y-3">
              <p className="text-slate-300">{trip.from}</p>
              <p className="text-slate-300">{trip.to}</p>
            </div>
            <div className="ml-auto text-right">
              <p className="text-xs text-slate-500">{trip.date}</p>
              <p className="text-sm font-medium">{trip.time}</p>
            </div>
          </div>
          <button className="mt-3 flex items-center gap-1.5 text-xs text-sky-400 hover:text-sky-300 transition-colors">
            View details <ChevronRight className="w-3 h-3" />
          </button>
        </SectionCard>
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────
// TAB: KYC VERIFICATION
// ─────────────────────────────────────────────

function KYCTab() {
  const requiredDocs = KYC_REQUIRED_DOCUMENTS["RIDER"];
  const [docStates, setDocStates] = useState<DocumentUploadState[]>(
    requiredDocs.map((type) => ({ type, file: null, status: "idle" }))
  );

  const handleFileChange = (
    type: DocumentType,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0] ?? null;
    setDocStates((s) =>
      s.map((d) =>
        d.type === type ? { ...d, file, status: "idle", errorMessage: undefined } : d
      )
    );
  };

  const handleUpload = async (type: DocumentType) => {
    const docState = docStates.find((d) => d.type === type);
    if (!docState?.file) return;

    // Validate
    const allowed = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
    if (!allowed.includes(docState.file.type)) {
      setDocStates((s) =>
        s.map((d) =>
          d.type === type
            ? { ...d, status: "error", errorMessage: "Invalid file type." }
            : d
        )
      );
      return;
    }

    if (docState.file.size > 10 * 1024 * 1024) {
      setDocStates((s) =>
        s.map((d) =>
          d.type === type
            ? { ...d, status: "error", errorMessage: "File exceeds 10MB limit." }
            : d
        )
      );
      return;
    }

    setDocStates((s) =>
      s.map((d) => (d.type === type ? { ...d, status: "uploading" } : d))
    );

    // Simulate upload (replace with real S3 presigned URL upload)
    await new Promise((r) => setTimeout(r, 1500));

    setDocStates((s) =>
      s.map((d) => (d.type === type ? { ...d, status: "done" } : d))
    );
  };

  const allDone = docStates.every((d) => d.status === "done");

  return (
    <div className="space-y-6">
      {/* Status banner */}
      <div
        className={cn(
          "flex items-center gap-3 p-4 rounded-xl border text-sm",
          allDone
            ? "bg-emerald-900/20 border-emerald-800 text-emerald-400"
            : "bg-amber-900/20 border-amber-800 text-amber-400"
        )}
      >
        <ShieldCheck className="w-5 h-5 shrink-0" />
        <div>
          <p className="font-semibold">
            {allDone
              ? "Documents submitted — under review"
              : `Identity Verification: ${VERIFICATION_STATUS_LABELS[MOCK_KYC_STATUS]}`}
          </p>
          <p className="text-xs mt-0.5 opacity-80">
            {allDone
              ? "We'll notify you within 24 hours."
              : "Upload the documents below to verify your identity and start booking."}
          </p>
        </div>
      </div>

      {/* Documents */}
      <div className="space-y-4">
        {docStates.map((doc) => (
          <SectionCard key={doc.type}>
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className="font-medium text-sm">
                  {DOCUMENT_LABELS[doc.type]}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  JPEG, PNG, PDF · Max 10MB
                </p>
              </div>
              {doc.status === "done" ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              ) : doc.status === "uploading" ? (
                <Loader2 className="w-5 h-5 text-sky-400 animate-spin" />
              ) : doc.status === "error" ? (
                <XCircle className="w-5 h-5 text-red-400" />
              ) : (
                <Upload className="w-5 h-5 text-slate-500" />
              )}
            </div>

            {doc.status === "error" && (
              <p className="text-xs text-red-400 mb-3">{doc.errorMessage}</p>
            )}

            {doc.status !== "done" ? (
              <div className="flex gap-3">
                <label className="flex-1 cursor-pointer">
                  <div
                    className={cn(
                      "border border-dashed rounded-xl px-4 py-3 text-center text-sm transition-colors",
                      doc.file
                        ? "border-sky-600 bg-sky-900/10 text-sky-400"
                        : "border-slate-700 text-slate-500 hover:border-slate-600"
                    )}
                  >
                    {doc.file ? doc.file.name : "Choose file"}
                  </div>
                  <input
                    type="file"
                    className="hidden"
                    accept=".jpg,.jpeg,.png,.webp,.pdf"
                    onChange={(e) => handleFileChange(doc.type, e)}
                  />
                </label>
                <button
                  onClick={() => handleUpload(doc.type)}
                  disabled={!doc.file || doc.status === "uploading"}
                  className={cn(
                    "px-5 py-3 rounded-xl text-sm font-medium transition-colors",
                    doc.file && doc.status !== "uploading"
                      ? "bg-sky-500 hover:bg-sky-400 text-white"
                      : "bg-slate-800 text-slate-500 cursor-not-allowed"
                  )}
                >
                  Upload
                </button>
              </div>
            ) : (
              <div className="bg-emerald-900/20 border border-emerald-800 rounded-xl px-4 py-3 text-sm text-emerald-400">
                ✓ {doc.file?.name ?? "Document"} uploaded successfully
              </div>
            )}
          </SectionCard>
        ))}
      </div>

      {allDone && (
        <button className="w-full bg-emerald-500 hover:bg-emerald-400 text-white font-semibold py-4 rounded-xl text-sm transition-colors flex items-center justify-center gap-2">
          <ShieldCheck className="w-4 h-4" />
          Submit for verification
        </button>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────
// TAB: BAGGAGE POLICY
// ─────────────────────────────────────────────

function BaggageTab() {
  return (
    <div className="space-y-6">
      <SectionCard>
        <h3 className="font-semibold mb-4 flex items-center gap-2">
          <Luggage className="w-4 h-4 text-sky-400" />
          Baggage Allowance & Fees
        </h3>
        <div className="space-y-3">
          {BAGGAGE_POLICY.tiers.map((tier) => (
            <div
              key={tier.tier}
              className="flex items-center justify-between py-3 border-b border-slate-800 last:border-0"
            >
              <div>
                <p className="text-sm font-medium capitalize">
                  {tier.tier.toLowerCase().replace("_", " ")}
                </p>
                <p className="text-xs text-slate-500">
                  Up to {tier.maxKg === 0 ? "—" : `${tier.maxKg} kg`}
                </p>
              </div>
              <span
                className={cn(
                  "text-sm font-semibold",
                  tier.feePence === 0 ? "text-emerald-400" : "text-white"
                )}
              >
                {tier.feePence === 0 ? "Free" : tier.fee}
              </span>
            </div>
          ))}
        </div>
        <div className="mt-4 bg-amber-900/20 border border-amber-800 rounded-xl p-3">
          <p className="text-xs text-amber-300">
            <strong>Overage fee:</strong> {BAGGAGE_POLICY.overageFeePerKg}/kg
            beyond your tier maximum. Max single item:{" "}
            {BAGGAGE_POLICY.maximumWeightKg}kg.
          </p>
        </div>
      </SectionCard>

      <SectionCard>
        <h3 className="font-semibold mb-3 text-sm">What's not allowed</h3>
        <ul className="space-y-2 text-sm text-slate-400">
          {[
            "Hazardous or flammable materials",
            "Items over 50kg per piece",
            "Unpackaged liquids over 1L",
            "Live animals without prior approval",
            "Oversized items wider than 80cm",
          ].map((item) => (
            <li key={item} className="flex items-start gap-2">
              <XCircle className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
              {item}
            </li>
          ))}
        </ul>
      </SectionCard>
    </div>
  );
}

// ─────────────────────────────────────────────
// MAIN DASHBOARD
// ─────────────────────────────────────────────

export default function RiderDashboard() {
  const [activeTab, setActiveTab] = useState<Tab>("BOOK");

  const tabs: { id: Tab; label: string; icon: React.ElementType }[] = [
    { id: "BOOK", label: "Book", icon: Plane },
    { id: "MY_TRIPS", label: "My Trips", icon: Clock },
    { id: "KYC", label: "Verify ID", icon: ShieldCheck },
    { id: "BAGGAGE", label: "Baggage", icon: Luggage },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Top Nav */}
      <header className="sticky top-0 z-10 bg-slate-950/95 backdrop-blur border-b border-slate-800 px-4 py-3">
        <div className="max-w-lg mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-sky-500 rounded-lg flex items-center justify-center">
              <Plane className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold tracking-tight">TransportSystem</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-400" />
            <span className="text-xs text-slate-400">Live</span>
          </div>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 pb-24 pt-6">
        {/* Tab content */}
        {activeTab === "BOOK" && <BookTab />}
        {activeTab === "MY_TRIPS" && <MyTripsTab />}
        {activeTab === "KYC" && <KYCTab />}
        {activeTab === "BAGGAGE" && <BaggageTab />}
      </main>

      {/* Bottom Tab Bar */}
      <nav className="fixed bottom-0 left-0 right-0 bg-slate-900/95 backdrop-blur border-t border-slate-800 px-4 py-2 z-10">
        <div className="max-w-lg mx-auto grid grid-cols-4 gap-1">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={cn(
                "flex flex-col items-center gap-1 py-2 px-3 rounded-xl transition-all text-xs",
                activeTab === id
                  ? "bg-sky-500/10 text-sky-400"
                  : "text-slate-500 hover:text-slate-300"
              )}
            >
              <Icon className="w-5 h-5" />
              {label}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
