"use client";

import React, { useEffect, useState } from "react";

interface ActiveTripMapProps {
  pickup?: [number, number];
  dropoff?: [number, number];
  currentLocation?: [number, number];
  isMiniMap?: boolean;
}

export default function ActiveTripMap({ 
  pickup, 
  dropoff, 
  currentLocation, 
  isMiniMap = false 
}: ActiveTripMapProps) {
  const [mapEngine, setMapEngine] = useState("MapLibre (Primary)");
  
  useEffect(() => {
    // If MapLibre fails to boot or isn't chosen, drop back to backup
    if (process.env.NEXT_PUBLIC_MAP_PROVIDER === "google") {
      setMapEngine("Google Maps (Backup Mode)");
    }
  }, []);

  return (
    <div className="w-full h-full min-h-[340px] bg-slate-900/40 relative flex flex-col items-center justify-center border border-slate-800/80 text-center p-6 select-none overflow-hidden group">
      <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none"></div>
      
      <div className="z-10 max-w-sm space-y-3">
        <div className="w-9 h-9 mx-auto border border-slate-700 flex items-center justify-center text-slate-400 font-mono text-xs">
          🌐
        </div>
        <span className="block font-mono text-[11px] font-bold text-slate-300 uppercase tracking-widest">
          {mapEngine} Canvas Active
        </span>
        <p className="text-[10px] text-slate-500 font-mono leading-relaxed uppercase">
          {currentLocation ? `COORDS: [${currentLocation[0]}, ${currentLocation[1]}]` : "STREAMING POSITION VIA INTERACTION LAYERS"}
        </p>
      </div>
      
      <div className="absolute top-2 left-2 w-2 h-2 border-t border-l border-slate-700"></div>
      <div className="absolute top-2 right-2 w-2 h-2 border-t border-r border-slate-700"></div>
      <div className="absolute bottom-2 left-2 w-2 h-2 border-b border-l border-slate-700"></div>
      <div className="absolute bottom-2 right-2 w-2 h-2 border-b border-r border-slate-700"></div>
    </div>
  );
}
