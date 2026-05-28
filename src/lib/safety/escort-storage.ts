/**
 * src/lib/safety/escort-storage.ts
 * GLYDN MODULE 3 — Escort Clip Storage & Upload Manager
 */

import { createClient } from '@supabase/supabase-js';
import type { EscortClip, EscortSession } from './types';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

interface QueuedClip {
  clip:          EscortClip;
  encryptedData: ArrayBuffer;
  iv:            number[];   
}

interface UploadResult {
  clipId:     string;
  success:    boolean;
  error?:     string;
}

const IDB_CLIP_STORE = 'glydn:escort:queue';

export const escortStorage = {
  async encryptAndStore(
    session: EscortSession,
    clipIndex: number,
    mediaBlob: Blob,
    encryptionKey: CryptoKey,
    analysisFlags: string[]
  ): Promise<EscortClip> {
    const clipId = crypto.randomUUID();
    const iv = crypto.getRandomValues(new Uint8Array(12));
    
    const rawData = await mediaBlob.arrayBuffer();
    const encryptedData = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      encryptionKey,
      rawData
    );

    const extension = mediaBlob.type.includes('video') ? 'webm' : 'ogg';
    const storagePath = `escort/${session.userId}/${session.id}/${clipId}.${extension}.enc`;

    const clip: EscortClip = {
      id: clipId,
      escortSessionId: session.id,
      chunkSequence: clipIndex,
      storagePath,
      // == MODIFICATION: ENSURED BROWSERS-NATIVE TRANSFORMS TO REMOVE BUFFER CALLS ==
      ivHex: Array.from(iv).map(b => b.toString(16).padStart(2, '0')).join(''),
      mediaType: mediaBlob.type,
      durationSeconds: 120, 
      sizeBytes: encryptedData.byteLength,
      analysisFlags,
      uploadStatus: 'pending',
      uploadedAt: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await this.enqueueClip({ clip, encryptedData, iv: Array.from(iv) });
    this.flushSessionUploads().catch(() => {});

    return clip;
  },

  async enqueueClip(entry: QueuedClip): Promise<void> {
    if (typeof window === 'undefined') return;
    const { get, set } = await import('idb-keyval');
    const queue = (await get<QueuedClip[]>(IDB_CLIP_STORE)) || [];
    queue.push(entry);
    await set(IDB_CLIP_STORE, queue);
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
        .upload(clip.storagePath, fileBody, {
          cacheControl: '3600',
          upsert: true,
        });

      if (storageErr) throw storageErr;

      // == MODIFICATION: SECURELY REALIGNED CODES TO TARGET PRIMARY RELATIONAL COLUMN NAMES ==
      const { error: dbErr } = await supabase
        .from('escort_clips')
        .insert({
          id: clip.id,
          escort_session_id: clip.escortSessionId,
          chunk_sequence: clip.chunkSequence,
          storage_path: clip.storagePath,
          iv_hex: clip.ivHex,
          media_type: clip.mediaType,
          duration_seconds: clip.durationSeconds,
          size_bytes: clip.sizeBytes,
          analysis_flags: clip.analysisFlags,
          upload_status: 'uploaded',
          uploaded_at: new Date().toISOString(),
        });

      if (dbErr) throw dbErr;

      return { clipId: clip.id, success: true };
    } catch (err) {
      return { clipId: clip.id, success: false, error: String(err) };
    }
  },

  async flushAll(): Promise<UploadResult[]> {
    if (!navigator.onLine) return [];
    if (typeof window === 'undefined') return [];
    const { get, set } = await import('idb-keyval');
    const queue = (await get<QueuedClip[]>(IDB_CLIP_STORE)) || [];
    const results: UploadResult[] = [];
    const remaining: QueuedClip[] = [];

    for (const entry of queue) {
      const result = await this.uploadClip(entry);
      results.push(result);
      if (!result.success) {
        remaining.push(entry);
      }
    }
    await set(IDB_CLIP_STORE, remaining);
    return results;
  },

  async getSignedStreamUrl(storagePath: string, expiresInSeconds = 3600): Promise<string | null> {
    const { data, error } = await supabase.storage
      .from('escort-clips')
      .createSignedUrl(storagePath, expiresInSeconds, {
        download: false, 
      });
    if (error || !data) return null;
    return data.signedUrl;
  },

  async pendingCount(): Promise<number> {
    if (typeof window === 'undefined') return 0;
    const { get } = await import('idb-keyval');
    const queue = await get<QueuedClip[]>(IDB_CLIP_STORE);
    return queue ? queue.length : 0;
  },
};