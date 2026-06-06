// src/app/driver/blackbox/page.tsx
'use client';
export const dynamic = 'force-dynamic';

import React, { useState } from 'react';

export default function DriverBlackboxPanel() {
  const [isRecording] = useState(true);

  return (
    <main className="min-h-screen bg-[#090d16] p-6 font-mono text-xs text-slate-400 selection:bg-red-950">
      <div className="mx-auto max-w-lg border border-slate-800 bg-[#0f172a] p-6 shadow-2xl">

        <header className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div>
            <h1 className="font-bold uppercase tracking-widest text-slate-200">GLYDN DRIVER BLACKBOX ENGINE</h1>
            <p className="text-[10px] text-slate-500">Continuous Encrypted Telemetry & Spatial Audio Grid</p>
          </div>
          <div className={`h-2.5 w-2.5 rounded-full ${isRecording ? 'animate-pulse bg-red-600' : 'bg-slate-700'}`} />
        </header>

        <div className="mt-6 space-y-4">
          <div className="bg-slate-900 p-4 border-l-2 border-red-600">
            <span className="block font-bold text-slate-200">AUTOMATED TELEMETRY PIPELINE STATUS: ACTIVE</span>
            <span className="mt-1 block text-[11px] text-slate-500">AES-GCM Web Crypto stream operating at high structural accuracy. Background location collection active.</span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-center text-[11px]">
            <div className="bg-[#0f172a] p-3 border border-slate-800">
              <span className="block text-slate-500">VAD DECIBEL STATUS</span>
              <span className="mt-1 block font-bold text-slate-200">-52.4 dBFS</span>
            </div>
            <div className="bg-[#0f172a] p-3 border border-slate-800">
              <span className="block text-slate-500">MOTION ACCELERATION</span>
              <span className="mt-1 block font-bold text-emerald-400">0.02 RMS (Stable)</span>
            </div>
          </div>

          <div className="border border-slate-800 bg-[#090d16] p-4 space-y-2">
            <span className="block font-bold text-[10px] uppercase text-slate-500 tracking-wider">Escort Instinct Recording Activations</span>
            <div className="flex justify-between text-slate-400 text-[11px] border-b border-slate-800 pb-1">
              <span>Primary Recording Profile Mode</span>
              <span className="text-slate-200 font-bold uppercase">Instinct (Automated Audio/4K Video)</span>
            </div>
            <div className="flex justify-between text-slate-400 text-[11px]">
              <span>Digital Signal Processing Engine</span>
              <span className="text-emerald-500 font-bold">Noise Suppressed / Cryptographically Gated</span>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}