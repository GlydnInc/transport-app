/**
 * src/lib/safety/escort-storage.ts
 * GLYDN MODULE 3 — Escort Clip Storage & Upload Manager
 */

import { createClient }                   from '@supabase/supabase-js';
import type { EscortClip, EscortSession } from './types';

// Module-scoped client — safe for client-side only file
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
);

// iv stored separately in upload payload — not on EscortClip interface
interface QueuedClip {
  clip:          EscortClip;
  encryptedData: ArrayBuffer;
  iv:            number[];
}

interface UploadResult {
  clipId:  string;
  success: boolean;
  error?:  string;
}

const IDB_DB_NAME    = 'glydn-escort';
const IDB_STORE_NAME = 'clip-queue';
const IDB_KEY        = 'queue';
const IDB_VERSION    = 1;

// ─── NATIVE INDEXEDDB HELPERS ─────────────────────────────────────────────────
// Replaces idb-keyval (not installed). Scoped to this module only.

function openEscortDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(IDB_DB_NAME, IDB_VERSION);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(IDB_STORE_NAME)) {
        req.result.createObjectStore(IDB_STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror   = () => reject(req.error);
  });
}

async function idbGet<T>(key: string): Promise<T | undefined> {
  const db = await openEscortDb();
  return new Promise((resolve, reject) => {
    const tx  = db.transaction(IDB_STORE_NAME, 'readonly');
    const req = tx.objectStore(IDB_STORE_NAME).get(key);
    req.onsuccess = () => resolve(req.result as T | undefined);
    req.onerror   = () => reject(req.error);
  });
}

async function idbSet<T>(key: string, value: T): Promise<void> {
  const db = await openEscortDb();
  return new Promise((resolve, reject) => {
    const tx  = db.transaction(IDB_STORE_NAME, 'readwrite');
    const req = tx.objectStore(IDB_STORE_NAME).put(value, key);
    req.onsuccess = () => resolve();
    req.onerror   = () => reject(req.error);
  });
}

// ─── ESCORT STORAGE ───────────────────────────────────────────────────────────

export const escortStorage = {

  async encryptAndStore(
    session:       EscortSession,
    clipIndex:     number,
    mediaBlob:     Blob,
    encryptionKey: CryptoKey,
    analysisFlags: string[],
  ): Promise<EscortClip> {
    const clipId    = crypto.randomUUID();
    const iv        = crypto.getRandomValues(new Uint8Array(12));
    const rawData   = await mediaBlob.arrayBuffer();
    const encryptedData = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      encryptionKey,
      rawData,
    );

    const extension   = mediaBlob.type.includes('video') ? 'webm' : 'ogg';
    const storagePath = `escort/${session.user_id}/${session.id}/${clipId}.${clipIndex}.${extension}.enc`;

    const clip: EscortClip = {
      id:               clipId,
      session_id:       session.id,
      user_id:          session.user_id,
      media_type:       mediaBlob.type.includes('video') ? 'video' : 'audio',
      duration_seconds: 120,
      size_bytes:       encryptedData.byteLength,
      storage_path:     storagePath,
      upload_status:    'pending',
      analysis_flags:   analysisFlags.length > 0 ? analysisFlags : null,
      uploaded_at:      null,
      created_at:       new Date().toISOString(),
    };

    await this.enqueueClip({ clip, encryptedData, iv: Array.from(iv) });
    this.flushSessionUploads().catch(() => {});

    return clip;
  },

  async enqueueClip(entry: QueuedClip): Promise<void> {
    if (typeof window === 'undefined') return;
    const queue = (await idbGet<QueuedClip[]>(IDB_KEY)) ?? [];
    queue.push(entry);
    await idbSet(IDB_KEY, queue);
  },

  async flushSessionUploads(): Promise<UploadResult[]> {
    if (typeof window === 'undefined' || !navigator.onLine) return [];
    return this.flushAll();
  },

  async uploadClip(entry: QueuedClip): Promise<UploadResult> {
    const { clip, encryptedData } = entry;
    try {
      const fileBody = new Blob([encryptedData], { type: 'application/octet-stream' });

      const { error: storageErr } = await supabase.storage
        .from('escort-clips')
        .upload(clip.storage_path, fileBody, { cacheControl: '3600', upsert: true });

      if (storageErr) throw storageErr;

      const { error: dbErr } = await supabase
        .from('escort_clips')
        .insert({
          id:               clip.id,
          session_id:       clip.session_id,
          user_id:          clip.user_id,
          storage_path:     clip.storage_path,
          media_type:       clip.media_type,
          duration_seconds: clip.duration_seconds,
          size_bytes:       clip.size_bytes,
          analysis_flags:   clip.analysis_flags,
          upload_status:    'uploaded',
          uploaded_at:      new Date().toISOString(),
        });

      if (dbErr) throw dbErr;

      return { clipId: clip.id, success: true };
    } catch (err) {
      return { clipId: clip.id, success: false, error: String(err) };
    }
  },

  async flushAll(): Promise<UploadResult[]> {
    if (!navigator.onLine || typeof window === 'undefined') return [];
    const queue     = (await idbGet<QueuedClip[]>(IDB_KEY)) ?? [];
    const results:   UploadResult[] = [];
    const remaining: QueuedClip[]   = [];

    for (const entry of queue) {
      const result = await this.uploadClip(entry);
      results.push(result);
      if (!result.success) remaining.push(entry);
    }
    await idbSet(IDB_KEY, remaining);
    return results;
  },

  async getSignedStreamUrl(
    storagePath:      string,
    expiresInSeconds: number = 3600,
  ): Promise<string | null> {
    const { data, error } = await supabase.storage
      .from('escort-clips')
      .createSignedUrl(storagePath, expiresInSeconds, { download: false });
    if (error || !data) return null;
    return data.signedUrl;
  },

  async pendingCount(): Promise<number> {
    if (typeof window === 'undefined') return 0;
    const queue = await idbGet<QueuedClip[]>(IDB_KEY);
    return queue?.length ?? 0;
  },
};