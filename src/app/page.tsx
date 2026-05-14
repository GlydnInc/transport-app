'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { MapPin, Navigation, Zap, ArrowRight } from 'lucide-react';

const Logo = () => (
  <div className="group flex items-center gap-1.5">
    <span className="text-2xl font-black tracking-tighter bg-gradient-to-r from-white via-sky-400 to-sky-600 bg-clip-text text-transparent group-hover:opacity-80 transition-opacity">
      GLYDN
    </span>
    <div className="w-1.5 h-1.5 rounded-full bg-sky-500 shadow-[0_0_10px_rgba(14,165,233,0.8)]" />
  </div>
);

export default function LandingPage() {
  const [pickup, setPickup] = useState('');
  const [dropoff, setDropoff] = useState('');

  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans selection:bg-sky-500/30">
      {/* HEADER */}
      <header className="fixed top-0 w-full z-50 bg-slate-950/80 backdrop-blur-md border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link href="/"><Logo /></Link>

          <nav className="hidden md:flex items-center gap-8">
            <Link href="/rider-signup" className="text-xs font-bold uppercase tracking-widest text-slate-400 hover:text-white transition-colors">Rider</Link>
            <Link href="/driver-signup" className="text-xs font-bold uppercase tracking-widest text-slate-400 hover:text-white transition-colors">Driver</Link>
            <Link 
              href="/dashboard" 
              className="px-6 py-2.5 bg-white text-slate-950 text-xs font-black uppercase tracking-widest rounded-full hover:bg-sky-400 transition-all shadow-[0_0_20px_rgba(255,255,255,0.1)]"
            >
              Dashboard
            </Link>
          </nav>
        </div>
      </header>

      {/* HERO SECTION */}
      <main className="pt-40 pb-20 px-6">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/10 border border-sky-500/20 text-sky-400 text-[10px] font-black uppercase tracking-[0.2em]">
              <Zap size={12} fill="currentColor" /> Glide in a flight-style ride
            </div>
            <h1 className="text-6xl md:text-8xl font-black leading-[0.85] tracking-tighter">
              YOUR JOURNEY, <br />
              <span className="text-sky-500">PRECISELY <br />ROUTED.</span>
            </h1>
            <p className="text-lg text-slate-400 max-w-sm leading-relaxed font-medium">
              Move with precision, real-time tracking, instant booking, and flight-level reliability.
            </p>
          </div>

          {/* Booking Card */}
          <div className="bg-slate-900/40 border border-white/10 p-10 rounded-[2.5rem] backdrop-blur-2xl shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-sky-500 to-transparent opacity-50" />
            <h3 className="text-xl font-bold mb-8 flex items-center gap-2 text-white">
               Book a Ride <div className="w-1 h-1 rounded-full bg-sky-500" />
            </h3>
            <div className="space-y-4">
              <div className="relative">
                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                <input 
                  type="text"
                  placeholder="Pickup location"
                  value={pickup}
                  onChange={(e) => setPickup(e.target.value)}
                  className="w-full bg-slate-950/50 border border-white/5 rounded-2xl py-5 pl-12 pr-4 focus:outline-none focus:border-sky-500/50 transition-all text-sm text-white"
                />
              </div>
              <div className="relative">
                <Navigation className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                <input 
                  type="text"
                  placeholder="Drop-off location"
                  value={dropoff}
                  onChange={(e) => setDropoff(e.target.value)}
                  className="w-full bg-slate-950/50 border border-white/5 rounded-2xl py-5 pl-12 pr-4 focus:outline-none focus:border-sky-500/50 transition-all text-sm text-white"
                />
              </div>
              <button className="w-full bg-sky-500 hover:bg-sky-400 text-slate-950 font-black py-6 rounded-2xl flex items-center justify-center gap-3 transition-all shadow-lg shadow-sky-500/20 active:scale-[0.98]">
                BOOK A RIDE <ArrowRight size={20} />
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-white/5 pt-24 pb-12 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-16 mb-24">
            <div className="col-span-2">
              <Link href="/" className="inline-block mb-6"><Logo /></Link>
              <p className="text-slate-500 text-sm max-w-xs leading-relaxed">
                Making transportation social and your ride smart with precision, security, and seamless connectivity.
              </p>
            </div>
            <div className="space-y-6">
              <h4 className="text-[10px] font-black uppercase text-slate-500 tracking-[0.3em]">Company</h4>
              <nav className="flex flex-col gap-3">
                <Link href="/about" className="text-sm text-slate-400 hover:text-white transition-colors">About Us</Link>
                <Link href="/careers" className="text-sm text-slate-400 hover:text-white transition-colors">Careers</Link>
                <Link href="/contact" className="text-sm text-slate-400 hover:text-white transition-colors">Contact</Link>
              </nav>
            </div>
            <div className="space-y-6">
              <h4 className="text-[10px] font-black uppercase text-slate-500 tracking-[0.3em]">Support</h4>
              <p className="text-sm text-slate-300 font-medium">support@glydn.live</p>
              <div className="flex gap-6 pt-2">
                <Link href="/rider-signup" className="text-[10px] font-bold uppercase tracking-widest text-slate-500 hover:text-sky-400 transition-colors">Rider</Link>
                <Link href="/driver-signup" className="text-[10px] font-bold uppercase tracking-widest text-slate-500 hover:text-sky-400 transition-colors">Driver</Link>
              </div>
            </div>
          </div>
          <div className="flex flex-col md:flex-row justify-between items-center pt-12 border-t border-white/5 gap-8">
            <p className="text-[9px] text-slate-600 font-bold uppercase tracking-[0.4em]">
              © 2026 GLYDN TECHNOLOGIES INC. ALL RIGHTS RESERVED.
            </p>
            <div className="flex gap-10">
              <Link href="/privacy" className="text-[9px] text-slate-600 hover:text-slate-400 uppercase tracking-[0.2em] transition-colors">Privacy</Link>
              <Link href="/terms" className="text-[9px] text-slate-600 hover:text-slate-400 uppercase tracking-[0.2em] transition-colors">Terms</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}