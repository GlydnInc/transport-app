"use client";

import { Car, MapPin, Clock, Users, ArrowRight } from "lucide-react";
import { cn } from "../lib/utils";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      {/* Navigation */}
      <nav className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Car className="w-6 h-6 text-sky-400" />
          <span className="font-bold text-lg tracking-tight">Glydn</span>
        </div>
        <div className="flex gap-4 text-sm text-slate-400">
          <a href="#" className="hover:text-white transition-colors">Ride</a>
          <a href="#" className="hover:text-white transition-colors">Drive</a>
          <a href="#" className="hover:text-white transition-colors">Routes</a>
        </div>
      </nav>

      {/* Hero */}
      <section className="flex flex-col items-center justify-center px-6 py-24 text-center">
        <div className="inline-flex items-center gap-2 bg-sky-500/10 border border-sky-500/20 rounded-full px-4 py-1.5 text-sky-400 text-sm mb-8">
          <Car className="w-3.5 h-3.5" />
          <span>Glide in a flight-style ride</span>
        </div>

        <h1 className="text-5xl font-bold tracking-tight max-w-2xl mb-6 leading-tight">
          Your journey, <span className="text-sky-400">precisely routed</span>
        </h1>

        <p className="text-slate-400 text-lg max-w-lg mb-10">
          Connect with drivers on linear or curvy routes. Real-time tracking,
          instant booking, and flight-level reliability.
        </p>

        {/* Booking card */}
        <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 text-left">
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-3 bg-slate-800 rounded-xl">
              <MapPin className="w-4 h-4 text-sky-400 shrink-0" />
              <input
                className="bg-transparent text-sm text-white placeholder-slate-500 outline-none w-full"
                placeholder="Pickup location"
              />
            </div>
            <div className="flex items-center gap-3 p-3 bg-slate-800 rounded-xl">
              <MapPin className="w-4 h-4 text-emerald-400 shrink-0" />
              <input
                className="bg-transparent text-sm text-white placeholder-slate-500 outline-none w-full"
                placeholder="Drop-off location"
              />
            </div>
            <button onClick={() => alert("Button is working!")}
              className={cn(
                "w-full flex items-center justify-center gap-2",
                "bg-sky-500 hover:bg-sky-400 transition-colors",
                "text-white font-semibold rounded-xl py-3 text-sm"
              )}
            >
              Book a ride
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="grid grid-cols-3 gap-4 max-w-2xl mx-auto px-6 pb-24">
        {[
          { icon: Users, label: "Active Riders", value: "10K+" },
          { icon: Car, label: "Routes Mapped", value: "500+" },
          { icon: Clock, label: "Avg Wait Time", value: "4 min" },
        ].map(({ icon: Icon, label, value }) => (
          <div
            key={label}
            className="bg-slate-900 border border-slate-800 rounded-xl p-4 text-center"
          >
            <Icon className="w-5 h-5 text-sky-400 mx-auto mb-2" />
            <p className="text-2xl font-bold">{value}</p>
            <p className="text-xs text-slate-500 mt-1">{label}</p>
          </div>
        ))}
      </section>
    </main>
  );
}
