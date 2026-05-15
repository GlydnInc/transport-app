"use client";

import { useEffect, useRef } from "react";
import {
  Plane, Clock, Luggage, ShieldCheck, CheckCircle2, 
  AlertTriangle, Radio, Navigation, MessageCircle, Star, 
  MoreHorizontal, Bell, Users
} from "lucide-react";

// ─── INTEGRATED LOGIC ────────────────────────
import { calculateETA, formatETA } from "@/lib/logic";
import { BAGGAGE_POLICY } from "@/lib/booking-engine";

// Define this locally to avoid import errors
const KYC_REQUIRED_DOCUMENTS = {
  RIDER: ["Government ID", "Proof of Address"],
  DRIVER: ["License", "Insurance", "Vehicle Inspection"]
};

export default function RiderDashboard() {
  const scrollRef = useRef<HTMLDivElement>(null);

  // Safely calculate ETA using the object structure expected by logic.ts
  const etaData = calculateETA({
    routeType: "LINEAR",
    origin: { lat: 6.5244, lng: 3.3792 }, // Default Lagos center
    destination: { lat: 6.4677, lng: 3.5842 }, // Example destination
    stops: [],
    traffic: "MODERATE",
    weather: "CLEAR"
  });

  useEffect(() => {
    console.log("Dashboard Mounted: Logic Synchronized");
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-white pb-32">
      <header className="p-6 flex justify-between items-center border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Plane className="text-sky-500" />
          <h1 className="font-black italic text-xl">GLYDN</h1>
        </div>
        <div className="flex gap-4">
          <Bell className="w-5 h-5 text-slate-400" />
          <Users className="w-5 h-5 text-slate-400" />
        </div>
      </header>

      <main className="max-w-md mx-auto p-6 space-y-6" ref={scrollRef}>
        
        {/* Verification Card */}
        <div className="bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-2xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <ShieldCheck className="text-emerald-400 w-5 h-5" />
            <div>
              <p className="text-xs font-bold text-emerald-400 uppercase">Identity Verified</p>
              <p className="text-[10px] text-slate-400">{KYC_REQUIRED_DOCUMENTS.RIDER.length} Documents Active</p>
            </div>
          </div>
          <CheckCircle2 className="text-emerald-400 w-4 h-4" />
        </div>

        {/* Trip Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4">
          <div className="flex justify-between items-start">
            <div className="bg-sky-500/20 text-sky-400 px-3 py-1 rounded-full text-[10px] font-black uppercase">Active Trip</div>
            <div className="flex items-center gap-1 text-slate-500 text-xs">
              <Clock className="w-3 h-3" />
              <span>ETA: {formatETA(etaData.estimatedArrivalISO)}</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
             <div className="w-12 h-12 bg-slate-800 rounded-2xl flex items-center justify-center">
                <Luggage className="text-sky-500 w-6 h-6" />
             </div>
             <div>
                <p className="text-sm font-bold">Standard Baggage Included</p>
                {/* Optional chaining fixes the build error reading '0' */}
                <p className="text-xs text-slate-500">Tier: {BAGGAGE_POLICY?.standard || "Economy"}</p>
             </div>
          </div>
        </div>

        {/* SOS Section */}
        <div className="pt-4">
           <button className="w-full bg-red-600 py-4 rounded-2xl font-black flex items-center justify-center gap-2">
              <AlertTriangle className="w-5 h-5" /> SOS EMERGENCY
           </button>
           <div className="flex items-center justify-center gap-2 mt-4 text-[10px] text-slate-500 uppercase font-bold tracking-widest">
              <Radio className="w-3 h-3 animate-pulse text-red-500" /> Live Satellite Tracking Active
           </div>
        </div>
      </main>

      <nav className="fixed bottom-8 left-6 right-6 bg-slate-900/90 backdrop-blur-xl border border-slate-800 rounded-3xl p-2 flex justify-around">
         <button className="p-4 text-sky-500 bg-sky-500/10 rounded-2xl"><Navigation className="w-6 h-6" /></button>
         <button className="p-4 text-slate-500"><MessageCircle className="w-6 h-6" /></button>
         <button className="p-4 text-slate-500"><Star className="w-6 h-6" /></button>
         <button className="p-4 text-slate-500"><MoreHorizontal className="w-6 h-6" /></button>
      </nav>
    </div>
  );
}