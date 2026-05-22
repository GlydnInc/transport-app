'use client';

import type { GlydnLocation, TrackedUser, MapMode } from '@/lib/map/types';

interface TrackingOverlayProps {
  mode: MapMode;
  myLocation: GlydnLocation | null;
  partnerLocation: TrackedUser | null;
  partnerStale: boolean;
  escortActive: boolean;
  onCenterSelf: () => void;
  onCenterPartner: () => void;
}

function formatSpeed(speed: number | null): string {
  if (speed === null || speed < 0) return '—';
  return `${(speed * 3.6).toFixed(0)} km/h`;
}

function formatAccuracy(acc: number): string {
  if (acc < 5) return 'Precise';
  if (acc < 20) return 'Good';
  if (acc < 50) return 'Fair';
  return 'Low';
}

function timeSince(ts: number): string {
  const secs = Math.floor((Date.now() - ts) / 1000);
  if (secs < 0) return 'Now';
  if (secs < 60) return `${secs}s ago`;
  if (secs < 3600) return `${Math.floor(secs / 60)}m ago`;
  return `${Math.floor(secs / 3600)}h ago`;
}

export default function TrackingOverlay({
  mode,
  myLocation,
  partnerLocation,
  partnerStale,
  escortActive,
  onCenterSelf,
  onCenterPartner,
}: TrackingOverlayProps) {
  const isAdmin = mode === 'admin';

  return (
    <>
      {/* Visual Header Box Metrics */}
      <div className="absolute top-4 left-4 right-4 z-[10] flex flex-col md:flex-row gap-2 pointer-events-none">
        {myLocation && !isAdmin && (
          <div className="bg-slate-900/95 backdrop-blur-md p-4 rounded-xl border border-slate-800 shadow-2xl flex gap-6 pointer-events-auto min-w-[240px]">
            <Stat label="Your Signal" value={formatAccuracy(myLocation.accuracy)} />
            <Stat label="Current Speed" value={formatSpeed(myLocation.speed)} />
            <Stat label="Device Status" value={myLocation.source.toUpperCase()} />
          </div>
        )}

        {partnerLocation && (
          <div className="bg-slate-900/95 backdrop-blur-md p-4 rounded-xl border border-slate-800 shadow-2xl flex gap-6 pointer-events-auto min-w-[280px]">
            <div className="flex flex-col">
              <div className="text-[10px] font-bold text-amber-500 uppercase tracking-wider">
                TRACKING {partnerLocation.role.toUpperCase()}
              </div>
              <div className="text-sm font-semibold text-slate-100">{partnerLocation.display_name}</div>
              <div className="text-[11px] text-slate-400 mt-1">
                {partnerStale ? '⚠️ Signal lost' : `Live: ${timeSince(partnerLocation.last_seen)}`}
              </div>
            </div>
            <div className="h-8 w-[1px] bg-slate-800 self-center" />
            <Stat label="Speed" value={formatSpeed(partnerLocation.location.speed)} />
            {escortActive && (
              <div className="flex items-center gap-1.5 bg-red-950/50 px-2.5 rounded-lg border border-red-800/60 animate-pulse">
                <span className="w-2 height-2 rounded-full bg-red-500" />
                <span className="text-[10px] font-black text-red-400 tracking-widest uppercase">ESCORT</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Map Control Shortcut Floating Buttons */}
      <div className="absolute bottom-6 right-4 z-[10] flex flex-col gap-2">
        <MapButton onClick={onCenterSelf} title="Center on me">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="3" />
            <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
          </svg>
        </MapButton>

        {partnerLocation && (
          <MapButton onClick={onCenterPartner} title="Center on partner">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </MapButton>
        )}
      </div>
    </>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">{label}</div>
      <div className="text-sm font-bold text-slate-200 mt-0.5">{value}</div>
    </div>
  );
}

function MapButton({ onClick, children, title }: { onClick: () => void; children: React.ReactNode; title: string }) {
  return (
    <button
      onClick={onClick}
      title={title}
      className="w-10 h-10 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl flex items-center justify-center text-slate-200 shadow-2xl transition-all duration-200 hover:scale-105 active:scale-95 pointer-events-auto"
    >
      {children}
    </button>
  );
}