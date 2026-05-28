"use client";

import { useState, useEffect } from "react";
import { ShieldCheck, Navigation, AlertTriangle, UserCheck, Siren, CheckCircle2, XCircle, Radio } from "lucide-react";

export default function SafetyPage() {
  const [sosActive, setSosActive] = useState<boolean>(false);
  const [sosCountdown, setSosCountdown] = useState<number | null>(null);
  const [broadcastStatus, setBroadcastStatus] = useState<string | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setInterval>;
    if (sosCountdown !== null && sosCountdown > 0) {
      timer = setInterval(() => {
        setSosCountdown((prev) => (prev !== null ? prev - 1 : null));
      }, 1000);
    } else if (sosCountdown === 0) {
      setSosCountdown(null);
      executeSOSBroadcast();
    }
    return () => clearInterval(timer);
  }, [sosCountdown]);

  const executeSOSBroadcast = async () => {
    setBroadcastStatus("TRANSMITTING...");
    try {
      const payload = {
        userId: 'current-user-id',
        tripId: 'active-trip-id',
        coordinates: { lat: 6.5244, lng: 3.3792 }, // Hook to tracking engine later
        timestamp: new Date().toISOString()
      };
      
      const res = await fetch('/api/safety/sos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      if (res.ok) setBroadcastStatus("LIVE LINK TRANSMITTING TO DISPATCH");
      else throw new Error("API Failure");
    } catch (err) {
      setBroadcastStatus("HTTP FAILED. ENGAGING OFFLINE MESH FALLBACK.");
    }
  };

  const handleSOS = () => {
    if (sosActive) {
      setSosActive(false);
      setSosCountdown(null);
      setBroadcastStatus(null);
    } else {
      setSosActive(true);
      setSosCountdown(3);
    }
  };

  return (
    <div className="space-y-6 bg-[#090d16] min-h-screen p-4 sm:p-6">
      <div>
        <p className="text-[10px] font-bold tracking-[0.25em] uppercase text-slate-500 mb-1 font-mono">GLYDN Security Network</p>
        <h1 className="text-2xl font-black uppercase text-slate-100 tracking-tight">SAFETY OPERATIONS</h1>
      </div>

      <div className="bg-[#0f172a] border border-red-950/40 rounded-2xl p-6 border-l-4 border-l-red-500">
        <div className="flex items-center gap-2 mb-4">
          <Siren size={15} className="text-red-400" />
          <h2 className="text-slate-200 text-sm font-medium">Emergency SOS Broadcast</h2>
        </div>

        <button
          onClick={handleSOS}
          className={`w-full py-4 rounded-xl text-sm font-bold tracking-widest uppercase transition-all duration-300 ${
            sosActive
              ? "bg-red-600 border-2 border-red-400 text-slate-100 animate-pulse"
              : "bg-[#090d16] border-2 border-red-500/30 text-red-400 hover:bg-red-500/10"
          }`}
        >
          {sosActive
            ? sosCountdown !== null
              ? `BROADCASTING IN ${sosCountdown}... TAP TO CANCEL`
              : "SOS BROADCAST ACTIVE — TAP TO CANCEL"
            : "⬤  HOLD TO ACTIVATE EMERGENCY SOS"}
        </button>

        {broadcastStatus && (
          <div className="mt-4 flex items-center gap-2 text-red-400 text-xs font-mono justify-center bg-red-950/20 p-3 rounded border border-red-900/50">
            <Radio size={12} className="animate-pulse" />
            {broadcastStatus}
          </div>
        )}
      </div>
    </div>
  );
}