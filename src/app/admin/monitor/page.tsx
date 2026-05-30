'use client';

import { useEffect, useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';

// ─── Types ───────────────────────────────────────────────────────────────────

type SOSEscalationStatus = 'active' | 'acknowledged' | 'resolved';
type ContactChannelState = 'pending' | 'sent' | 'failed';
type DeviceNetworkProfile = 'LTE' | '5G' | 'WIFI' | 'EDGE' | 'OFFLINE';
type TamperFlag = 'GPS_SPOOF' | 'SIM_SWAP' | 'APP_KILL' | 'BATTERY_PULL' | 'NONE';

interface ContactChannelMatrix {
  sms: ContactChannelState;
  email: ContactChannelState;
  voice: ContactChannelState;
}

interface SOSEscalation {
  id: string;
  passenger_id: string;
  passenger_name: string;
  trip_id: string;
  triggered_at: string;
  status: SOSEscalationStatus;
  contact_channels: ContactChannelMatrix;
  last_known_lat: number;
  last_known_lng: number;
  operator_id: string;
}

interface GeodesicPing {
  id: string;
  trip_id: string;
  passenger_id: string;
  operator_id: string;
  lat: number;
  lng: number;
  accuracy_meters: number;
  speed_kmh: number;
  bearing_deg: number;
  altitude_m: number;
  network: DeviceNetworkProfile;
  battery_pct: number;
  signal_strength_dbm: number;
  integrity_score: number;
  pinged_at: string;
}

interface SecurityException {
  id: string;
  trip_id: string;
  passenger_id: string;
  operator_id: string;
  flag: TamperFlag;
  detail: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  detected_at: string;
  resolved: boolean;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatTimestamp(iso: string): string {
  return new Date(iso).toLocaleTimeString('en-GB', {
    hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
  });
}

function formatCoord(val: number, decimals = 6): string {
  return val.toFixed(decimals);
}

function severityColor(s: SecurityException['severity']): string {
  const map: Record<SecurityException['severity'], string> = {
    LOW: 'text-slate-400',
    MEDIUM: 'text-amber-400',
    HIGH: 'text-orange-400',
    CRITICAL: 'text-rose-400',
  };
  return map[s];
}

function severityBorder(s: SecurityException['severity']): string {
  const map: Record<SecurityException['severity'], string> = {
    LOW: 'border-slate-700',
    MEDIUM: 'border-amber-800',
    HIGH: 'border-orange-800',
    CRITICAL: 'border-rose-800',
  };
  return map[s];
}

function channelBadge(state: ContactChannelState): string {
  const map: Record<ContactChannelState, string> = {
    pending: 'text-amber-400 border-amber-800',
    sent: 'text-emerald-400 border-emerald-800',
    failed: 'text-rose-400 border-rose-800',
  };
  return map[state];
}

function sosStatusColor(s: SOSEscalationStatus): string {
  const map: Record<SOSEscalationStatus, string> = {
    active: 'text-rose-400',
    acknowledged: 'text-amber-400',
    resolved: 'text-emerald-400',
  };
  return map[s];
}

function integrityColor(score: number): string {
  if (score >= 80) return 'text-emerald-400';
  if (score >= 50) return 'text-amber-400';
  return 'text-rose-400';
}

function networkBadgeColor(n: DeviceNetworkProfile): string {
  const map: Record<DeviceNetworkProfile, string> = {
    '5G': 'text-emerald-400 border-emerald-900',
    LTE: 'text-sky-400 border-sky-900',
    WIFI: 'text-violet-400 border-violet-900',
    EDGE: 'text-amber-400 border-amber-900',
    OFFLINE: 'text-rose-400 border-rose-900',
  };
  return map[n];
}

// ─── Panel Header ─────────────────────────────────────────────────────────────

function PanelHeader({ label, count, accent }: { label: string; count: number; accent: string }) {
  return (
    <div className="flex items-center justify-between px-4 py-2 border-b border-slate-800 bg-zinc-900/60 shrink-0">
      <span className={`text-xs font-mono font-semibold tracking-widest uppercase ${accent}`}>
        {label}
      </span>
      <span className="text-xs font-mono text-slate-500 border border-slate-700 px-2 py-0.5 rounded-sm">
        {count} RECORDS
      </span>
    </div>
  );
}

// ─── SOS Panel ────────────────────────────────────────────────────────────────

function SOSFeed({ escalations }: { escalations: SOSEscalation[] }) {
  return (
    <div className="flex flex-col h-full overflow-hidden">
      <PanelHeader label="SOS Escalation Monitor" count={escalations.length} accent="text-rose-400" />
      <div className="flex-1 overflow-y-auto divide-y divide-slate-900">
        {escalations.length === 0 && (
          <div className="px-4 py-6 text-center text-slate-600 text-xs font-mono tracking-widest">
            NO ACTIVE ESCALATIONS
          </div>
        )}
        {escalations.map((e) => (
          <div key={e.id} className="px-4 py-3 space-y-2 hover:bg-zinc-900/40 transition-colors">
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-200 text-sm font-mono font-medium truncate max-w-[140px]">
                {e.passenger_name}
              </span>
              <span className={`text-xs font-mono font-bold uppercase ${sosStatusColor(e.status)}`}>
                {e.status}
              </span>
              <span className="text-slate-500 text-xs font-mono shrink-0">
                {formatTimestamp(e.triggered_at)}
              </span>
            </div>
            <div className="flex gap-3 text-xs font-mono text-slate-500">
              <span>TRIP <span className="text-slate-400">{e.trip_id.slice(0, 8).toUpperCase()}</span></span>
              <span>OPR <span className="text-slate-400">{e.operator_id.slice(0, 8).toUpperCase()}</span></span>
            </div>
            <div className="flex gap-2 flex-wrap">
              {(['sms', 'email', 'voice'] as const).map((ch) => (
                <span
                  key={ch}
                  className={`text-[10px] font-mono font-bold uppercase border px-1.5 py-0.5 rounded-sm ${channelBadge(e.contact_channels[ch])}`}
                >
                  {ch} · {e.contact_channels[ch]}
                </span>
              ))}
            </div>
            <div className="text-[10px] font-mono text-slate-500">
              {formatCoord(e.last_known_lat)}, {formatCoord(e.last_known_lng)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Geodetic Stream Panel ────────────────────────────────────────────────────

function GeodesicGrid({ pings }: { pings: GeodesicPing[] }) {
  return (
    <div className="flex flex-col h-full overflow-hidden">
      <PanelHeader label="Live Geodetic Stream" count={pings.length} accent="text-sky-400" />
      <div className="flex-1 overflow-y-auto divide-y divide-slate-900">
        {pings.length === 0 && (
          <div className="px-4 py-6 text-center text-slate-600 text-xs font-mono tracking-widest">
            AWAITING TELEMETRY STREAM
          </div>
        )}
        {pings.map((p) => (
          <div key={p.id} className="px-4 py-3 space-y-2 hover:bg-zinc-900/40 transition-colors">
            <div className="flex items-center justify-between">
              <span className="text-slate-200 text-xs font-mono font-semibold tracking-wide">
                {p.trip_id.slice(0, 8).toUpperCase()}
              </span>
              <span className="text-slate-500 text-xs font-mono">{formatTimestamp(p.pinged_at)}</span>
            </div>
            <div className="grid grid-cols-2 gap-x-4 text-xs font-mono">
              <span className="text-slate-500">LAT <span className="text-slate-300">{formatCoord(p.lat)}</span></span>
              <span className="text-slate-500">LNG <span className="text-slate-300">{formatCoord(p.lng)}</span></span>
            </div>
            <div className="grid grid-cols-3 gap-x-3 text-[10px] font-mono text-slate-500">
              <span>SPD <span className="text-slate-300">{p.speed_kmh.toFixed(1)}km/h</span></span>
              <span>ALT <span className="text-slate-300">{p.altitude_m.toFixed(0)}m</span></span>
              <span>ACC <span className="text-slate-300">±{p.accuracy_meters.toFixed(1)}m</span></span>
            </div>
            <div className="grid grid-cols-3 gap-x-3 text-[10px] font-mono text-slate-500">
              <span>BAT <span className="text-slate-300">{p.battery_pct}%</span></span>
              <span>SIG <span className="text-slate-300">{p.signal_strength_dbm}dBm</span></span>
              <span>BRG <span className="text-slate-300">{p.bearing_deg}°</span></span>
            </div>
            <div className="flex items-center justify-between">
              <span
                className={`text-[10px] font-mono font-bold uppercase border px-1.5 py-0.5 rounded-sm ${networkBadgeColor(p.network)}`}
              >
                {p.network}
              </span>
              <span className={`text-xs font-mono font-bold ${integrityColor(p.integrity_score)}`}>
                INTEGRITY {p.integrity_score}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Security Exception Ledger ────────────────────────────────────────────────

function SecurityLedger({ exceptions }: { exceptions: SecurityException[] }) {
  return (
    <div className="flex flex-col h-full overflow-hidden">
      <PanelHeader label="Security Exception Ledger" count={exceptions.length} accent="text-amber-400" />
      <div className="flex-1 overflow-y-auto divide-y divide-slate-900">
        {exceptions.length === 0 && (
          <div className="px-4 py-6 text-center text-slate-600 text-xs font-mono tracking-widest">
            NO EXCEPTIONS LOGGED
          </div>
        )}
        {exceptions.map((ex) => (
          <div key={ex.id} className="px-4 py-3 space-y-2 hover:bg-zinc-900/40 transition-colors">
            <div className="flex items-center justify-between gap-2">
              <span className={`text-xs font-mono font-bold uppercase border px-1.5 py-0.5 rounded-sm ${severityColor(ex.severity)} ${severityBorder(ex.severity)}`}>
                {ex.severity}
              </span>
              <span className="text-slate-400 text-xs font-mono font-semibold uppercase">
                {ex.flag}
              </span>
              <span className={`text-[10px] font-mono ${ex.resolved ? 'text-emerald-400' : 'text-rose-400'}`}>
                {ex.resolved ? 'RESOLVED' : 'OPEN'}
              </span>
            </div>
            <div className="flex gap-3 text-xs font-mono text-slate-500">
              <span>TRIP <span className="text-slate-400">{ex.trip_id.slice(0, 8).toUpperCase()}</span></span>
              <span>OPR <span className="text-slate-400">{ex.operator_id.slice(0, 8).toUpperCase()}</span></span>
            </div>
            <div className="text-[10px] font-mono text-slate-400 leading-relaxed">{ex.detail}</div>
            <div className="text-[10px] font-mono text-slate-600">{formatTimestamp(ex.detected_at)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Status Bar ───────────────────────────────────────────────────────────────

function StatusBar({
  connected, lastTick, sosCount, pingCount, exceptionCount,
}: {
  connected: boolean; lastTick: string | null;
  sosCount: number; pingCount: number; exceptionCount: number;
}) {
  return (
    <div className="flex items-center gap-4 px-4 py-2 border-b border-slate-900 bg-black text-[10px] font-mono text-slate-500 flex-wrap shrink-0">
      <div className="flex items-center gap-1.5">
        <span className={`w-1.5 h-1.5 rounded-full ${connected ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`} />
        <span className={connected ? 'text-emerald-500' : 'text-rose-400'}>
          {connected ? 'STREAM LIVE' : 'STREAM DOWN'}
        </span>
      </div>
      <span className="text-slate-700">|</span>
      <span>SOS <span className={sosCount > 0 ? 'text-rose-400 font-bold' : 'text-slate-400'}>{sosCount}</span></span>
      <span>PINGS <span className="text-sky-400">{pingCount}</span></span>
      <span>EXCEPTIONS <span className={exceptionCount > 0 ? 'text-amber-400' : 'text-slate-400'}>{exceptionCount}</span></span>
      <span className="text-slate-700">|</span>
      <span className="ml-auto">
        LAST TICK <span className="text-slate-400">{lastTick ?? '—'}</span>
      </span>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function AdminMonitorPage() {
  const [sosEscalations, setSosEscalations] = useState<SOSEscalation[]>([]);
  const [geodesicPings, setGeodesicPings] = useState<GeodesicPing[]>([]);
  const [securityExceptions, setSecurityExceptions] = useState<SecurityException[]>([]);
  const [streamConnected, setStreamConnected] = useState(false);
  const [lastTick, setLastTick] = useState<string | null>(null);

  const MAX_PINGS = 50;
  const MAX_EXCEPTIONS = 100;

  const supabase = createClient();

  const tickNow = useCallback(() => {
    setLastTick(new Date().toLocaleTimeString('en-GB', { hour12: false }));
  }, []);

  useEffect(() => {
    async function bootstrap() {
      const [sosRes, pingRes, excRes] = await Promise.all([
        supabase
          .from('sos_escalations' as any)
          .select('*')
          .in('status', ['active', 'acknowledged'])
          .order('triggered_at', { ascending: false })
          .limit(20),
        supabase
          .from('location_pings' as any)
          .select('*')
          .order('pinged_at', { ascending: false })
          .limit(MAX_PINGS),
        supabase
          .from('security_exceptions' as any)
          .select('*')
          .order('detected_at', { ascending: false })
          .limit(MAX_EXCEPTIONS),
      ]);

      if (sosRes.data) setSosEscalations((sosRes.data as unknown) as SOSEscalation[]);
      if (pingRes.data) setGeodesicPings((pingRes.data as unknown) as GeodesicPing[]);
      if (excRes.data) setSecurityExceptions((excRes.data as unknown) as SecurityException[]);
      setStreamConnected(true);
      tickNow();
    }
    bootstrap();
  }, []);

  useEffect(() => {
    const sosChannel = supabase
      .channel('sos_escalations_monitor')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'sos_escalations' }, (payload) => {
        setSosEscalations((prev) => {
          const updated = payload.new as SOSEscalation;
          if (payload.eventType === 'DELETE') return prev.filter((e) => e.id !== (payload.old as SOSEscalation).id);
          const idx = prev.findIndex((e) => e.id === updated.id);
          if (idx !== -1) { const next = [...prev]; next[idx] = updated; return next; }
          return [updated, ...prev];
        });
        tickNow();
      })
      .subscribe();

    const pingChannel = supabase
      .channel('location_pings_monitor')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'location_pings' }, (payload) => {
        setGeodesicPings((prev) => [payload.new as GeodesicPing, ...prev].slice(0, MAX_PINGS));
        tickNow();
      })
      .subscribe();

    const excChannel = supabase
      .channel('security_exceptions_monitor')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'security_exceptions' }, (payload) => {
        setSecurityExceptions((prev) => {
          const updated = payload.new as SecurityException;
          if (payload.eventType === 'DELETE') return prev.filter((e) => e.id !== (payload.old as SecurityException).id);
          const idx = prev.findIndex((e) => e.id === updated.id);
          if (idx !== -1) { const next = [...prev]; next[idx] = updated; return next; }
          return [updated, ...prev].slice(0, MAX_EXCEPTIONS);
        });
        tickNow();
      })
      .subscribe();

    const healthCheck = setInterval(() => {
      setStreamConnected(
        [sosChannel.state, pingChannel.state, excChannel.state].every((s) => s === 'joined')
      );
    }, 5000);

    return () => {
      supabase.removeChannel(sosChannel);
      supabase.removeChannel(pingChannel);
      supabase.removeChannel(excChannel);
      clearInterval(healthCheck);
    };
  }, [tickNow]);

  return (
    <div className="h-screen bg-zinc-950 flex flex-col overflow-hidden">
      <header className="flex items-center justify-between px-6 py-3 border-b border-slate-900 bg-black shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
          <span className="text-slate-200 text-sm font-mono font-semibold tracking-widest uppercase">
            GLYDN · Security Telemetry Monitor
          </span>
        </div>
        <span className="text-slate-600 text-[10px] font-mono">ADMIN TERMINAL · RESTRICTED ACCESS</span>
      </header>

      <StatusBar
        connected={streamConnected}
        lastTick={lastTick}
        sosCount={sosEscalations.filter((e) => e.status === 'active').length}
        pingCount={geodesicPings.length}
        exceptionCount={securityExceptions.filter((e) => !e.resolved).length}
      />

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-px bg-slate-900 overflow-hidden min-h-0">
        <div className="bg-zinc-950 border border-slate-900 overflow-hidden flex flex-col">
          <SOSFeed escalations={sosEscalations} />
        </div>
        <div className="bg-zinc-950 border border-slate-900 overflow-hidden flex flex-col">
          <GeodesicGrid pings={geodesicPings} />
        </div>
        <div className="bg-zinc-950 border border-slate-900 overflow-hidden flex flex-col">
          <SecurityLedger exceptions={securityExceptions} />
        </div>
      </div>

      <footer className="px-4 py-1.5 border-t border-slate-900 bg-black flex items-center gap-2 text-[9px] font-mono text-slate-700 shrink-0">
        <span>GLYDN ECOSYSTEM</span>
        <span>·</span>
        <span>REALTIME SUPABASE SUBSCRIPTION MATRIX</span>
        <span className="ml-auto">TABLES: sos_escalations · location_pings · security_exceptions</span>
      </footer>
    </div>
  );
}
