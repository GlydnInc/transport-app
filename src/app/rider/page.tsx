"use client";

import React, { useState } from "react";
import Link from "next/link";
import GlydnLogo from "@/components/GlydnLogo";

export default function RiderDashboard() {
  const [isDarkMode, setIsDarkMode] = useState(true);

  return (
    <div className={`min-h-screen font-sans antialiased transition-colors duration-200 ${isDarkMode ? 'bg-glydn-obsidian-950 text-slate-100' : 'bg-slate-50 text-slate-950'}`}>
      
      <header className={`w-full h-20 border-b z-40 transition-colors duration-200 ${isDarkMode ? 'bg-glydn-obsidian-950 border-slate-900' : 'bg-white border-slate-200 shadow-xs'}`}>
        <div className="max-w-7xl mx-auto px-6 h-full flex items-center justify-between">
          
          <Link href="/" className="fixed top-6 left-6 z-50 inline-block cursor-pointer">
            <GlydnLogo isDarkMode={isDarkMode} />
          </Link>
          
          <div className="flex items-center gap-4 ml-auto">
            <button onClick={() => setIsDarkMode(!isDarkMode)} className={`p-2.5 border transition-all ${isDarkMode ? 'border-slate-800 bg-slate-900 text-slate-300' : 'border-slate-200 bg-white text-slate-700 shadow-xs'}`}>
              {isDarkMode ? (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="5" /><path strokeLinecap="round" d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" /></svg>
              ) : (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
              )}
            </button>
            <span className="text-[10px] font-mono tracking-widest text-slate-400 uppercase font-bold">Rider Space</span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-12">
        <div className={`p-8 border ${isDarkMode ? 'bg-glydn-obsidian-900 border-slate-900' : 'bg-white border-slate-200 shadow-md'}`}>
          <h2 className="text-xl font-black uppercase tracking-tight mb-2">Rider Panel</h2>
          <p className="text-xs text-slate-400 font-mono">60-second routing system active.</p>
          <div className="mt-8 py-16 border border-dashed border-slate-700 text-center text-xs font-mono text-slate-400 uppercase tracking-widest">
            Ready for your requests...
          </div>
        </div>
      </main>
    </div>
  );
}
