'use client';
import React, { useEffect, useState } from 'react';

export default function TelemetryBadge() {
  const [speed, setSpeed] = useState(0);
  
  useEffect(() => {
    if (navigator.geolocation) {
      const watchId = navigator.geolocation.watchPosition((pos) => {
        setSpeed(pos.coords.speed ? pos.coords.speed * 3.6 : 0); // convert m/s to km/h
      });
      return () => navigator.geolocation.clearWatch(watchId);
    }
  }, []);

  return (
    <div className="flex gap-4 p-3 bg-zinc-950 border border-slate-800 font-mono text-[10px] uppercase tracking-widest">
      <div className="flex flex-col">
        <span className="text-slate-500">Vector Velocity</span>
        <span className="text-slate-200 font-bold">{speed.toFixed(1)} km/h</span>
      </div>
      <div className="flex flex-col border-l border-slate-800 pl-4">
        <span className="text-slate-500">Signal Lock</span>
        <span className="text-emerald-400 font-bold">Encrypted</span>
      </div>
    </div>
  );
}
