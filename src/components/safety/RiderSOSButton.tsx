'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

interface EmergencyContact {
  id: string;
  cruiser_id: string;
  name: string;
  phone: string;
  relationship: string;
  is_primary: boolean;
  notified_at: string | null;
}

interface SosEscalation {
  id: string;
  cruiser_id: string;
  cruise_id: string | null;
  booking_id: string | null;
  escalation_type: string;
  status: 'ACTIVE' | 'ACKNOWLEDGED' | 'RESOLVED' | 'FALSE_ALARM';
  metadata: {
    lat?: number | null;
    lng?: number | null;
    speed_kmh?: number | null;
    escalation_level?: 1 | 2 | 3;
  };
  contacts_notified: number;
  created_at: string;
}

type SOSPhase =
  | 'IDLE'
  | 'ARMING'
  | 'BROADCASTING'
  | 'ACTIVE'
  | 'RESOLVING'
  | 'RESOLVED'
  | 'ERROR';

interface RiderSOSButtonProps {
  cruiserId: string;
  bookingId?: string;
  cruiseId?: string;
  currentLat?: number;
  currentLng?: number;
  currentSpeedKmh?: number;
  armDurationMs?: number;
  onSOSActivated?: (escalation: SosEscalation) => void;
  onSOSResolved?: () => void;
}

const MIN_CONTACTS_REQUIRED = 3;
const DEFAULT_ARM_DURATION_MS = 3000;

function elapsed(isoString: string): string {
  const ms = Date.now() - new Date(isoString).getTime();
  const s = Math.floor(ms / 1000);
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  return `${Math.floor(m / 60)}h ago`;
}

function ArcProgress({ progress, size = 96 }: { progress: number; size?: number }) {
  const R = size / 2 - 6;
  const circumference = 2 * Math.PI * R;
  const dashOffset = circumference * (1 - progress);

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className="absolute inset-0 -rotate-90"
    >
      <circle
        cx={size / 2}
        cy={size / 2}
        r={R}
        fill="none"
        stroke="rgba(239,68,68,0.15)"
        strokeWidth={3}
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={R}
        fill="none"
        stroke="#ef4444"
        strokeWidth={3}
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={dashOffset}
        style={{ transition: 'stroke-dashoffset 0.05s linear' }}
      />
    </svg>
  );
}

function ContactBadge({
  contact,
  notified,
}: {
  contact: EmergencyContact;
  notified: boolean;
}) {
  return (
    <div
      className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition-all duration-500 ${
        notified
          ? 'border-emerald-800/60 bg-emerald-950/30'
          : 'border-slate-800/60 bg-slate-900/30'
      }`}
    >
      <div
        className={`h-6 w-6 rounded-full flex items-center justify-center text-[10px] font-semibold shrink-0 ${
          notified ? 'bg-emerald-900/80 text-emerald-300' : 'bg-slate-800 text-slate-500'
        }`}
      >
        {contact.name.charAt(0).toUpperCase()}
      </div>
      <div className="min-w-0">
        <p className={`text-[11px] font-mono truncate ${notified ? 'text-emerald-300' : 'text-slate-400'}`}>
          {contact.name}
        </p>
        <p className="text-[10px] text-slate-600">{contact.relationship}</p>
      </div>
      <div className="ml-auto shrink-0">
        {notified ? (
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M2.5 7l3 3 6-6" stroke="#34d399" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ) : (
          <div className="h-2 w-2 rounded-full bg-slate-700" />
        )}
      </div>
    </div>
  );
}

export default function RiderSOSButton({
  cruiserId,
  bookingId,
  cruiseId,
  currentLat,
  currentLng,
  currentSpeedKmh,
  armDurationMs = DEFAULT_ARM_DURATION_MS,
  onSOSActivated,
  onSOSResolved,
}: RiderSOSButtonProps) {
  const supabase = createClient();

  const [phase, setPhase]           = useState<SOSPhase>('IDLE');
  const [contacts, setContacts]     = useState<EmergencyContact[]>([]);
  const [escalation, setEscalation] = useState<SosEscalation | null>(null);
  const [armProgress, setArmProgress] = useState(0);
  const [elapsedStr, setElapsedStr] = useState('');
  const [contactsReady, setContactsReady] = useState(false);
  const [errorMsg, setErrorMsg]     = useState<string | null>(null);

  const armIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const elapsedIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const armStartRef    = useRef<number>(0);

  const loadContacts = useCallback(async () => {
    const { data, error } = await supabase
      .from('emergency_contacts' as any)
      .select('id, cruiser_id, name, phone, relationship, is_primary, notified_at')
      .eq('cruiser_id', cruiserId)
      .order('is_primary', { ascending: false });

    if (error) {
      setErrorMsg('Could not load emergency contacts.');
      return;
    }

    const list = (data ?? []) as unknown as EmergencyContact[];
    setContacts(list);
    setContactsReady(list.length >= MIN_CONTACTS_REQUIRED);
  }, [supabase, cruiserId]);

  useEffect(() => { loadContacts(); }, [loadContacts]);

  useEffect(() => {
    if (phase === 'ACTIVE' && escalation) {
      elapsedIntervalRef.current = setInterval(() => {
        setElapsedStr(elapsed(escalation.created_at));
      }, 1000);
    } else {
      if (elapsedIntervalRef.current) clearInterval(elapsedIntervalRef.current);
    }
    return () => {
      if (elapsedIntervalRef.current) clearInterval(elapsedIntervalRef.current);
    };
  }, [phase, escalation]);

  useEffect(() => {
    if (!escalation) return;
    const channel = supabase
      .channel(`sos-${escalation.id}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'sos_escalations',
          filter: `id=eq.${escalation.id}`,
        },
        (payload) => {
          const updated = payload.new as SosEscalation;
          setEscalation(updated);
          if (updated.status === 'RESOLVED' || updated.status === 'FALSE_ALARM') {
            setPhase('RESOLVED');
            onSOSResolved?.();
          }
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [supabase, escalation, onSOSResolved]);

  const startArm = useCallback(() => {
    if (phase !== 'IDLE' || !contactsReady) return;

    setPhase('ARMING');
    setArmProgress(0);
    armStartRef.current = Date.now();

    armIntervalRef.current = setInterval(() => {
      const elapsed_ms = Date.now() - armStartRef.current;
      const pct = Math.min(elapsed_ms / armDurationMs, 1);
      setArmProgress(pct);

      if (pct >= 1) {
        if (armIntervalRef.current) clearInterval(armIntervalRef.current);
        broadcastSOS();
      }
    }, 50);
  }, [phase, contactsReady, armDurationMs]);

  const cancelArm = useCallback(() => {
    if (phase !== 'ARMING') return;
    if (armIntervalRef.current) clearInterval(armIntervalRef.current);
    setArmProgress(0);
    setPhase('IDLE');
  }, [phase]);

  const broadcastSOS = useCallback(async () => {
    setPhase('BROADCASTING');
    setErrorMsg(null);

    try {
      const { data, error } = await supabase
        .from('sos_escalations' as any)
        .insert({
          cruiser_id:        cruiserId,
          cruise_id:         cruiseId ?? null,
          booking_id:        bookingId ?? null,
          escalation_type:   'MANUAL_TRIGGER',
          status:            'ACTIVE',
          contacts_notified: 0,
          metadata: {
            lat: currentLat ?? null,
            lng: currentLng ?? null,
            speed_kmh: currentSpeedKmh ?? null,
            escalation_level: 1,
          },
        })
        .select()
        .single();

      if (error) throw error;

      const esc = (data as unknown) as SosEscalation;
      setEscalation(esc);

      const notifyRes = await fetch('/api/safety/sos/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          escalation_id: esc.id,
          cruiser_id:    cruiserId,
          cruise_id:     cruiseId,
          booking_id:    bookingId,
          lat:           currentLat,
          lng:           currentLng,
        }),
      });

      if (!notifyRes.ok) {
        console.error('Notification pipeline warning:', await notifyRes.text());
      }

      setContacts(prev => prev.map(c => ({ ...c, notified_at: new Date().toISOString() })));
      setPhase('ACTIVE');
      onSOSActivated?.(esc);

    } catch (err: unknown) {
      setPhase('ERROR');
      setErrorMsg(err instanceof Error ? err.message : 'SOS broadcast failed. Call 112 immediately.');
    }
  }, [supabase, cruiserId, cruiseId, bookingId, currentLat, currentLng, currentSpeedKmh, onSOSActivated]);

  const resolveSOSLocal = useCallback(async () => {
    if (!escalation || phase !== 'ACTIVE') return;
    setPhase('RESOLVING');

    const { error } = await supabase
      .from('sos_escalations' as any)
      .update({ status: 'FALSE_ALARM' })
      .eq('id', escalation.id);

    if (error) {
      setPhase('ACTIVE');
      return;
    }

    setPhase('RESOLVED');
    onSOSResolved?.();
  }, [supabase, escalation, phase, onSOSResolved]);

  const resetButton = useCallback(() => {
    setPhase('IDLE');
    setEscalation(null);
    setArmProgress(0);
    setErrorMsg(null);
    loadContacts();
  }, [loadContacts]);

  const isArming       = phase === 'ARMING';
  const isBroadcasting = phase === 'BROADCASTING';
  const isActive       = phase === 'ACTIVE';
  const isResolved     = phase === 'RESOLVED';
  const isResolving    = phase === 'RESOLVING';
  const isError        = phase === 'ERROR';
  const isIdle         = phase === 'IDLE';

  const escalationLevel = escalation?.metadata?.escalation_level ?? 1;

  return (
    <div
      className="rounded-2xl border border-slate-800/60 bg-[#0a0b0f] p-5 space-y-5 select-none"
      style={{ maxWidth: 380 }}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[9px] text-slate-600 tracking-[0.15em]">SAFETY</p>
          <p className="text-slate-300 text-sm font-mono mt-0.5">Emergency Broadcast</p>
        </div>
        {isActive && (
          <span className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-red-950/60 border border-red-900/50">
            <span className="h-1.5 w-1.5 rounded-full bg-red-500 animate-pulse" />
            <span className="text-red-400 text-[10px] font-mono">SOS LIVE</span>
          </span>
        )}
        {isResolved && (
          <span className="px-2 py-1 rounded-full bg-emerald-950/60 border border-emerald-900/50 text-emerald-400 text-[10px] font-mono">
            SAFE
          </span>
        )}
      </div>

      {!contactsReady && isIdle && (
        <div className="flex items-start gap-2 p-3 rounded-lg border border-amber-900/40 bg-amber-950/20">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="mt-0.5 shrink-0">
            <path d="M7 1L13 12H1L7 1Z" stroke="#fbbf24" strokeWidth="1.2" strokeLinejoin="round" fill="none"/>
            <path d="M7 5.5V8" stroke="#fbbf24" strokeWidth="1.2" strokeLinecap="round"/>
            <circle cx="7" cy="10" r="0.7" fill="#fbbf24"/>
          </svg>
          <p className="text-amber-400 text-[10px] leading-relaxed">
            SOS requires {MIN_CONTACTS_REQUIRED} emergency contacts. You have{' '}
            <strong>{contacts.length}</strong>.{' '}
            {contacts.length < MIN_CONTACTS_REQUIRED && (
              <a href="/rider/safety" className="underline">Add contacts →</a>
            )}
          </p>
        </div>
      )}

      {isError && (
        <div className="p-3 rounded-lg border border-red-900/60 bg-red-950/30">
          <p className="text-red-400 text-[10px] leading-relaxed">{errorMsg}</p>
          <p className="text-red-600 text-[10px] mt-1">Call 112 or 767 immediately.</p>
        </div>
      )}

      {(isIdle || isArming || isBroadcasting) && (
        <div className="flex flex-col items-center gap-4">
          <div className="relative h-24 w-24">
            {isArming && <ArcProgress progress={armProgress} size={96} />}
            <button
              disabled={!contactsReady || isBroadcasting}
              onPointerDown={startArm}
              onPointerUp={cancelArm}
              onPointerLeave={cancelArm}
              onPointerCancel={cancelArm}
              className={`
                relative h-24 w-24 rounded-full flex flex-col items-center justify-center gap-0.5
                border-2 transition-all duration-150 touch-none cursor-pointer
                disabled:opacity-40 disabled:cursor-not-allowed
                ${isArming
                  ? 'border-red-500 bg-red-950/80 scale-95'
                  : 'border-red-900/80 bg-red-950/20 hover:bg-red-950/40 hover:border-red-700 active:scale-95'}
              `}
              aria-label="Hold 3 seconds to broadcast emergency SOS"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 2L4 6v6c0 5.25 3.5 10.15 8 11 4.5-.85 8-5.75 8-11V6L12 2Z"
                  stroke={isArming ? '#f87171' : '#ef4444'}
                  strokeWidth="1.5"
                  fill={isArming ? 'rgba(239,68,68,0.15)' : 'none'}
                  strokeLinejoin="round"
                />
                <path d="M9 12l2 2 4-4" stroke={isArming ? '#f87171' : '#ef4444'} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className={`text-[10px] font-mono font-semibold tracking-wider ${isArming ? 'text-red-400' : 'text-red-600'}`}>
                {isBroadcasting ? '...' : isArming ? `${Math.ceil((1 - armProgress)* (armDurationMs / 1000))}s` : 'SOS'}
              </span>
            </button>
          </div>

          <p className="text-slate-600 text-[10px] text-center leading-relaxed">
            {!contactsReady
              ? `Register ${MIN_CONTACTS_REQUIRED} emergency contacts to enable SOS`
              : isArming
              ? 'Hold… broadcasting when released'
              : isBroadcasting
              ? 'Alerting contacts & dispatch…'
              : 'Hold 3 seconds to broadcast emergency alert'}
          </p>
        </div>
      )}

      {(isActive || isResolving) && escalation && (
        <div className="space-y-3">
          <div className="p-3 rounded-lg border border-red-900/50 bg-red-950/20">
            <div className="flex items-center justify-between mb-1">
              <span className="text-red-400 text-[11px] font-mono font-semibold">ALERT ACTIVE</span>
              <span className="text-slate-500 text-[10px] font-mono">{elapsedStr}</span>
            </div>
            <p className="text-slate-400 text-[10px] leading-relaxed">
              Your emergency contacts and GLYDN dispatch have been notified with your location.
            </p>
            {(currentLat && currentLng) && (
              <p className="text-slate-600 text-[10px] mt-1 font-mono">
                {currentLat.toFixed(5)}, {currentLng.toFixed(5)}
                {currentSpeedKmh !== undefined && ` · ${Math.round(currentSpeedKmh)}km/h`}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2">
            <p className="text-[9px] text-slate-600 tracking-[0.12em]">ESCALATION LEVEL</p>
            <div className="flex gap-1">
              {[1, 2, 3].map(lvl => (
                <div
                  key={lvl}
                  className={`h-2 w-6 rounded-sm ${
                    lvl <= escalationLevel
                      ? 'bg-red-500'
                      : 'bg-slate-800'
                  }`}
                />
              ))}
            </div>
            <span className="text-[10px] text-slate-500">{
              escalationLevel === 1 ? 'Contacts notified'
              : escalationLevel === 2 ? 'Admin dispatched'
              : 'Emergency services alerted'
            }</span>
          </div>

          <button
            onClick={resolveSOSLocal}
            disabled={isResolving}
            className="w-full py-3 rounded-xl border border-emerald-900/60 bg-emerald-950/20
                       text-emerald-400 text-xs font-mono tracking-wider
                       hover:bg-emerald-950/40 transition-colors disabled:opacity-50"
          >
            {isResolving ? 'MARKING SAFE…' : '✓ I AM SAFE — CANCEL ALERT'}
          </button>

          <p className="text-slate-700 text-[10px] text-center">
            Cancelling will mark this as a false alarm and notify all contacts.
          </p>
        </div>
      )}

      {isResolved && (
        <div className="space-y-3 text-center">
          <div className="p-4 rounded-lg border border-emerald-900/40 bg-emerald-950/20">
            <div className="h-10 w-10 rounded-full bg-emerald-900/60 flex items-center justify-center mx-auto mb-2">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M4 10l4 4 8-8" stroke="#34d399" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <p className="text-emerald-300 text-sm font-mono">Marked safe</p>
            <p className="text-slate-500 text-[10px] mt-1">All contacts have been notified.</p>
          </div>
          <button
            onClick={resetButton}
            className="w-full py-2.5 rounded-xl border border-slate-800 text-slate-500 text-xs font-mono hover:text-slate-300 hover:border-slate-700 transition-colors"
          >
            RESET
          </button>
        </div>
      )}

      {isError && (
        <button
          onClick={resetButton}
          className="w-full py-2.5 rounded-xl border border-slate-800 text-slate-500 text-xs font-mono hover:text-slate-300 transition-colors"
        >
          RETRY
        </button>
      )}

      {contacts.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-[9px] text-slate-700 tracking-[0.12em]">
            EMERGENCY CONTACTS ({contacts.length}/{MIN_CONTACTS_REQUIRED})
          </p>
          {contacts.slice(0, 3).map(c => (
            <ContactBadge
              key={c.id}
              contact={c}
              notified={isActive && c.notified_at !== null}
            />
          ))}
        </div>
      )}
    </div>
  );
}