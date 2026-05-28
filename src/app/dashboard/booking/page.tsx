'use client';
import React, { useState } from 'react';

export default function FlightBookingTerminal() {
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('08:00');
  {/* == HIGHLIGHTED UPDATE: Geometry Matrix State Selection Handler == */}
  const [geometryClassification, setGeometryClassification] = useState<'linear' | 'curvilinear' | 'complex'>('linear');

  return (
    <main className="min-h-screen bg-black p-6 font-sans text-neutral-200 selection:bg-zinc-800">
      <div className="mx-auto max-w-4xl border border-neutral-900 bg-zinc-950 p-8 shadow-2xl">
        <header className="border-b border-neutral-900 pb-4">
          <h1 className="font-mono text-xs uppercase tracking-[0.2em] text-neutral-500">Inventory Allocation</h1>
          <h2 className="text-2xl font-light text-white">Secure Flight Corridor Reservation</h2>
        </header>

        <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2">
          <div className="space-y-6">
            <div>
              <label className="block font-mono text-xs text-neutral-400 uppercase tracking-wider">Select Corridor Date</label>
              <input type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} className="mt-2 w-full border border-neutral-800 bg-neutral-900 px-4 py-3 text-white focus:outline-none focus:border-neutral-700" />
            </div>

            <div>
              <label className="block font-mono text-xs text-neutral-400 uppercase tracking-wider">Select Departure Time Node</label>
              <input type="time" value={selectedTime} onChange={e => setSelectedTime(e.target.value)} className="mt-2 w-full border border-neutral-800 bg-neutral-900 px-4 py-3 text-white focus:outline-none focus:border-neutral-700" />
            </div>
            
            {/* == HIGHLIGHTED UPDATE: Route Geometry Trajectory Selector == */}
            <div>
              <label className="block font-mono text-xs text-neutral-400 uppercase tracking-wider">Route Geometry Matrix Class</label>
              <select 
                value={geometryClassification} 
                onChange={e => setGeometryClassification(e.target.value as any)}
                className="mt-2 w-full border border-neutral-800 bg-neutral-900 px-4 py-3 text-white focus:outline-none focus:border-neutral-700 font-mono text-xs"
              >
                <option value="linear">LINEAR CORRIDOR (Economy / Business) — Constant Velocity Profile</option>
                <option value="curvilinear">CURVILINEAR CORE (Premium / First A+) — High Structural Tracking</option>
                <option value="complex">MIXED / COMPLEX HYBRID MESH — Variable Node Delay Tracking</option>
              </select>
            </div>
          </div>

          <div className="border border-neutral-900 bg-zinc-900/30 p-6">
            <h3 className="font-mono text-xs uppercase tracking-wider text-neutral-400">Corridor Allocation Constraints</h3>
            <ul className="mt-4 space-y-2 text-xs text-neutral-500">
              <li>• Wallet balance verification applied matching route rates.</li>
              <li>• Fixed Seat Allocation: 1 Front Seat / 2 Rear Seats for Sedans.</li>
              <li>• Automated 3-slot Marshall collision security checks applied.</li>
              {/* == HIGHLIGHTED UPDATE: Geometry Matrix Physics Constraint Legend == */}
              <li className="text-neutral-400 border-t border-neutral-800/60 pt-2 mt-2">
                • Current Coefficient: {geometryClassification === 'linear' ? '1.00x Wear Baseline' : geometryClassification === 'curvilinear' ? '1.45x Geodetic Grade Mod' : 'Variable Network Node Mesh Delay'}
              </li>
            </ul>
          </div>
        </div>
      </div>
    </main>
  );
}