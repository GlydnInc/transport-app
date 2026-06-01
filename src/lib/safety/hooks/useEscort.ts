/**
 * src/lib/safety/hooks/useEscort.ts
 * GLYDN MODULE 3 — Escort Feature React Hook
 */

'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { escortEngine, type EscortEngineState }     from '../escort-engine';
import { escortStorage }                            from '../escort-storage';
import type { EscortPreferences, EscortSession }    from '../types';

export interface UseEscortReturn {
  state:          EscortEngineState;
  prefs:          EscortPreferences | null;
  prefsLoading:   boolean;
  arm:            () => Promise<void>;
  start:          (tripId?: string | null) => Promise<EscortSession | null>;
  stop:           () => Promise<EscortSession | null>;
  savePrefs:      (p: Partial<EscortPreferences>) => Promise<void>;
  pendingUploads: number;
}

export function useEscort(userId: string): UseEscortReturn {
  const [state, setState]             = useState<EscortEngineState>(escortEngine.getState());
  const [prefs, setPrefs]             = useState<EscortPreferences | null>(null);
  const [prefsLoading, setPrefsLoading] = useState(true);
  const [pendingUploads, setPending]  = useState(0);
  const unsubRef                      = useRef<(() => void) | null>(null);

  useEffect(() => {
    unsubRef.current = escortEngine.subscribe((nextState) => setState(nextState));

    const refreshPending = async () => {
      const count = await escortStorage.pendingCount();
      setPending(count);
    };

    refreshPending();
    const interval = setInterval(refreshPending, 5000);

    return () => {
      if (unsubRef.current) unsubRef.current();
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    async function loadPrefs() {
      try {
        const res = await fetch('/api/safety/escort/preferences');
        if (res.ok) {
          const json = await res.json();
          setPrefs(json.prefs);
        }
      } catch { /* fail-silent boundary */ }
      finally { setPrefsLoading(false); }
    }
    if (userId) loadPrefs();
  }, [userId]);

  const arm = useCallback(async () => {
    if (!prefs) return;
    await escortEngine.arm(prefs, userId);
  }, [prefs, userId]);

  const start = useCallback(async (tripId: string | null = null) => {
    if (!prefs) return null;
    const sessionId = crypto.randomUUID();

    await fetch('/api/safety/escort/session', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      // preferred_mode snake_case per EscortPreferences (FIX 1)
      body:    JSON.stringify({ tripId, mode: prefs.preferred_mode }),
    });

    return escortEngine.startSession(userId, tripId, sessionId);
  }, [prefs, userId]);

  const stop = useCallback(async () => {
    const session = await escortEngine.stopSession();
    if (session) {
      await fetch('/api/safety/escort/session', {
        method:  'PATCH',
        headers: { 'Content-Type': 'application/json' },
        // ended_at snake_case per EscortSession (FIX 1) — was session.endedAt (error)
        body:    JSON.stringify({ sessionId: session.id, status: 'synced', endedAt: session.ended_at }),
      });
    }
    return session;
  }, []);

  const savePrefs = useCallback(async (update: Partial<EscortPreferences>) => {
    const res  = await fetch('/api/safety/escort/preferences', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(update),
    });
    const json = await res.json();
    if (res.ok) setPrefs(json.prefs);
  }, []);

  return { state, prefs, prefsLoading, arm, start, stop, savePrefs, pendingUploads };
}