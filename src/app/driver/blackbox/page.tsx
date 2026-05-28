'use client';
import React, { useState } from 'react';

export default function DriverBlackboxPanel() {
  const [isRecording, setIsRecording] = useState(true);

  return (
    <main className="min-h-screen bg-black p-6 font-mono text-xs text-neutral-400 selection:bg-red-950">
      <div className="mx-auto max-w-lg border border-neutral-900 bg-zinc-950 p-6 shadow-2xl">
        <header className="flex items-center justify-between border-b border-neutral-900 pb-4">
          <div>
            <h1 className="font-bold uppercase tracking-widest text-neutral-200">GLYDN DRIVER BLACKBOX ENGINE</h1>
            <p className="text-[10px] text-neutral-500">Continuous Encrypted Telemetry & Spatial Audio Grid</p>
          </div>
          <div className={`h-2.5 w-2.5 rounded-full ${isRecording ? 'animate-pulse bg-red-600' : 'bg-neutral-700'}`} />
        </header>

        <div className="mt-6 space-y-4">
          <div className="bg-neutral-900 p-4 border-l-2 border-red-600">
            <span className="block font-bold text-neutral-200">AUTOMATED TELEMETRY PIPELINE STATUS: ACTIVE</span>
            <span className="mt-1 block text-[11px] text-neutral-500">AES-GCM Web Crypto stream operating at high structural accuracy. Background location collection active.</span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-center text-[11px]">
            <div className="bg-zinc-900 p-3 border border-neutral-800">
              <span className="block text-neutral-500">VAD DECIBEL STATUS</span>
              <span className="mt-1 block font-bold text-neutral-200">-52.4 dBFS</span>
            </div>
            <div className="bg-zinc-900 p-3 border border-neutral-800">
              <span className="block text-neutral-500">MOTION ACCELERATION</span>
              <span className="mt-1 block font-bold text-emerald-400">0.02 RMS (Stable)</span>
            </div>
          </div>
          
          {/* == HIGHLIGHTED UPDATE: Real-time Incident Recording Activators == */}
          <div className="border border-neutral-900 bg-black p-4 space-y-2">
            <span className="block font-bold text-[10px] uppercase text-neutral-500 tracking-wider">Escort Instinct Recording Activations</span>
            <div className="flex justify-between text-neutral-400 text-[11px] border-b border-neutral-900 pb-1">
              <span>Primary Recording Profile Mode</span>
              <span className="text-white font-bold uppercase">Instinct (Automated Audio/4K Video)</span>
            </div>
            <div className="flex justify-between text-neutral-400 text-[11px]">
              <span>Digital Signal Processing Engine</span>
              <span className="text-emerald-500 font-bold">Noise Suppressed / Cryptographically Gated</span>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}