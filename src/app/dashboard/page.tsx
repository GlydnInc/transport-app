"use client";

/**
 * page.tsx — Complete Rider Dashboard (All Features)
 * Location: src/app/dashboard/page.tsx
 *
 * Tabs:
 *   Book      → ETA + booking engine (Part 2)
 *   My Trips  → booking history
 *   Clique    → social riding groups (NEW)
 *   Safety    → live share + panic button (NEW)
 *   Comms     → chat + ratings (NEW)
 *   More      → notifications, calendar, baggage policy, KYC
 */

import { useState, useCallback, useRef, useEffect } from "react";
import {
  Plane, MapPin, Clock, Luggage, ShieldCheck, AlertCircle,
  ChevronRight, Plus, Minus, ArrowRight, Zap, Navigation,
  Package, CheckCircle2, XCircle, Loader2, Upload, Users,
  Shield, MessageCircle, Phone, Star, Bell, Calendar,
  Copy, LogIn, UserPlus, Send, PhoneCall, PhoneOff,
  AlertTriangle, Radio, Share2, MoreHorizontal, Ticket,
} from "lucide-react";
import { cn } from "@/lib/utils";

// Logic modules
import {
  calculateETA, formatETA, formatDuration,
  type RouteType, type TrafficLevel, type WeatherCondition, type ETAResult,
} from "@/lib/logic";
import {
  calculateBaggageFee, calculatePrice, generateBookingRef,
  formatPence, BAGGAGE_POLICY, type BookingLeg,
} from "@/lib/booking-engine";
import { DOCUMENT_LABELS, KYC_REQUIRED_DOCUMENTS, VERIFICATION_STATUS_LABELS, type DocumentType } from "@/lib/kyc";
import {
  createClique, joinClique, getRideAgainSuggestions, getInitials, MEMBER_COLOURS,
  type Clique, type CliqueMember,
} from "@/lib/clique";
import {
  startLiveShareSession, updateLocation, triggerPanic, endLiveShareSession,
  type LiveShareSession,
} from "@/lib/safety";
import {
  createConversation, sendMessage, markMessagesRead, getUnreadCount,
  createRating, starsFromScore, QUICK_REPLIES,
  type Conversation, type RatingCategoryScore,
} from "@/lib/comms";
import {
  generateNotificationSchedule, getScheduledSummary,
  type NotificationSchedule,
} from "@/lib/notifications";
import {
  generateICSContent, downloadICSFile, generateCalendarUrl, buildCalendarParams,
} from "@/lib/calendar";

export const dynamic = 'force-dynamic';

// ─── Types ───────────────────────────────────

type Tab = "BOOK" | "TRIPS" | "CLIQUE" | "SAFETY" | "COMMS" | "MORE";

interface BaggageEntry { id: string; weightKg: number; description: string; }
interface StopoverEntry { id: string; locationName: string; address: string; }
interface DocumentUploadState {
  type: DocumentType; file: File | null; status: "idle" | "uploading" | "done" | "error"; errorMessage?: string;
}

// ─── Seed data ────────────────────────────────

const CURRENT_USER = { id: "usr-001", name: "Alex Rider", role: "RIDER" as const };

const MOCK_BOOKING = {
  ref: "TSAB4X2R", flightCode: "TS-LIN-4827",
  from: "Central Station", to: "Airport Terminal 2",
  departureISO: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
  arrivalISO: new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString(),
  routeType: "LINEAR" as RouteType, fare: "£14.80",
};

const SEED_CLIQUE: Clique = createClique({
  founderUserId: CURRENT_USER.id,
  founderDisplayName: CURRENT_USER.name,
  cliqueName: "The Morning Crew",
});

// ─── Reusable UI ─────────────────────────────

function SectionCard({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("bg-slate-900 border border-slate-800 rounded-2xl p-5", className)}>
      {children}
    </div>
  );
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-1.5">{children}</label>;
}

function TextInput({ placeholder, value, onChange, icon: Icon, className }: {
  placeholder: string; value: string; onChange: (v: string) => void;
  icon?: React.ElementType; className?: string;
}) {
  return (
    <div className={cn("flex items-center gap-3 bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 focus-within:border-sky-500 transition-colors", className)}>
      {Icon && <Icon className="w-4 h-4 text-slate-500 shrink-0" />}
      <input className="bg-transparent text-sm text-white placeholder-slate-500 outline-none w-full"
        placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    COMPLETED: "bg-emerald-900/40 text-emerald-400 border-emerald-800",
    CONFIRMED: "bg-sky-900/40 text-sky-400 border-sky-800",
    ACTIVE: "bg-amber-900/40 text-amber-400 border-amber-800",
    CANCELLED: "bg-red-900/40 text-red-400 border-red-800",
    SHARING: "bg-sky-900/40 text-sky-400 border-sky-800",
    PANIC_TRIGGERED: "bg-red-900/60 text-red-300 border-red-700",
    OPEN: "bg-teal-900/40 text-teal-400 border-teal-800",
    FULL: "bg-amber-900/40 text-amber-400 border-amber-800",
  };
  return (
    <span className={cn("text-xs font-medium px-2.5 py-0.5 rounded-full border", map[status] ?? "bg-slate-800 text-slate-400 border-slate-700")}>
      {status.replace(/_/g, " ")}
    </span>
  );
}

function StarRow({ score }: { score: number }) {
  const stars = starsFromScore(score);
  return (
    <span className="flex gap-0.5">
      {stars.map((s, i) => (
        <Star key={i} className={cn("w-3.5 h-3.5", s === "full" ? "fill-amber-400 text-amber-400" : s === "half" ? "fill-amber-400/50 text-amber-400" : "text-slate-600")} />
      ))}
    </span>
  );
}

function MemberAvatar({ member, size = "sm" }: { member: CliqueMember; size?: "sm" | "md" }) {
  return (
    <div className={cn("rounded-full flex items-center justify-center font-bold text-xs border-2 border-slate-900",
      size === "sm" ? "w-8 h-8" : "w-10 h-10")}
      style={{ backgroundColor: member.colour + "33", color: member.colour, borderColor: member.colour + "44" }}>
      {member.avatarInitials}
    </div>
  );
}

// ─── TAB: BOOK ────────────────────────────────

function BookTab() {
  const [routeType, setRouteType] = useState<RouteType>("LINEAR");
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [stopovers, setStopovers] = useState<StopoverEntry[]>([]);
  const [traffic, setTraffic] = useState<TrafficLevel>("MODERATE");
  const [weather, setWeather] = useState<WeatherCondition>("CLEAR");
  const [baggage, setBaggage] = useState<BaggageEntry[]>([]);
  const [etaResult, setEtaResult] = useState<ETAResult | null>(null);
  const [price, setPrice] = useState<ReturnType<typeof calculatePrice> | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [booked, setBooked] = useState(false);
  const [bookingRef, setBookingRef] = useState("");

  const addStopover = () => setStopovers((s) => [...s, { id: crypto.randomUUID(), locationName: "", address: "" }]);
  const removeStopover = (id: string) => setStopovers((s) => s.filter((x) => x.id !== id));
  const updateStopover = (id: string, field: keyof StopoverEntry, value: string) =>
    setStopovers((s) => s.map((x) => (x.id === id ? { ...x, [field]: value } : x)));
  const addBaggage = () => setBaggage((b) => [...b, { id: crypto.randomUUID(), weightKg: 5, description: "" }]);
  const removeBaggage = (id: string) => setBaggage((b) => b.filter((x) => x.id !== id));
  const updateBaggage = (id: string, field: keyof BaggageEntry, value: string | number) =>
    setBaggage((b) => b.map((x) => (x.id === id ? { ...x, [field]: value } : x)));

  const handleSearch = useCallback(async () => {
    if (!origin || !destination) { setError("Please enter both origin and destination."); return; }
    setError(null); setLoading(true); setEtaResult(null); setPrice(null);
    try {
      const originCoords = { lat: 51.5074 + Math.random() * 0.1, lng: -0.1278 + Math.random() * 0.1 };
      const destCoords = { lat: 51.5074 + Math.random() * 0.1, lng: -0.1278 + Math.random() * 0.1 };
      const routeStops = stopovers.map((s) => ({
        type: routeType === "CURVY" ? ("STREET_PICKUP" as const) : ("BUS_STOP" as const),
        busStop: routeType === "LINEAR" ? { id: s.id, name: s.locationName || "Bus Stop", coordinates: { lat: 51.51, lng: -0.13 }, dwellTimeSeconds: 30 } : undefined,
        streetPickup: routeType === "CURVY" ? { address: s.address || s.locationName, coordinates: { lat: 51.51, lng: -0.13 }, walkMetresToJunction: 80 } : undefined,
      }));
      const eta = calculateETA({ routeType, origin: originCoords, destination: destCoords, stops: routeStops, traffic, weather, departureTime: new Date() });
      setEtaResult(eta);
      const baggageItems = baggage.map((b) => calculateBaggageFee({ id: b.id, weightKg: b.weightKg, description: b.description }));
      const leg: BookingLeg = {
        legNumber: 1, originName: origin, destinationName: destination, routeType,
        distanceKm: eta.totalDistanceKm, baseFarePence: 0,
        stopovers: stopovers.map((s) => ({ id: s.id, locationName: s.locationName, address: s.address, scheduledDeparture: new Date().toISOString(), waitMinutes: 2, stopoverFeePence: 300 })),
        passengers: [{ id: "p1", type: "ADULT", firstName: "Alex", lastName: "Rider", dateOfBirth: "1990-01-01", kycVerified: false }],
        baggage: baggageItems,
      };
      setPrice(calculatePrice([leg]));
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred.");
    } finally { setLoading(false); }
  }, [origin, destination, routeType, stopovers, baggage, traffic, weather]);

  const handleBook = () => { setBookingRef(generateBookingRef()); setBooked(true); };

  if (booked && etaResult && price) {
    return (
      <div className="flex flex-col items-center py-12 text-center">
        <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/20 rounded-full flex items-center justify-center mb-6">
          <CheckCircle2 className="w-8 h-8 text-emerald-400" />
        </div>
        <h2 className="text-2xl font-bold mb-2">Booking Confirmed</h2>
        <p className="text-slate-400 mb-1">Flight code: <span className="text-white font-mono">{etaResult.flightCode}</span></p>
        <p className="text-slate-400 mb-6">Ref: <span className="text-white font-mono">{bookingRef}</span></p>
        <SectionCard className="w-full max-w-sm text-left mb-4">
          <div className="flex justify-between text-sm mb-3"><span className="text-slate-400">From</span><span>{origin}</span></div>
          <div className="flex justify-between text-sm mb-3"><span className="text-slate-400">To</span><span>{destination}</span></div>
          <div className="flex justify-between text-sm mb-3"><span className="text-slate-400">ETA</span><span>{formatDuration(etaResult.adjustedDurationMinutes)}</span></div>
          <div className="border-t border-slate-800 pt-3 flex justify-between">
            <span className="text-slate-400 text-sm">Total</span>
            <span className="font-bold text-lg">{price.formattedTotal}</span>
          </div>
        </SectionCard>
        {/* Calendar buttons */}
        <div className="w-full max-w-sm space-y-2 mb-6">
          <p className="text-xs text-slate-500 text-center mb-2">Add to calendar</p>
          <div className="grid grid-cols-3 gap-2">
            {(["ics", "google", "outlook"] as const).map((platform) => (
              <button key={platform} onClick={() => {
                const p = buildCalendarParams({ bookingRef, flightCode: etaResult.flightCode, originName: origin, destinationName: destination, departureISO: new Date().toISOString(), estimatedArrivalISO: new Date(Date.now() + etaResult.adjustedDurationMinutes * 60000).toISOString(), routeType, formattedTotal: price.formattedTotal });
                if (platform === "ics") { downloadICSFile(generateICSContent(p), `${bookingRef}.ics`); }
                else { window.open(generateCalendarUrl(platform, p), "_blank"); }
              }}
                className="py-2 px-3 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl text-xs text-slate-300 transition-colors flex items-center justify-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                {platform === "ics" ? "Apple" : platform === "google" ? "Google" : "Outlook"}
              </button>
            ))}
          </div>
        </div>
        <button onClick={() => { setBooked(false); setEtaResult(null); setPrice(null); setOrigin(""); setDestination(""); }} className="text-sky-400 text-sm hover:text-sky-300">
          Book another ride
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <SectionCard>
        <FieldLabel>Route Type</FieldLabel>
        <div className="grid grid-cols-2 gap-3">
          {(["LINEAR", "CURVY"] as RouteType[]).map((t) => (
            <button key={t} onClick={() => setRouteType(t)}
              className={cn("flex flex-col items-start gap-1 p-4 rounded-xl border text-left transition-all",
                routeType === t ? "border-sky-500 bg-sky-500/10" : "border-slate-700 bg-slate-800 hover:border-slate-600")}>
              <div className="flex items-center gap-2">
                {t === "LINEAR" ? <Navigation className="w-4 h-4 text-sky-400" /> : <Zap className="w-4 h-4 text-teal-400" />}
                <span className="font-semibold text-sm">{t === "LINEAR" ? "Linear" : "Curvy"}</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                {t === "LINEAR" ? "Official bus stops only." : "Street-to-street pickup."}
              </p>
            </button>
          ))}
        </div>
      </SectionCard>

      <SectionCard>
        <FieldLabel>Journey</FieldLabel>
        <div className="space-y-3">
          <TextInput placeholder="Pickup location" value={origin} onChange={setOrigin} icon={MapPin} />
          {stopovers.map((s, i) => (
            <div key={s.id} className="flex gap-2">
              <TextInput placeholder={routeType === "CURVY" ? `Pickup ${i + 1}` : `Bus stop ${i + 1}`}
                value={s.locationName} onChange={(v) => updateStopover(s.id, "locationName", v)} icon={MapPin} className="flex-1" />
              <button onClick={() => removeStopover(s.id)}
                className="p-3 bg-slate-800 border border-slate-700 rounded-xl text-slate-400 hover:text-red-400 transition-colors">
                <Minus className="w-4 h-4" />
              </button>
            </div>
          ))}
          <TextInput placeholder="Drop-off location" value={destination} onChange={setDestination} icon={MapPin} />
          <button onClick={addStopover} className="flex items-center gap-2 text-sky-400 text-sm hover:text-sky-300 transition-colors">
            <Plus className="w-4 h-4" /> Add stopover
          </button>
        </div>
      </SectionCard>

      <SectionCard>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <FieldLabel>Traffic</FieldLabel>
            <select className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-3 text-sm text-white outline-none focus:border-sky-500" value={traffic} onChange={(e) => setTraffic(e.target.value as TrafficLevel)}>
              <option value="FREE">Free flow</option><option value="MODERATE">Moderate</option>
              <option value="HEAVY">Heavy</option><option value="GRIDLOCK">Gridlock</option>
            </select>
          </div>
          <div>
            <FieldLabel>Weather</FieldLabel>
            <select className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-3 text-sm text-white outline-none focus:border-sky-500" value={weather} onChange={(e) => setWeather(e.target.value as WeatherCondition)}>
              <option value="CLEAR">Clear</option><option value="RAIN">Light rain</option>
              <option value="HEAVY_RAIN">Heavy rain</option><option value="FOG">Fog</option>
              <option value="STORM">Storm</option><option value="SNOW">Snow</option>
            </select>
          </div>
        </div>
      </SectionCard>

      <SectionCard>
        <div className="flex items-center justify-between mb-4">
          <FieldLabel>Baggage</FieldLabel>
          <button onClick={addBaggage} className="flex items-center gap-1.5 text-xs text-sky-400 hover:text-sky-300">
            <Plus className="w-3.5 h-3.5" /> Add item
          </button>
        </div>
        {baggage.length === 0 ? <p className="text-sm text-slate-500">No baggage. First 7kg free.</p> : (
          <div className="space-y-3">
            {baggage.map((b) => {
              const item = calculateBaggageFee({ id: b.id, weightKg: b.weightKg, description: b.description });
              return (
                <div key={b.id} className="flex items-center gap-3 bg-slate-800 rounded-xl p-3 border border-slate-700">
                  <Package className="w-4 h-4 text-slate-400 shrink-0" />
                  <input type="number" min={0.1} max={50} step={0.5} value={b.weightKg}
                    onChange={(e) => updateBaggage(b.id, "weightKg", parseFloat(e.target.value) || 1)}
                    className="w-14 bg-transparent text-sm text-white outline-none border-b border-slate-600" />
                  <span className="text-xs text-slate-500">kg</span>
                  <span className={cn("text-xs px-2 py-0.5 rounded-full border ml-auto",
                    item.tier === "LIGHT" ? "text-emerald-400 border-emerald-800 bg-emerald-900/30" :
                      item.tier === "STANDARD" ? "text-amber-400 border-amber-800 bg-amber-900/30" : "text-red-400 border-red-800 bg-red-900/30")}>
                    {item.tier} · {item.feePence === 0 ? "Free" : formatPence(item.feePence)}
                  </span>
                  <button onClick={() => removeBaggage(b.id)} className="text-slate-500 hover:text-red-400 transition-colors"><XCircle className="w-4 h-4" /></button>
                </div>
              );
            })}
          </div>
        )}
      </SectionCard>

      {error && (
        <div className="flex items-start gap-3 bg-red-900/20 border border-red-800 rounded-xl p-4 text-sm text-red-400">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />{error}
        </div>
      )}

      <button onClick={handleSearch} disabled={loading}
        className={cn("w-full flex items-center justify-center gap-2 py-4 rounded-xl font-semibold text-sm transition-all",
          loading ? "bg-slate-700 text-slate-400 cursor-not-allowed" : "bg-sky-500 hover:bg-sky-400 text-white")}>
        {loading ? <><Loader2 className="w-4 h-4 animate-spin" />Calculating...</> : <><Plane className="w-4 h-4" />Find my ride</>}
      </button>

      {etaResult && price && (
        <SectionCard className="border-sky-900">
          <div className="flex justify-between items-start mb-5">
            <div>
              <p className="text-xs text-slate-400 mb-1">Code: <span className="font-mono text-sky-400">{etaResult.flightCode}</span></p>
              <span className={cn("text-xs px-2 py-0.5 rounded-full border",
                etaResult.confidence === "HIGH" ? "text-emerald-400 border-emerald-800" : etaResult.confidence === "MEDIUM" ? "text-amber-400 border-amber-800" : "text-red-400 border-red-800")}>
                {etaResult.confidence} confidence
              </span>
            </div>
            <div className="text-right"><p className="text-2xl font-bold">{price.formattedTotal}</p><p className="text-xs text-slate-400">inc. VAT</p></div>
          </div>
          <div className="grid grid-cols-3 gap-3 mb-5">
            {[
              { icon: Clock, value: formatDuration(etaResult.adjustedDurationMinutes), label: "Duration", colour: "text-sky-400" },
              { icon: Navigation, value: `${etaResult.totalDistanceKm}km`, label: "Distance", colour: "text-emerald-400" },
              { icon: Plane, value: formatETA(etaResult.estimatedArrivalISO), label: "Arrives", colour: "text-purple-400" },
            ].map(({ icon: Icon, value, label, colour }) => (
              <div key={label} className="bg-slate-800 rounded-xl p-3 text-center">
                <Icon className={cn("w-4 h-4 mx-auto mb-1", colour)} />
                <p className="text-lg font-bold">{value}</p>
                <p className="text-xs text-slate-500">{label}</p>
              </div>
            ))}
          </div>
          <div className="space-y-2 border-t border-slate-800 pt-4 mb-5">
            {price.lineItems.map((item, i) => (
              <div key={i} className="flex justify-between text-sm">
                <span className="text-slate-400">{item.label}</span>
                <span>{item.formattedAmount}</span>
              </div>
            ))}
          </div>
          <button onClick={handleBook} className="w-full flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-white font-semibold py-3.5 rounded-xl text-sm">
            <CheckCircle2 className="w-4 h-4" />Confirm & Book<ArrowRight className="w-4 h-4 ml-auto" />
          </button>
        </SectionCard>
      )}
    </div>
  );
}

// ─── TAB: MY TRIPS ────────────────────────────

function TripsTab() {
  const TRIPS = [
    { ref: "TSAB4X2R", from: "Central Station", to: "Airport T2", date: "14 Aug", time: "09:45", status: "COMPLETED", fare: "£14.80", routeType: "LINEAR" },
    { ref: "TSKQM7YP", from: "42 Park Lane", to: "City Hub", date: "22 Aug", time: "17:20", status: "CONFIRMED", fare: "£8.64", routeType: "CURVY" },
  ];
  return (
    <div className="space-y-4">
      {TRIPS.map((t) => (
        <SectionCard key={t.ref} className="cursor-pointer hover:border-slate-700 transition-colors">
          <div className="flex justify-between mb-3">
            <div className="space-y-1.5">
              <p className="font-mono text-xs text-slate-500">{t.ref}</p>
              <div className="flex gap-2"><StatusBadge status={t.status} />
                <span className={cn("text-xs px-2 py-0.5 rounded-full border", t.routeType === "LINEAR" ? "text-purple-400 border-purple-800" : "text-teal-400 border-teal-800")}>
                  {t.routeType}
                </span>
              </div>
            </div>
            <p className="font-bold">{t.fare}</p>
          </div>
          <div className="flex gap-3 text-sm">
            <div className="flex flex-col items-center gap-1 pt-1">
              <div className="w-2 h-2 rounded-full bg-sky-400" />
              <div className="w-0.5 h-5 bg-slate-700" />
              <div className="w-2 h-2 rounded-full bg-emerald-400" />
            </div>
            <div className="space-y-3 flex-1">
              <p className="text-slate-300">{t.from}</p>
              <p className="text-slate-300">{t.to}</p>
            </div>
            <div className="text-right text-xs text-slate-500"><p>{t.date}</p><p className="font-medium text-white mt-1">{t.time}</p></div>
          </div>
          <button className="mt-3 flex items-center gap-1 text-xs text-sky-400 hover:text-sky-300">
            View details <ChevronRight className="w-3 h-3" />
          </button>
        </SectionCard>
      ))}
    </div>
  );
}

// ─── TAB: CLIQUE ─────────────────────────────

function CliqueTab() {
  const [clique, setClique] = useState<Clique>(SEED_CLIQUE);
  const [inviteCode, setInviteCode] = useState("");
  const [newCliqueName, setNewCliqueName] = useState("");
  const [view, setView] = useState<"MY_CLIQUE" | "JOIN" | "CREATE">("MY_CLIQUE");
  const [copied, setCopied] = useState(false);
  const [joinError, setJoinError] = useState("");

  const copyCode = () => {
    navigator.clipboard.writeText(clique.inviteCode).catch(() => {});
    setCopied(true); setTimeout(() => setCopied(false), 2000);
  };

  const handleJoin = () => {
    if (inviteCode.trim().toUpperCase() !== clique.inviteCode) {
      setJoinError("Invalid invite code. Try: " + clique.inviteCode); return;
    }
    const result = joinClique(clique, { userId: "usr-mock-" + Date.now(), displayName: "New Rider" });
    if (result.success && result.clique) { setClique(result.clique); setView("MY_CLIQUE"); setJoinError(""); }
    else setJoinError(result.error ?? "Could not join.");
  };

  const suggestions = getRideAgainSuggestions([clique]);

  return (
    <div className="space-y-5">
      {/* Toggle */}
      <div className="grid grid-cols-3 gap-2">
        {([["MY_CLIQUE", "My Clique"], ["JOIN", "Join"], ["CREATE", "Create"]] as const).map(([v, label]) => (
          <button key={v} onClick={() => setView(v)}
            className={cn("py-2 rounded-xl text-xs font-medium transition-colors border",
              view === v ? "bg-sky-500/10 border-sky-600 text-sky-400" : "bg-slate-800 border-slate-700 text-slate-400")}>
            {label}
          </button>
        ))}
      </div>

      {view === "MY_CLIQUE" && (
        <>
          <SectionCard>
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="font-bold text-lg">{clique.name}</h3>
                <StatusBadge status={clique.status} />
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-500 mb-1">Invite code</p>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sky-400 font-bold text-lg">{clique.inviteCode}</span>
                  <button onClick={copyCode} className="p-1.5 bg-slate-800 rounded-lg hover:bg-slate-700 transition-colors">
                    {copied ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
                  </button>
                </div>
              </div>
            </div>
            {/* Members */}
            <FieldLabel>Members ({clique.members.length}/{clique.maxMembers})</FieldLabel>
            <div className="space-y-2">
              {clique.members.map((m) => (
                <div key={m.userId} className="flex items-center gap-3 py-2">
                  <MemberAvatar member={m} />
                  <div className="flex-1">
                    <p className="text-sm font-medium">{m.displayName}</p>
                    <p className="text-xs text-slate-500">{m.role} · {m.tripsWithClique} trips together</p>
                  </div>
                  <StarRow score={m.peerRating} />
                </div>
              ))}
            </div>
          </SectionCard>

          {suggestions.length > 0 && (
            <SectionCard>
              <FieldLabel>Ride Again</FieldLabel>
              {suggestions.map((s) => (
                <div key={s.clique.id} className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">{s.suggestedOrigin} → {s.suggestedDestination}</p>
                    <p className="text-xs text-slate-500">{s.memberCount} members · last trip {s.lastRide.date}</p>
                  </div>
                  <button className="text-xs bg-sky-500/10 border border-sky-700 text-sky-400 px-3 py-1.5 rounded-lg hover:bg-sky-500/20 transition-colors">
                    Book again
                  </button>
                </div>
              ))}
            </SectionCard>
          )}
        </>
      )}

      {view === "JOIN" && (
        <SectionCard>
          <h3 className="font-semibold mb-4 flex items-center gap-2"><LogIn className="w-4 h-4 text-sky-400" />Join a Clique</h3>
          <TextInput placeholder="Enter 6-character invite code" value={inviteCode}
            onChange={(v) => setInviteCode(v.toUpperCase())} icon={Ticket} />
          {joinError && <p className="text-xs text-red-400 mt-2">{joinError}</p>}
          <button onClick={handleJoin}
            className="w-full mt-4 bg-sky-500 hover:bg-sky-400 text-white font-semibold py-3 rounded-xl text-sm transition-colors">
            Join Clique
          </button>
        </SectionCard>
      )}

      {view === "CREATE" && (
        <SectionCard>
          <h3 className="font-semibold mb-4 flex items-center gap-2"><UserPlus className="w-4 h-4 text-teal-400" />Create a Clique</h3>
          <TextInput placeholder="Clique name (e.g. Morning Crew)" value={newCliqueName} onChange={setNewCliqueName} icon={Users} />
          <button onClick={() => {
            if (!newCliqueName.trim()) return;
            setClique(createClique({ founderUserId: CURRENT_USER.id, founderDisplayName: CURRENT_USER.name, cliqueName: newCliqueName }));
            setView("MY_CLIQUE");
          }} className="w-full mt-4 bg-teal-500 hover:bg-teal-400 text-white font-semibold py-3 rounded-xl text-sm transition-colors">
            Create Clique
          </button>
        </SectionCard>
      )}
    </div>
  );
}

// ─── TAB: SAFETY ─────────────────────────────

function SafetyTab() {
  const [session, setSession] = useState<LiveShareSession | null>(null);
  const [panicConfirm, setPanicConfirm] = useState(false);
  const [panicFired, setPanicFired] = useState(false);
  const [shareUrl, setShareUrl] = useState("");
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startSharing = () => {
    const s = startLiveShareSession({
      riderId: CURRENT_USER.id,
      bookingRef: MOCK_BOOKING.ref,
      trustedContacts: [{ id: "tc1", name: "Emergency Contact", phoneNumber: "+44 7900 000001", autoNotify: true }],
    });
    setSession(s);
    setShareUrl(s.shareUrl);
    // Simulate moving GPS
    intervalRef.current = setInterval(() => {
      setSession((prev) => prev ? updateLocation(prev, { lat: 51.5 + Math.random() * 0.01, lng: -0.12 + Math.random() * 0.01 }) : prev);
    }, 3000);
  };

  const stopSharing = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setSession((prev) => prev ? endLiveShareSession(prev) : null);
  };

  const handlePanic = () => {
    if (!session) return;
    const result = triggerPanic(session, CURRENT_USER.name);
    setSession(result.session);
    setPanicFired(true);
    setPanicConfirm(false);
    if (intervalRef.current) clearInterval(intervalRef.current);
  };

  useEffect(() => () => { if (intervalRef.current) clearInterval(intervalRef.current); }, []);

  return (
    <div className="space-y-5">
      {/* Live Share */}
      <SectionCard>
        <div className="flex items-center gap-2 mb-4">
          <Radio className="w-4 h-4 text-sky-400" />
          <h3 className="font-semibold">Live Location Sharing</h3>
          {session?.status === "SHARING" && (
            <span className="ml-auto flex items-center gap-1.5 text-xs text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />LIVE
            </span>
          )}
        </div>

        {!session || session.status === "INACTIVE" ? (
          <div>
            <p className="text-sm text-slate-400 mb-4">Share your live location with trusted contacts for the duration of your ride.</p>
            <button onClick={startSharing}
              className="w-full bg-sky-500 hover:bg-sky-400 text-white font-semibold py-3 rounded-xl text-sm flex items-center justify-center gap-2">
              <Share2 className="w-4 h-4" />Start sharing location
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="bg-slate-800 rounded-xl p-3 border border-slate-700">
              <p className="text-xs text-slate-400 mb-1">Share link (send to a contact)</p>
              <div className="flex items-center gap-2">
                <p className="text-xs text-sky-400 font-mono flex-1 truncate">{shareUrl}</p>
                <button onClick={() => navigator.clipboard.writeText(shareUrl).catch(() => {})}
                  className="p-1.5 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors">
                  <Copy className="w-3.5 h-3.5 text-slate-300" />
                </button>
              </div>
            </div>
            {session.currentLocation && (
              <div className="bg-slate-800 rounded-xl p-3 border border-emerald-800/40 text-xs text-emerald-400">
                📍 Transmitting · {session.locationHistory.length} points captured
              </div>
            )}
            <button onClick={stopSharing}
              className="w-full border border-slate-700 text-slate-400 hover:text-white py-2.5 rounded-xl text-sm transition-colors">
              Stop sharing
            </button>
          </div>
        )}
      </SectionCard>

      {/* Panic Button */}
      <SectionCard className={cn(panicFired ? "border-red-700 bg-red-950/20" : "border-slate-800")}>
        <div className="flex items-center gap-2 mb-3">
          <AlertTriangle className={cn("w-4 h-4", panicFired ? "text-red-400" : "text-amber-400")} />
          <h3 className="font-semibold">Emergency Panic Button</h3>
        </div>

        {panicFired ? (
          <div>
            <div className="bg-red-900/30 border border-red-700 rounded-xl p-4 text-center mb-4">
              <AlertTriangle className="w-8 h-8 text-red-400 mx-auto mb-2" />
              <p className="font-bold text-red-300">Panic Alert Triggered</p>
              <p className="text-xs text-red-400 mt-1">Your emergency contacts have been notified with your last known location.</p>
            </div>
            <p className="text-xs text-slate-400 text-center">If this was a mistake, contact support. Do not re-trigger.</p>
          </div>
        ) : !panicConfirm ? (
          <div>
            <p className="text-sm text-slate-400 mb-4">In an emergency, tap below. Your trusted contacts will immediately receive your location via SMS.</p>
            <button onClick={() => setPanicConfirm(true)}
              className="w-full bg-red-600 hover:bg-red-500 text-white font-bold py-4 rounded-xl text-base transition-colors flex items-center justify-center gap-2">
              <Shield className="w-5 h-5" />PANIC — I NEED HELP
            </button>
          </div>
        ) : (
          <div>
            <p className="text-sm text-white font-semibold mb-4 text-center">Are you sure? This will alert your contacts.</p>
            <div className="grid grid-cols-2 gap-3">
              <button onClick={() => setPanicConfirm(false)}
                className="py-3 border border-slate-700 text-slate-300 rounded-xl text-sm hover:bg-slate-800 transition-colors">
                Cancel
              </button>
              <button onClick={handlePanic}
                className="py-3 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl text-sm transition-colors">
                YES — SEND ALERT
              </button>
            </div>
          </div>
        )}
      </SectionCard>
    </div>
  );
}

// ─── TAB: COMMS ──────────────────────────────

function CommsTab() {
  const [conv, setConv] = useState<Conversation>(() =>
    createConversation({ bookingRef: MOCK_BOOKING.ref, riderId: CURRENT_USER.id, driverId: "drv-001" })
  );
  const [msgInput, setMsgInput] = useState("");
  const [calling, setCalling] = useState(false);
  const [ratingScores, setRatingScores] = useState<Record<string, number>>({});
  const [ratingComment, setRatingComment] = useState("");
  const [ratingSubmitted, setRatingSubmitted] = useState(false);
  const [view, setView] = useState<"CHAT" | "RATE">("CHAT");
  const bottomRef = useRef<HTMLDivElement>(null);

  const sendMsg = (body: string) => {
    setConv((c) => sendMessage(c, { sender: "RIDER", senderName: CURRENT_USER.name, body }));
    setMsgInput("");
    // Simulate driver reply after 1.5s
    setTimeout(() => {
      setConv((c) => sendMessage(c, { sender: "DRIVER", senderName: "Your Driver", body: "Got it, thank you!" }));
    }, 1500);
  };

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [conv.messages]);

  const categories = ["PUNCTUALITY", "CLEANLINESS", "COMMUNICATION", "SAFETY"] as const;

  const submitRating = () => {
    const scores: RatingCategoryScore[] = categories.map((cat) => ({
      category: cat, score: (ratingScores[cat] ?? 5) as 1 | 2 | 3 | 4 | 5,
    }));
    createRating({ bookingRef: MOCK_BOOKING.ref, subjectId: "drv-001", subjectRole: "DRIVER", raterId: CURRENT_USER.id, scores, comment: ratingComment });
    setRatingSubmitted(true);
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-2">
        {(["CHAT", "RATE"] as const).map((v) => (
          <button key={v} onClick={() => setView(v)}
            className={cn("py-2 rounded-xl text-xs font-medium border transition-colors",
              view === v ? "bg-sky-500/10 border-sky-600 text-sky-400" : "bg-slate-800 border-slate-700 text-slate-400")}>
            {v === "CHAT" ? "Message Driver" : "Rate Your Ride"}
          </button>
        ))}
      </div>

      {view === "CHAT" && (
        <SectionCard className="flex flex-col" style={{ minHeight: "360px" }}>
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-medium">Booking {MOCK_BOOKING.ref}</p>
            <button onClick={() => setCalling((c) => !c)}
              className={cn("flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border transition-colors",
                calling ? "bg-red-900/30 border-red-700 text-red-400" : "bg-slate-800 border-slate-700 text-slate-300")}>
              {calling ? <><PhoneOff className="w-3.5 h-3.5" />End call</> : <><PhoneCall className="w-3.5 h-3.5" />Call driver</>}
            </button>
          </div>
          {calling && (
            <div className="bg-emerald-900/20 border border-emerald-800 rounded-xl p-3 mb-3 text-center text-sm text-emerald-400">
              📞 Calling via masked number +44 7700 900123 · tap End call to hang up
            </div>
          )}
          {/* Messages */}
          <div className="flex-1 overflow-y-auto space-y-3 mb-3 max-h-48 pr-1">
            {conv.messages.map((m) => (
              <div key={m.id} className={cn("flex", m.sender === "RIDER" ? "justify-end" : "justify-start")}>
                <div className={cn("max-w-xs rounded-2xl px-3 py-2 text-sm",
                  m.sender === "SYSTEM" ? "bg-slate-800 text-slate-400 text-xs text-center w-full rounded-xl" :
                    m.sender === "RIDER" ? "bg-sky-500 text-white rounded-br-sm" : "bg-slate-800 text-slate-200 rounded-bl-sm")}>
                  {m.body}
                </div>
              </div>
            ))}
            <div ref={bottomRef} />
          </div>
          {/* Quick replies */}
          <div className="flex gap-2 mb-3 overflow-x-auto pb-1">
            {QUICK_REPLIES.RIDER.slice(0, 3).map((qr) => (
              <button key={qr} onClick={() => sendMsg(qr)}
                className="text-xs px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-full text-slate-300 whitespace-nowrap hover:border-sky-600 transition-colors">
                {qr}
              </button>
            ))}
          </div>
          {/* Input */}
          <div className="flex gap-2">
            <input value={msgInput} onChange={(e) => setMsgInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && msgInput.trim() && sendMsg(msgInput)}
              placeholder="Type a message…"
              className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-sky-500 transition-colors" />
            <button onClick={() => msgInput.trim() && sendMsg(msgInput)}
              className="p-2.5 bg-sky-500 hover:bg-sky-400 rounded-xl transition-colors">
              <Send className="w-4 h-4 text-white" />
            </button>
          </div>
        </SectionCard>
      )}

      {view === "RATE" && (
        <SectionCard>
          {ratingSubmitted ? (
            <div className="text-center py-8">
              <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto mb-3" />
              <p className="font-semibold">Rating submitted!</p>
              <p className="text-sm text-slate-400 mt-1">Thank you for helping keep the community safe.</p>
            </div>
          ) : (
            <>
              <h3 className="font-semibold mb-4">Rate your driver · {MOCK_BOOKING.ref}</h3>
              <div className="space-y-4 mb-5">
                {categories.map((cat) => (
                  <div key={cat}>
                    <div className="flex justify-between items-center mb-2">
                      <p className="text-sm text-slate-300 capitalize">{cat.toLowerCase()}</p>
                      <span className="text-xs text-slate-400">{ratingScores[cat] ?? 5}/5</span>
                    </div>
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button key={n} onClick={() => setRatingScores((s) => ({ ...s, [cat]: n }))}
                          className="flex-1">
                          <Star className={cn("w-6 h-6 mx-auto transition-colors",
                            (ratingScores[cat] ?? 5) >= n ? "fill-amber-400 text-amber-400" : "text-slate-700")} />
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <textarea value={ratingComment} onChange={(e) => setRatingComment(e.target.value)}
                placeholder="Leave a comment (optional)…"
                rows={3}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 outline-none focus:border-sky-500 mb-4 resize-none" />
              <button onClick={submitRating}
                className="w-full bg-amber-500 hover:bg-amber-400 text-white font-semibold py-3 rounded-xl text-sm">
                Submit Rating
              </button>
            </>
          )}
        </SectionCard>
      )}
    </div>
  );
}

// ─── TAB: MORE ────────────────────────────────

function MoreTab() {
  const [schedule, setSchedule] = useState<NotificationSchedule | null>(null);
  const [kycDocs, setKycDocs] = useState<DocumentUploadState[]>(
    KYC_REQUIRED_DOCUMENTS["RIDER"].map((type) => ({ type, file: null, status: "idle" }))
  );

  const generateSchedule = () => {
    const s = generateNotificationSchedule({
      bookingRef: MOCK_BOOKING.ref, riderId: CURRENT_USER.id, driverId: "drv-001",
      departureISO: new Date(Date.now() + 7 * 60 * 60 * 1000).toISOString(),
      channels: ["PUSH", "IN_APP"],
    });
    setSchedule(s);
  };

  const handleFileChange = (type: DocumentType, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setKycDocs((d) => d.map((x) => x.type === type ? { ...x, file, status: "idle" } : x));
  };

  const handleUpload = async (type: DocumentType) => {
    setKycDocs((d) => d.map((x) => x.type === type ? { ...x, status: "uploading" } : x));
    await new Promise((r) => setTimeout(r, 1200));
    setKycDocs((d) => d.map((x) => x.type === type ? { ...x, status: "done" } : x));
  };

  const allKycDone = kycDocs.every((d) => d.status === "done");

  return (
    <div className="space-y-5">
      {/* Notifications */}
      <SectionCard>
        <h3 className="font-semibold mb-1 flex items-center gap-2"><Bell className="w-4 h-4 text-sky-400" />Ride Reminders</h3>
        <p className="text-xs text-slate-500 mb-4">Scheduled for booking {MOCK_BOOKING.ref}</p>
        {!schedule ? (
          <button onClick={generateSchedule} className="w-full border border-slate-700 text-slate-300 hover:text-white py-3 rounded-xl text-sm transition-colors">
            Generate notification schedule
          </button>
        ) : (
          <div className="space-y-2">
            {getScheduledSummary(schedule).map((n, i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b border-slate-800 last:border-0">
                <div>
                  <span className={cn("text-xs px-2 py-0.5 rounded-full border mr-2",
                    n.role === "RIDER" ? "text-sky-400 border-sky-800" : "text-teal-400 border-teal-800")}>
                    {n.role}
                  </span>
                  <span className="text-xs text-slate-400">{n.label}</span>
                </div>
                <p className="text-xs text-slate-500">
                  {new Date(n.scheduledFor).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}
                </p>
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      {/* Calendar */}
      <SectionCard>
        <h3 className="font-semibold mb-3 flex items-center gap-2"><Calendar className="w-4 h-4 text-purple-400" />Add to Calendar</h3>
        <p className="text-xs text-slate-500 mb-4">Export your ride to your device calendar with automatic reminders.</p>
        <div className="grid grid-cols-3 gap-2">
          {([["ics", "Apple / ICS"], ["google", "Google"], ["outlook", "Outlook"]] as const).map(([platform, label]) => (
            <button key={platform} onClick={() => {
              const p = buildCalendarParams({ bookingRef: MOCK_BOOKING.ref, flightCode: MOCK_BOOKING.flightCode, originName: MOCK_BOOKING.from, destinationName: MOCK_BOOKING.to, departureISO: MOCK_BOOKING.departureISO, estimatedArrivalISO: MOCK_BOOKING.arrivalISO, routeType: MOCK_BOOKING.routeType });
              if (platform === "ics") downloadICSFile(generateICSContent(p), `${MOCK_BOOKING.ref}.ics`);
              else window.open(generateCalendarUrl(platform, p), "_blank");
            }}
              className="py-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl text-xs text-slate-300 flex flex-col items-center gap-1.5 transition-colors">
              <Calendar className="w-4 h-4" />{label}
            </button>
          ))}
        </div>
      </SectionCard>

      {/* KYC */}
      <SectionCard>
        <h3 className="font-semibold mb-3 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />Identity Verification
          <span className="ml-auto"><StatusBadge status={allKycDone ? "DOCUMENTS_SUBMITTED" : "UNVERIFIED"} /></span>
        </h3>
        <div className="space-y-3">
          {kycDocs.map((doc) => (
            <div key={doc.type} className="flex items-center gap-3 py-2 border-b border-slate-800 last:border-0">
              <div className="flex-1">
                <p className="text-sm">{DOCUMENT_LABELS[doc.type]}</p>
                {doc.status === "done" && <p className="text-xs text-emerald-400 mt-0.5">✓ Uploaded</p>}
              </div>
              {doc.status === "done" ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              ) : (
                <label className="cursor-pointer">
                  <div className="flex items-center gap-1.5 text-xs px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-slate-300 hover:border-sky-600 transition-colors">
                    {doc.status === "uploading" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                    {doc.file && doc.status === "idle" ? (
                      <span onClick={(e) => { e.preventDefault(); handleUpload(doc.type); }}>Upload</span>
                    ) : doc.status === "uploading" ? "Uploading…" : "Choose file"}
                  </div>
                  {doc.status !== "uploading" && (
                    <input type="file" className="hidden" accept=".jpg,.jpeg,.png,.webp,.pdf"
                      onChange={(e) => handleFileChange(doc.type, e)} />
                  )}
                </label>
              )}
            </div>
          ))}
        </div>
      </SectionCard>

      {/* Baggage policy */}
      <SectionCard>
        <h3 className="font-semibold mb-3 flex items-center gap-2"><Luggage className="w-4 h-4 text-sky-400" />Baggage Policy</h3>
        <div className="space-y-2">
          {BAGGAGE_POLICY.tiers.map((tier) => (
            <div key={tier.tier} className="flex justify-between text-sm py-2 border-b border-slate-800 last:border-0">
              <div>
                <p className="capitalize">{tier.tier.toLowerCase().replace("_", " ")}</p>
                <p className="text-xs text-slate-500">Up to {tier.maxKg}kg</p>
              </div>
              <span className={cn("font-semibold", tier.feePence === 0 ? "text-emerald-400" : "text-white")}>
                {tier.feePence === 0 ? "Free" : tier.fee}
              </span>
            </div>
          ))}
        </div>
        <p className="text-xs text-amber-400 mt-3">Overage: {BAGGAGE_POLICY.overageFeePerKg}/kg over tier limit</p>
      </SectionCard>
    </div>
  );
}

// ─── MAIN DASHBOARD ───────────────────────────

const TABS: { id: Tab; label: string; icon: React.ElementType }[] = [
  { id: "BOOK", label: "Book", icon: Plane },
  { id: "TRIPS", label: "Trips", icon: Clock },
  { id: "CLIQUE", label: "Clique", icon: Users },
  { id: "SAFETY", label: "Safety", icon: Shield },
  { id: "COMMS", label: "Comms", icon: MessageCircle },
  { id: "MORE", label: "More", icon: MoreHorizontal },
];

export default function RiderDashboard() {
  const [activeTab, setActiveTab] = useState<Tab>("BOOK");

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-slate-950/95 backdrop-blur border-b border-slate-800 px-4 py-3">
        <div className="max-w-lg mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-sky-500 rounded-lg flex items-center justify-center">
              <Plane className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold tracking-tight">TransportSystem</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs text-slate-400">{CURRENT_USER.name}</span>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-lg mx-auto px-4 pb-28 pt-5">
        {activeTab === "BOOK"   && <BookTab />}
        {activeTab === "TRIPS"  && <TripsTab />}
        {activeTab === "CLIQUE" && <CliqueTab />}
        {activeTab === "SAFETY" && <SafetyTab />}
        {activeTab === "COMMS"  && <CommsTab />}
        {activeTab === "MORE"   && <MoreTab />}
      </main>

      {/* Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 bg-slate-900/97 backdrop-blur border-t border-slate-800 px-2 py-2 z-10">
        <div className="max-w-lg mx-auto grid grid-cols-6 gap-1">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => setActiveTab(id)}
              className={cn("flex flex-col items-center gap-0.5 py-1.5 px-1 rounded-xl transition-all text-xs",
                activeTab === id ? "bg-sky-500/10 text-sky-400" : "text-slate-500 hover:text-slate-300")}>
              <Icon className="w-5 h-5" />
              <span className="text-[10px]">{label}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
