"use client";

import React, { useState } from "react";
import Link from "next/link";
import GlydnLogo from "@/components/GlydnLogo";

export default function LandingPage() {
  const [isDarkMode, setIsDarkMode] = useState(true);

  return (
    <div className={`min-h-screen font-sans antialiased transition-colors duration-200 ${isDarkMode ? 'bg-glydn-obsidian-950 text-slate-100' : 'bg-slate-50 text-slate-950'}`}>
      
      <header className={`w-full h-20 border-b z-40 transition-colors duration-200 ${isDarkMode ? 'bg-glydn-obsidian-950 border-slate-900' : 'bg-white border-slate-200 shadow-xs'}`}>
        <div className="max-w-7xl mx-auto px-6 h-full flex items-center justify-between">
          
          <Link href="/" className="fixed top-6 left-6 z-50 inline-block cursor-pointer">
            <GlydnLogo isDarkMode={isDarkMode} />
          </Link>
          
          <div className="flex items-center gap-4 ml-auto">
            <button 
              onClick={() => setIsDarkMode(!isDarkMode)} 
              className={`p-2.5 border transition-all ${isDarkMode ? 'border-slate-800 bg-slate-900 text-slate-300 hover:text-white' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100 shadow-xs'}`}
              aria-label="Toggle Theme"
            >
              {isDarkMode ? (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                  <circle cx="12" cy="12" r="5" />
                  <path strokeLinecap="round" d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
                </svg>
              ) : (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              )}
            </button>
            
            <a href="/dashboard" className={`px-5 py-2.5 font-bold text-xs uppercase tracking-widest transition-all ${isDarkMode ? 'bg-white text-glydn-obsidian-950 hover:bg-slate-200' : 'bg-slate-900 text-white hover:bg-slate-800 shadow-sm'}`}>
              Rider
            </a>
            <a href="/driver" className={`px-5 py-2.5 border font-bold text-xs uppercase tracking-widest transition-all ${isDarkMode ? 'border-slate-700 text-white hover:border-white hover:bg-slate-900' : 'border-slate-300 text-slate-800 hover:border-slate-950 hover:bg-slate-100'}`}>
              Driver
            </a>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-7 space-y-6 text-left pl-0 md:pl-4">
          <span className={`text-xs font-mono font-bold tracking-widest uppercase ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
            Glide in a flight-style ride
          </span>
          <h1 className={`text-4xl md:text-6xl font-black tracking-tighter uppercase leading-none ${isDarkMode ? 'text-white' : 'text-slate-950'}`}>
            YOUR JOURNEY,<br />
            <span className={isDarkMode ? 'text-slate-400' : 'text-slate-500'}>PRECISELY</span><br />
            ROUTED.
          </h1>
          <p className={`text-sm md:text-base font-medium leading-relaxed max-w-xl ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
            Move with precision, real-time tracking, instant booking, and flight-level reliability.
          </p>
        </div>

        <div className="lg:col-span-5">
          <div className={`p-6 border transition-colors duration-200 ${isDarkMode ? 'bg-glydn-obsidian-900 border-slate-900' : 'bg-white border-slate-200 shadow-lg'}`}>
            <h3 className="text-xs font-bold font-mono uppercase tracking-wider mb-4">Request Route</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1">Pickup location</label>
                <input type="text" placeholder="Enter departure layout..." className={`w-full text-xs p-3 border rounded-none bg-transparent outline-none ${isDarkMode ? 'border-slate-800 focus:border-slate-500 text-white' : 'border-slate-200 focus:border-slate-900 text-slate-950'}`} />
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1">Drop-off point</label>
                <input type="text" placeholder="Enter destination workspace..." className={`w-full text-xs p-3 border rounded-none bg-transparent outline-none ${isDarkMode ? 'border-slate-800 focus:border-slate-500 text-white' : 'border-slate-200 focus:border-slate-900 text-slate-950'}`} />
              </div>
              <button className={`w-full mt-4 py-3.5 text-xs font-black uppercase tracking-widest transition-all ${isDarkMode ? 'bg-white text-glydn-obsidian-950 hover:bg-slate-200' : 'bg-slate-900 text-white hover:bg-slate-800'}`}>
                BOOK A RIDE
              </button>
            </div>
          </div>
        </div>
      </main>

      <footer className={`border-t transition-colors duration-200 ${isDarkMode ? 'bg-glydn-obsidian-950 border-slate-900 text-slate-400' : 'bg-white border-slate-200 text-slate-700 shadow-inner'}`}>
        <div className="max-w-7xl mx-auto px-6 py-16">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-12 border-b dark:border-slate-900 border-slate-200">
            <div className="md:col-span-5 space-y-4">
              <Link href="/" className="inline-block cursor-pointer">
                <GlydnLogo isDarkMode={isDarkMode} />
              </Link>
              <p className="text-xs leading-relaxed max-w-sm text-slate-400 font-medium">
                Premium transportation, crisp ride, seamless connectivity, social and smart experience.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-6 md:col-span-7">
              <div className="space-y-3">
                <h4 className="text-[10px] font-mono uppercase tracking-widest font-black text-slate-400">Company</h4>
                <ul className="text-xs space-y-2 font-medium">
                  <li><a href="#about" className="hover:text-slate-950 dark:hover:text-white transition">About</a></li>
                  <li><a href="#fleet" className="hover:text-slate-950 dark:hover:text-white transition">Fleet</a></li>
                  <li><a href="#services" className="hover:text-slate-950 dark:hover:text-white transition">Services</a></li>
                  <li><a href="#careers" className="hover:text-slate-950 dark:hover:text-white transition">Careers</a></li>
                </ul>
              </div>

              <div className="space-y-3">
                <h4 className="text-[10px] font-mono uppercase tracking-widest font-black text-slate-400">Contact</h4>
                <ul className="text-xs space-y-2 font-mono">
                  <li><a href="mailto:support@glydn.live" className="hover:text-slate-950 dark:hover:text-white transition lowercase">support@glydn.live</a></li>
                </ul>
              </div>

              <div className="space-y-3">
                <h4 className="text-[10px] font-mono uppercase tracking-widest font-black text-slate-400">Policy</h4>
                <ul className="text-xs space-y-2 font-medium">
                  <li><a href="/privacy" className="hover:text-white transition">Privacy</a></li>
                  <li><a href="/data" className="hover:text-white transition">Data</a></li>
                </ul>
              </div>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-[10px] font-mono tracking-wider uppercase text-slate-500">
            <div>© 2026 GLYDN TECHNOLOGIES INC. ALL RIGHTS RESERVED.</div>
            <div className="flex gap-6">
              <a href="/dashboard" className="hover:text-slate-950 dark:hover:text-white transition">Rider</a>
              <a href="/driver" className="hover:text-slate-950 dark:hover:text-white transition">Driver</a>
            </div>
          </div>
        </div>
      </footer>

    </div>
  );
}
