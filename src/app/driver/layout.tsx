"use client";

// src/app/driver/layout.tsx

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ReactNode, useState } from "react";
import {
  LayoutDashboard,
  Radio,
  Box,
  BadgeDollarSign,
  Menu,
  X,
} from "lucide-react";

const NAV_ITEMS = [
  { label: "Dashboard",  href: "/driver",           icon: LayoutDashboard  },
  { label: "Dispatch",   href: "/driver/dispatch",  icon: Radio            },
  { label: "Black Box",  href: "/driver/blackbox",  icon: Box              },
  { label: "Earnings",   href: "/driver/earnings",  icon: BadgeDollarSign  },
];

export default function DriverLayout({ children }: { children: ReactNode }) {
  const pathname    = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  function isActive(href: string): boolean {
    return href === "/driver" ? pathname === "/driver" : pathname.startsWith(href);
  }

  return (
    <div className="min-h-screen bg-[#090d16] flex">

      {/* ── Desktop Sidebar ──────────────────────────────────────────────── */}
      <aside className="hidden md:flex flex-col w-60 min-h-screen bg-[#0f172a] border-r border-slate-800 fixed left-0 top-0 z-[99999]">

        {/* Brand */}
        <div className="h-16 flex items-center px-6 border-b border-slate-800 shrink-0">
          <span className="text-amber-500 font-black text-xl tracking-widest uppercase">
            GLYDN
          </span>
          <span className="ml-2 text-[10px] text-slate-500 font-mono tracking-wider">
            OPERATOR
          </span>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-4 py-5 space-y-0.5 overflow-y-auto">
          {NAV_ITEMS.map(({ label, href, icon: Icon }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  active
                    ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
                }`}
              >
                <Icon size={16} className={active ? "text-amber-400" : "text-slate-500"} />
                {label}
              </Link>
            );
          })}
        </nav>

        {/* Active cruise indicator strip */}
        <div className="px-4 pb-4 shrink-0">
          <div className="rounded-xl border border-slate-700/50 bg-slate-800/40 px-4 py-3">
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2 h-2 rounded-full bg-slate-600" id="cruise-status-dot" />
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                Active Cruise
              </span>
            </div>
            <p className="text-xs text-slate-600" id="cruise-status-label">
              No active cruise
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-800 shrink-0">
          <p className="text-[10px] text-slate-600 font-mono tracking-wider leading-relaxed">
            GLIDE IN THE FLIGHT-STYLE RIDE
          </p>
        </div>
      </aside>

      {/* ── Main Content ─────────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col md:pl-60">

        {/* Mobile Navbar */}
        <header className="md:hidden h-16 border-b border-slate-800 bg-[#0f172a] flex items-center justify-between px-6 sticky top-0 z-[99999] backdrop-blur-[12px]">
          <div className="flex items-center gap-2">
            <span className="text-amber-500 font-black text-xl tracking-widest uppercase">
              GLYDN
            </span>
            <span className="text-[10px] text-slate-500 font-mono tracking-wider">
              OPERATOR
            </span>
          </div>
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="text-slate-400 hover:text-slate-200 focus:outline-none"
            aria-label="Toggle navigation"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </header>

        {/* Page Content */}
        <div className="p-6 md:p-8 flex-1 max-w-5xl w-full mx-auto">
          {children}
        </div>
      </div>

      {/* ── Mobile Drawer ─────────────────────────────────────────────────── */}
      {mobileOpen && (
        <div
          className="md:hidden fixed inset-0 z-[99998] bg-black/70"
          onClick={() => setMobileOpen(false)}
        >
          <aside
            className="absolute left-0 top-16 bottom-0 w-64 bg-[#0f172a] border-r border-slate-800 flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <nav className="flex-1 p-4 space-y-0.5 overflow-y-auto">
              {NAV_ITEMS.map(({ label, href, icon: Icon }) => {
                const active = isActive(href);
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                      active
                        ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                        : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
                    }`}
                  >
                    <Icon size={16} className={active ? "text-amber-400" : "text-slate-500"} />
                    {label}
                  </Link>
                );
              })}
            </nav>
            <div className="px-6 py-4 border-t border-slate-800">
              <p className="text-[10px] text-slate-600 font-mono tracking-wider">
                GLIDE IN THE FLIGHT-STYLE RIDE
              </p>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}