"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ReactNode } from "react";
import {
  LayoutDashboard,
  Wallet,
  ShieldCheck,
  UserCircle2,
  Menu,
  X,
} from "lucide-react";
import { useState } from "react";

const NAV_ITEMS = [
  { label: "Dashboard", href: "/rider", icon: LayoutDashboard },
  { label: "Wallet", href: "/rider/wallet", icon: Wallet },
  { label: "Safety", href: "/rider/safety", icon: ShieldCheck },
  { label: "Profile", href: "/rider/profile", icon: UserCircle2 },
];

export default function RiderLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#090d16] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-60 min-h-screen bg-[#0f172a] border-r border-slate-800 fixed left-0 top-0 z-40">
        {/* Brand */}
        <div className="h-16 flex items-center px-6 border-b border-slate-800">
          <span className="text-amber-500 font-black text-xl tracking-widest uppercase">
            GLYDN
          </span>
          <span className="ml-2 text-[10px] text-slate-500 font-mono tracking-wider">
            RIDER
          </span>
        </div>

        {/* Desktop Nav Items */}
        <nav className="flex-1 px-4 py-6 space-y-1">
          {NAV_ITEMS.map(({ label, href, icon: Icon }) => {
            const active =
              href === "/rider" ? pathname === "/rider" : pathname.startsWith(href);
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
                {label
              }</Link>
            );
          })}
        </nav>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col md:pl-60">
        {/* Mobile Navbar */}
        <header className="md:hidden h-16 border-b border-slate-800 bg-[#0f172a] flex items-center justify-between px-6 sticky top-0 z-50">
          <span className="text-amber-500 font-black text-xl tracking-widest uppercase">
            GLYDN
          </span>
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="text-slate-400 hover:text-slate-200 focus:outline-none"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </header>

        {/* Page Content Holder */}
        <div className="p-6 md:p-8 flex-1 max-w-5xl w-full mx-auto">
          {children}
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-40 bg-black/70" onClick={() => setMobileOpen(false)}>
          <aside
            className="absolute left-0 top-14 bottom-0 w-64 bg-[#0f172a] border-r border-slate-800 p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <nav className="space-y-1">
              {NAV_ITEMS.map(({ label, href, icon: Icon }) => {
                const active =
                  href === "/rider" ? pathname === "/rider" : pathname.startsWith(href);
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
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
          </aside>
        </div>
      )}
    </div>
  );
}
