'use client';
import React, { useState, useEffect } from 'react';
import { Activity } from 'lucide-react';

export default function TelemetryBadge() {
  const [status, setStatus] = useState<'ONLINE' | 'LATENCY_BURST' | 'OFFLINE'>('ONLINE');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const updateStatus = () => setStatus(navigator.onLine ? 'ONLINE' : 'OFFLINE');
    window.addEventListener('online', updateStatus);
    window.addEventListener('offline', updateStatus);
    return () => {
      window.removeEventListener('online', updateStatus);
      window.removeEventListener('offline', updateStatus);
    };
  }, []);

  return (
    <div className="flex items-center gap-2 px-3 py-1.5 rounded bg-neutral-950 border border-neutral-900 w-fit">
      <Activity className={`h-3 w-3 ${status === 'ONLINE' ? 'text-emerald-500 animate-pulse' : 'text-red-500'}`} />
      <span className="font-mono text-[10px] font-bold tracking-widest text-slate-400 uppercase">
        Telemetry Link: <span className={status === 'ONLINE' ? 'text-emerald-400' : 'text-red-400'}>{status}</span>
      </span>
    </div>
  );
}