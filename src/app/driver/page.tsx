"use client";

import React, { useState } from "react";
import Link from "next/link";
import GlydnLogo from "@/components/GlydnLogo";

export default function DriverDashboard() {
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [activeTab, setActiveTab] = useState<"HUD" | "CONDUCT" | "VETTING">("HUD");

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
            <span className="text-[10px] font-mono tracking-widest text-slate-400 uppercase font-bold">Driver Core</span>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-12">
        <nav className="flex gap-4 border-b dark:border-slate-800 border-slate-200 mb-8 font-mono text-xs uppercase tracking-wider">
          <button onClick={() => setActiveTab("HUD")} className={`pb-3 border-b-2 ${activeTab === "HUD" ? "border-slate-950 dark:border-white text-slate-950 dark:text-white font-bold" : "border-transparent text-slate-400"}`}>Execution Space</button>
          <button onClick={() => setActiveTab("CONDUCT")} className={`pb-3 border-b-2 ${activeTab === "CONDUCT" ? "border-slate-950 dark:border-white text-slate-950 dark:text-white font-bold" : "border-transparent text-slate-400"}`}>Code of Conduct</button>
          <button onClick={() => setActiveTab("VETTING")} className={`pb-3 border-b-2 ${activeTab === "VETTING" ? "border-slate-950 dark:border-white text-slate-950 dark:text-white font-bold" : "border-transparent text-slate-400"}`}>Vetting Registry</button>
        </nav>

        <div className={`p-8 border ${isDarkMode ? 'bg-glydn-obsidian-900 border-slate-900' : 'bg-white border-slate-200 shadow-md'}`}>
          {activeTab === "HUD" && (
            <div>
              <h2 className="text-base font-bold uppercase tracking-widest mb-1">Automated Dispatch Engine</h2>
              <div className="mt-6 py-12 border dark:border-slate-800 border-slate-200 text-center font-mono text-xs text-slate-400 uppercase tracking-widest">Awaiting system order dispatch...</div>
            </div>
          )}
          {activeTab === "CONDUCT" && (
            <div>
              <h2 className="text-base font-bold uppercase tracking-widest mb-4">Ambassador Rules Framework</h2>
              <p className="text-xs font-mono text-slate-400 leading-relaxed">Company shirts must be tucked cleanly into dark tailored trousers, matching closed formal footwear. Casual wear is strictly prohibited during operation.</p>
            </div>
          )}
          {activeTab === "VETTING" && (
            <div>
              <h2 className="text-base font-bold uppercase tracking-widest mb-4">High-Vetting Identity Monitoring</h2>
              <p className="text-xs font-mono text-slate-400">Continuous background checks and guarantor verification active for asset tracking safety logs.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
