'use client';
import React, { useState } from 'react';

export default function PassengerCheckInDeck() {
  const [checkedIn, setCheckedIn] = useState(false);

  return (
    <main className="min-h-screen bg-black p-6 text-neutral-300">
      <div className="mx-auto max-w-md border border-neutral-900 bg-zinc-950 p-8 text-center shadow-xl">
        <h1 className="font-mono text-xs uppercase tracking-[0.3em] text-neutral-500">Flight Verification Gate</h1>
        <h2 className="mt-2 text-xl font-light text-white">Corridor Check-In Control Deck</h2>
        <p className="mt-4 text-xs leading-relaxed text-neutral-400">
          Check-in opens at T-24 Hours and closes explicitly at T-2 Hours. Failure to confirm results in structural seat release sequence.
        </p>
        
        <div className="mt-8 border border-dashed border-neutral-800 p-6 bg-neutral-900/20">
          {checkedIn ? (
            <p className="font-mono text-xs text-emerald-400 uppercase tracking-widest">✓ Corridor Boarding pass verified</p>
          ) : (
            <button onClick={() => setCheckedIn(true)} className="w-full bg-white px-6 py-3 font-mono text-xs font-bold uppercase tracking-widest text-black hover:bg-neutral-200 transition-colors">
              CONFIRM BOARDING STATUS
            </button>
          )}
        </div>
      </div>
    </main>
  );
}