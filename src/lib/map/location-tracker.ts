import { createClient } from '@supabase/supabase-js';
import type { GlydnLocation, LocationAccuracy } from './types';
import {
  appendLocationHistory,
  getPendingSyncRecords,
  clearPendingSyncRecords,
} from './offline-storage';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

class KalmanFilter {
  private Q = 3;  // Process deviation noise
  private R = 30; // Sensor hardware reading variance
  private P = 1;
  private K = 0;
  private x: number | null = null;

  filter(measurement: number): number {
    if (this.x === null) {
      this.x = measurement;
      return measurement;
    }
    this.P = this.P + this.Q;
    this.K = this.P / (this.P + this.R);
    this.x = this.x + this.K * (measurement - this.x);
    this.P = (1 - this.K) * this.P;
    return this.x;
  }
}

export class GlydnLocationTracker {
  private watchId: number | null = null;
  private kalmanLat = new KalmanFilter();
  private kalmanLng = new KalmanFilter();
  private lastLocation: GlydnLocation | null = null;
  private isOffline = false;

  constructor(
    private readonly userId: string,
    private readonly tripId: string | null,
    private readonly onLocationUpdate: (loc: GlydnLocation) => void
  ) {
    if (typeof window !== 'undefined') {
      this.isOffline = !navigator.onLine;
      window.addEventListener('online', this.handleOnlineState);
      window.addEventListener('offline', this.handleOfflineState);
    }
  }

  start(highAccuracy = true): void {
    if (this.watchId !== null || typeof navigator === 'undefined' || !('geolocation' in navigator)) return;

    this.watchId = navigator.geolocation.watchPosition(
      (pos) => this.processCoordinates(pos),
      (err) => console.error('[Tracker Error]', err),
      {
        enableHighAccuracy: highAccuracy,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  }

  stop(): void {
    if (this.watchId !== null && typeof navigator !== 'undefined') {
      navigator.geolocation.clearWatch(this.watchId);
      this.watchId = null;
    }
    if (typeof window !== 'undefined') {
      window.removeEventListener('online', this.handleOnlineState);
      window.removeEventListener('offline', this.handleOfflineState);
    }
  }

  private processCoordinates(pos: GeolocationPosition): void {
    const smoothedLat = this.kalmanLat.filter(pos.coords.latitude);
    const smoothedLng = this.kalmanLng.filter(pos.coords.longitude);

    const source: LocationAccuracy = this.isOffline
      ? 'offline-estimated'
      : pos.coords.accuracy < 15 ? 'gps' : 'network';

    const loc: GlydnLocation = {
      lat: smoothedLat,
      lng: smoothedLng,
      accuracy: pos.coords.accuracy,
      heading: pos.coords.heading ?? null,
      speed: pos.coords.speed ?? null,
      altitude: pos.coords.altitude,
      source,
      timestamp: pos.timestamp,
    };

    this.lastLocation = loc;
    this.onLocationUpdate(loc);

    // Save history locally and broadcast out
    appendLocationHistory(this.userId, this.tripId, loc, !this.isOffline);
    if (!this.isOffline) {
      this.broadcastToNetwork(loc);
    }
  }

  private handleOnlineState = () => {
    this.isOffline = false;
    this.flushPendingSync();
  };

  private handleOfflineState = () => {
    this.isOffline = true;
  };

  private async broadcastToNetwork(loc: GlydnLocation): Promise<void> {
    try {
      await supabase.channel(`tracking:${this.userId}`).send({
        type: 'broadcast',
        event: 'location_update',
        payload: {
          lat: loc.lat,
          lng: loc.lng,
          accuracy: loc.accuracy,
          heading: loc.heading,
          speed: loc.speed,
          source: loc.source,
          timestamp: loc.timestamp,
          trip_id: this.tripId,
        },
      });
    } catch {
      // Broadcast fail triggers silent failure since it's already secured in history tables
    }
  }

  private async flushPendingSync(): Promise<void> {
    const pending = await getPendingSyncRecords();
    if (!pending.length) return;

    const rows = pending.map((r) => ({
      user_id: r.user_id,
      trip_id: r.trip_id,
      lat: r.location.lat,
      lng: r.location.lng,
      accuracy: r.location.accuracy,
      heading: r.location.heading,
      speed: r.location.speed,
      source: r.location.source,
      is_online: false, 
      created_at: new Date(r.timestamp).toISOString(),
    }));

    const { error } = await supabase.from('location_history').insert(rows);
    if (!error) {
      await clearPendingSyncRecords(pending.map((r) => r.id));
    }
  }
}

let _tracker: GlydnLocationTracker | null = null;

export function getOrCreateTracker(userId: string, tripId: string | null, onLocation: (loc: GlydnLocation) => void): GlydnLocationTracker {
  if (_tracker) _tracker.stop();
  _tracker = new GlydnLocationTracker(userId, tripId, onLocation);
  _tracker.start(true);
  return _tracker;
}

export function stopTracker(): void {
  if (_tracker) {
    _tracker.stop();
    _tracker = null;
  }
}