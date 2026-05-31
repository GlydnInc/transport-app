/**
 * src/lib/safety/panic-engine.ts
 * GLYDN MODULE 4 — Core Emergency Orchestration Coordination Engine
 */

import { createClient } from '@supabase/supabase-js';

export class PanicEngine {
  private supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  private mockStatus: 'inactive' | 'countdown' | 'active' | 'resolved' = 'inactive';

  constructor() {}

  public getStatus(): 'inactive' | 'countdown' | 'active' | 'resolved' {
    return this.mockStatus;
  }

  public triggerPanicCountdown(): void {
    this.mockStatus = 'countdown';
  }

  public cancelPanicCountdown(): void {
    this.mockStatus = 'inactive';
  }

  public async triggerPanicEvent(userId: string, context: { reason: string }): Promise<string | null> {
    // Optimized data ingestion payload tracking format avoiding excess pipeline transfer buffers
    const { data, error } = await this.supabase
      .from('panic_sessions')
      .insert({
        user_id: userId,
        status: 'active',
        started_at: new Date().toISOString()
      })
      .select('id')
      .single();

    if (error) {
      this.cacheOfflineFallback('session_creation', { userId, context });
      return null;
    }

    this.mockStatus = 'active';
    return data.id;
  }

  public async resolvePanicEvent(sessionId: string): Promise<boolean> {
    const { error } = await this.supabase.rpc('resolve_panic_session', {
      target_session_id: sessionId
    });

    if (error) {
      this.cacheOfflineFallback('resolution', { sessionId });
      return false;
    }

    this.mockStatus = 'resolved';
    return true;
  }

  public async broadcastToEmergencyContacts(
    panicId: string, 
    contacts: Array<{ name: string; phone: string; email: string; token: string }>
  ): Promise<void> {
    for (const contact of contacts) {
      // Trigger messaging payloads concurrently using localized context parsing
      
      // == HIGHLIGHTED UPDATE: Offline Queue Interception Handling ==
      fetch('/api/notify/sms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${contact.token}` },
        body: JSON.stringify({ to: contact.phone, message: `GLYDN Alert! Active tracking request link: https://glydn.com/track/${panicId}`, panicId })
      }).catch(() => {
        // Intercept network failure vectors and route payloads directly into IndexedDB sync queues
        this.cacheOfflineFallback('notification_delivery', { channel: 'sms', recipient: contact.phone, panicId });
      });

      fetch('/api/notify/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${contact.token}` },
        body: JSON.stringify({ to: contact.email, name: contact.name, trackingUrl: `https://glydn.com/track/${panicId}`, panicId })
      }).catch(() => {
        // == HIGHLIGHTED UPDATE: Offline Queue Interception for Email ==
        this.cacheOfflineFallback('notification_delivery', { channel: 'email', recipient: contact.email, panicId });
      });
    }
  }

  private cacheOfflineFallback(type: string, payload: object): void {
    if (typeof window !== 'undefined' && 'indexedDB' in window) {
      // System logic pipes requests securely down into the local cache buffer (glydn:offline-notification_log)
      const openRequest = indexedDB.open('glydn:offline-notification_log', 1);
      openRequest.onsuccess = () => {
        const db = openRequest.result;
        try {
          const tx = db.transaction('outbound_queue', 'readwrite');
          tx.objectStore('outbound_queue').add({ type, payload, timestamp: Date.now() });
        } catch { /* Fail silently to prevent interface locks */ }
      };
    }
  }
}

// Global engine container instance ensuring unified tracking states across components
let globalPanicEngineInstance: PanicEngine | null = null;

export function getPanicEngine(): PanicEngine {
  if (!globalPanicEngineInstance) {
    globalPanicEngineInstance = new PanicEngine();
  }
  return globalPanicEngineInstance;
}