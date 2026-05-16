"use client";

import React, { useState } from "react";
import Link from "next/link";
import GlydnLogo from "@/components/GlydnLogo";

export default function AdminCRMWorkspace() {
  const [isDarkMode, setIsDarkMode] = useState(true);
  // Master operational switch: "ADMIN" or "CRM"
  const [systemMode, setSystemMode] = useState<"ADMIN" | "CRM">("ADMIN");
  
  // Sub-navigation tabs for granular control
  const [adminTab, setAdminTab] = useState<"DRIVERS" | "PRICING" | "LEASES">("DRIVERS");
  const [crmTab, setCrmTab] = useState<"SUPPORT" | "STAFF" | "LEVY">("SUPPORT");

  return (
    <div className={`min-h-screen font-sans antialiased flex flex-col transition-colors duration-200 ${isDarkMode ? 'bg-glydn-obsidian-950 text-slate-100' : 'bg-slate-50 text-slate-950'}`}>
      
      {/* ================= HEADER LAYER ================= */}
      <header className={`w-full h-20 border-b z-40 sticky top-0 transition-colors duration-200 ${isDarkMode ? 'bg-glydn-obsidian-950 border-slate-900' : 'bg-white border-slate-200 shadow-xs'}`}>
        <div className="max-w-7xl mx-auto px-6 h-full flex items-center justify-between">
          
          {/* Clickable Wordmark Logo (Strictly links back to /admin homepage) */}
          <Link href="/admin" className="cursor-pointer inline-block">
            <GlydnLogo isDarkMode={isDarkMode} />
          </Link>
          
          {/* CENTER SUBLIME WORKSPACE MODE SWITCHER */}
          <div className={`flex p-1 border font-mono text-xs font-bold tracking-wider ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-slate-100 border-slate-200'}`}>
            <button 
              onClick={() => setSystemMode("ADMIN")}
              className={`px-4 py-2 transition-all ${systemMode === "ADMIN" ? (isDarkMode ? "bg-white text-slate-950" : "bg-slate-950 text-white") : "text-slate-400 hover:text-slate-300"}`}
            >
              ADMIN SYSTEM
            </button>
            <button 
              onClick={() => setSystemMode("CRM")}
              className={`px-4 py-2 transition-all ${systemMode === "CRM" ? (isDarkMode ? "bg-white text-slate-950" : "bg-slate-950 text-white") : "text-slate-400 hover:text-slate-300"}`}
            >
              CRM OPERATOR
            </button>
          </div>
          
          {/* UTILITIES RIGHT SIDE */}
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsDarkMode(!isDarkMode)} 
              className={`p-2.5 border transition-all ${isDarkMode ? 'border-slate-800 bg-slate-900 text-slate-300' : 'border-slate-200 bg-white text-slate-700 shadow-xs'}`}
              aria-label="Toggle Theme"
            >
              {isDarkMode ? (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="5" /><path strokeLinecap="round" d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" /></svg>
              ) : (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
              )}
            </button>
            <div className={`hidden md:block px-3 py-1.5 font-mono text-[9px] font-bold tracking-widest border uppercase rounded-none ${isDarkMode ? 'bg-slate-900/50 border-emerald-900 text-emerald-400' : 'bg-emerald-50 border-emerald-200 text-emerald-700'}`}>
              SECURE KERNEL LIVE
            </div>
          </div>

        </div>
      </header>

      {/* ================= MAIN CONTENT HIERARCHY ================= */}
      <main className="max-w-7xl w-full mx-auto px-6 py-10 flex-1">
        
        {/* Dynamic Context Notice Banner */}
        <div className={`mb-8 p-4 border font-mono text-xs flex justify-between items-center ${isDarkMode ? 'bg-slate-900/40 border-slate-900' : 'bg-white border-slate-200 shadow-xs'}`}>
          <div className="flex items-center gap-3">
            <span className={`w-2 h-2 rounded-full animate-pulse ${systemMode === "ADMIN" ? "bg-amber-500" : "bg-blue-500"}`}></span>
            <span>CURRENT ECOSYSTEM: <strong className="uppercase tracking-wide">{systemMode} ARCHITECTURE</strong></span>
          </div>
          <span className="text-[10px] text-slate-400">LOG TIME: 2026-05 LOCAL ROUTE</span>
        </div>

        {/* ================= MODE A: ADMIN ENGINE ================= */}
        {systemMode === "ADMIN" && (
          <div className="space-y-8 animate-fadeIn">
            {/* Top Operational Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className={`p-6 border ${isDarkMode ? 'bg-glydn-obsidian-900 border-slate-900' : 'bg-white border-slate-200 shadow-xs'}`}>
                <div className="text-[10px] font-mono uppercase text-slate-400 tracking-wider">Driver Fleet Pool</div>
                <div className="text-2xl font-black mt-1">1,482 Active</div>
                <div className="text-[10px] text-emerald-400 font-mono mt-2">↑ 85% Trip Acceptance Met</div>
              </div>
              <div className={`p-6 border ${isDarkMode ? 'bg-glydn-obsidian-900 border-slate-900' : 'bg-white border-slate-200 shadow-xs'}`}>
                <div className="text-[10px] font-mono uppercase text-slate-400 tracking-wider">Global App Commission</div>
                <div className="text-2xl font-black mt-1">14.5% Baseline</div>
                <div className="text-[10px] text-slate-400 font-mono mt-2">Dynamic Velocity Surcharge Active</div>
              </div>
              <div className={`p-6 border ${isDarkMode ? 'bg-glydn-obsidian-900 border-slate-900' : 'bg-white border-slate-200 shadow-xs'}`}>
                <div className="text-[10px] font-mono uppercase text-slate-400 tracking-wider">Asset Fleet Health</div>
                <div className="text-2xl font-black mt-1">94.2% EV/Hybrid</div>
                <div className="text-[10px] text-slate-400 font-mono mt-2">Lease Tracking Active</div>
              </div>
            </div>

            {/* Inner Admin Navigation Selector */}
            <div className="border-b dark:border-slate-900 border-slate-200 flex gap-6 font-mono text-xs uppercase tracking-widest">
              <button onClick={() => setAdminTab("DRIVERS")} className={`pb-3 border-b-2 font-bold transition-all ${adminTab === "DRIVERS" ? "border-slate-950 dark:border-white text-slate-950 dark:text-white" : "border-transparent text-slate-400"}`}>Ambassador Performance</button>
              <button onClick={() => setAdminTab("PRICING")} className={`pb-3 border-b-2 font-bold transition-all ${adminTab === "PRICING" ? "border-slate-950 dark:border-white text-slate-950 dark:text-white" : "border-transparent text-slate-400"}`}>Fare & Velocity Rules</button>
              <button onClick={() => setAdminTab("LEASES")} className={`pb-3 border-b-2 font-bold transition-all ${adminTab === "LEASES" ? "border-slate-950 dark:border-white text-slate-950 dark:text-white" : "border-transparent text-slate-400"}`}>Asset Lease Registry</button>
            </div>

            {/* Sub-Tab Panel Execution Viewports */}
            <div className={`p-8 border ${isDarkMode ? 'bg-glydn-obsidian-900 border-slate-900' : 'bg-white border-slate-200 shadow-xs'}`}>
              {adminTab === "DRIVERS" && (
                <div className="space-y-4">
                  <h3 className="text-sm font-bold uppercase tracking-wider">High-Vetting Ambassador Gate</h3>
                  <p className="text-xs text-slate-400 max-w-2xl font-mono">Enforcing criteria: Minimum rating 4.5★, trip acceptance threshold 85%. Automated flagging tracking loops enabled.</p>
                  <div className="overflow-x-auto pt-4">
                    <table className="w-full text-left font-mono text-xs">
                      <thead>
                        <tr className="border-b border-slate-800 text-slate-400 text-[10px] tracking-wider uppercase">
                          <th className="pb-2">Ambassador ID</th>
                          <th className="pb-2">Acceptance Rate</th>
                          <th className="pb-2">Vetting Status</th>
                          <th className="pb-2">Action Profile</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/40">
                        <tr>
                          <td className="py-3 font-bold">GLY-2601</td>
                          <td className="py-3 text-emerald-400">89.4%</td>
                          <td className="py-3 text-slate-400">Fully Certified</td>
                          <td className="py-3"><button className="underline text-xs">Inspect logs</button></td>
                        </tr>
                        <tr>
                          <td className="py-3 font-bold">GLY-2649</td>
                          <td className="py-3 text-rose-400">79.1%</td>
                          <td className="py-3 font-bold text-amber-400">Flagged (Acceptance Low)</td>
                          <td className="py-3"><button className="underline text-xs text-rose-400">Issue Notice</button></td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {adminTab === "PRICING" && (
                <div className="space-y-6">
                  <h3 className="text-sm font-bold uppercase tracking-wider">Core Fare Calculation Logic Parameters</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-mono text-xs">
                    <div className="space-y-2 p-4 border border-dashed border-slate-800">
                      <span className="block text-slate-400 font-bold uppercase text-[10px]">Stationary Surcharge Sieve</span>
                      <p className="text-xs text-slate-300">If vehicle speed falls below 3 km/h for more than 5 minutes continuously, server triggers time-based wait invoicing rules automatically.</p>
                    </div>
                    <div className="space-y-2 p-4 border border-dashed border-slate-800">
                      <span className="block text-slate-400 font-bold uppercase text-[10px]">App Commission Cap</span>
                      <p className="text-xs text-slate-300">Hardlocked strictly between 13.00% and 15.00% max payout split parameter logic.</p>
                    </div>
                  </div>
                </div>
              )}

              {adminTab === "LEASES" && (
                <div className="space-y-4">
                  <h3 className="text-sm font-bold uppercase tracking-wider">Asset Lifecycle Infrastructure Tracking</h3>
                  <p className="text-xs text-slate-400 font-mono">Continuous operational monitoring comparing high-efficiency hybrid structures against baseline petrol fleet fuel cost overhead indicators.</p>
                  <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-none text-xs font-mono text-slate-300">
                    STATUS: EV Fleet Grid Cluster charging stations telemetry feed returning 100% operational uptime telemetry loop tags.
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================= MODE B: CRM STAFF OPERATIONS ================= */}
        {systemMode === "CRM" && (
          <div className="space-y-8 animate-fadeIn">
            {/* Top CRM Performance Data Strips */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className={`p-6 border ${isDarkMode ? 'bg-glydn-obsidian-900 border-slate-900' : 'bg-white border-slate-200 shadow-xs'}`}>
                <div className="text-[10px] font-mono uppercase text-slate-400 tracking-wider">Active Staff Logs</div>
                <div className="text-2xl font-black mt-1">42 Operators</div>
                <div className="text-[10px] text-slate-400 font-mono mt-2">Lagos Central CRM Node Active</div>
              </div>
              <div className={`p-6 border ${isDarkMode ? 'bg-glydn-obsidian-900 border-slate-900' : 'bg-white border-slate-200 shadow-xs'}`}>
                <div className="text-[10px] font-mono uppercase text-slate-400 tracking-wider">Pending Support Queues</div>
                <div className="text-2xl font-black mt-1">7 Requests Open</div>
                <div className="text-[10px] text-emerald-400 font-mono mt-2">Response Speed: Optimal (&lt; 2m)</div>
              </div>
              <div className={`p-6 border ${isDarkMode ? 'bg-glydn-obsidian-900 border-slate-900' : 'bg-white border-slate-200 shadow-xs'}`}>
                <div className="text-[10px] font-mono uppercase text-slate-400 tracking-wider">Levy Compliance Invoicing</div>
                <div className="text-2xl font-black mt-1">100% Reconciled</div>
                <div className="text-[10px] text-slate-400 font-mono mt-2">Lagos RIF Registry Sync Enabled</div>
              </div>
            </div>

            {/* Inner CRM Sub-Navigation Selector */}
            <div className="border-b dark:border-slate-900 border-slate-200 flex gap-6 font-mono text-xs uppercase tracking-widest">
              <button onClick={() => setCrmTab("SUPPORT")} className={`pb-3 border-b-2 font-bold transition-all ${crmTab === "SUPPORT" ? "border-slate-950 dark:border-white text-slate-950 dark:text-white" : "border-transparent text-slate-400"}`}>Rider/Driver Support Core</button>
              <button onClick={() => setCrmTab("STAFF")} className={`pb-3 border-b-2 font-bold transition-all ${crmTab === "STAFF" ? "border-slate-950 dark:border-white text-slate-950 dark:text-white" : "border-transparent text-slate-400"}`}>Staff Activity Monitoring</button>
              <button onClick={() => setCrmTab("LEVY")} className={`pb-3 border-b-2 font-bold transition-all ${crmTab === "LEVY" ? "border-slate-950 dark:border-white text-slate-950 dark:text-white" : "border-transparent text-slate-400"}`}>Lagos RIF Levy Vault</button>
            </div>

            {/* Sub-Tab Panel Execution Viewports */}
            <div className={`p-8 border ${isDarkMode ? 'bg-glydn-obsidian-900 border-slate-900' : 'bg-white border-slate-200 shadow-xs'}`}>
              {crmTab === "SUPPORT" && (
                <div className="space-y-4">
                  <h3 className="text-sm font-bold uppercase tracking-wider">Live Interaction Desks</h3>
                  <div className="border border-slate-800 rounded-none divide-y divide-slate-800 text-xs font-mono">
                    <div className="p-4 flex justify-between items-center bg-slate-900/20">
                      <div>
                        <span className="text-rose-400 font-bold">[CRITICAL]</span> Ticket #9021 — Ride Telemetry Dispute
                        <p className="text-[10px] text-slate-400 mt-1">Assigned to Operator ID: Staff-40</p>
                      </div>
                      <button className="px-3 py-1.5 border border-slate-700 hover:border-white text-[11px] uppercase tracking-wider">Interact</button>
                    </div>
                    <div className="p-4 flex justify-between items-center">
                      <div>
                        <span className="text-slate-400 font-bold">[INQUIRY]</span> Ticket #9022 — Ambassador Wardrobe Request
                        <p className="text-[10px] text-slate-400 mt-1">Assigned to Operator ID: Staff-12</p>
                      </div>
                      <button className="px-3 py-1.5 border border-slate-700 hover:border-white text-[11px] uppercase tracking-wider">Interact</button>
                    </div>
                  </div>
                </div>
              )}

              {crmTab === "STAFF" && (
                <div className="space-y-4">
                  <h3 className="text-sm font-bold uppercase tracking-wider">Real-time Operator Audit Feed</h3>
                  <p className="text-xs text-slate-400 font-mono">Every parameter tweak, ticket override, and account clearance record is securely indexed below to verify pristine compliance logs.</p>
                  <div className="p-4 border border-dashed border-slate-800 font-mono text-[11px] text-slate-400 space-y-1.5">
                    <div>[11:04:12] Operator Staff-12 approved guarantor records for Ambassador Candidate GLY-311.</div>
                    <div>[09:45:50] Operator Staff-40 manually dispatched dynamic detour path routing to clear structural cluster backup.</div>
                  </div>
                </div>
              )}

              {crmTab === "LEVY" && (
                <div className="space-y-4">
                  <h3 className="text-sm font-bold uppercase tracking-wider">Lagos State Road Infrastructure Fund Registry</h3>
                  <p className="text-xs text-slate-400 font-mono">Automated micro-transaction ledger reporting unified road levy remittances directly to government partner endpoints.</p>
                  <div className="p-4 border border-slate-800 text-xs font-mono bg-slate-900/30">
                    <div className="flex justify-between border-b border-slate-800 pb-2 mb-2 text-slate-400 uppercase text-[10px]">
                      <span>Reporting Batch Node</span>
                      <span>Remittance Pool</span>
                      <span>Sync Status</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Batch_May_2026_01</span>
                      <span className="font-bold">Fully Cleared</span>
                      <span className="text-emerald-400">✓ Automated Ledger In Sync</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* ================= FOOTER LAYER ================= */}
      <footer className={`border-t mt-auto transition-colors duration-200 ${isDarkMode ? 'bg-glydn-obsidian-950 border-slate-900 text-slate-500' : 'bg-white border-slate-200 text-slate-600 shadow-inner'}`}>
        <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col md:flex-row justify-between items-center gap-4 text-[10px] font-mono tracking-wider uppercase">
          <div>© 2026 GLYDN CORE CONTROL NETWORK. ALL RIGHTS RESERVED SEPARATELY.</div>
          <div className="flex gap-6 font-bold">
            <Link href="/" className="hover:text-slate-950 dark:hover:text-white transition">Landing Workspace</Link>
            <Link href="/dashboard" className="hover:text-slate-950 dark:hover:text-white transition">Rider Console</Link>
            <Link href="/driver" className="hover:text-slate-950 dark:hover:text-white transition">Driver Console</Link>
          </div>
        </div>
      </footer>

    </div>
  );
}
