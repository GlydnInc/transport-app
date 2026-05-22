import { createClient, RealtimeChannel } from '@supabase/supabase-js';
import type { TrackedUser, GlydnLocation } from './types';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export class RealtimeTracker {
  private channel: RealtimeChannel | null = null;
  private lastKnown: TrackedUser | null = null;
  private staleTimer: ReturnType<typeof setInterval> | null = null;

  constructor(
    private readonly targetUserId: string,
    private readonly onUpdate: (user: TrackedUser) => void,
    private readonly onStale: (userId: string) => void 
  ) {}

  async subscribe(initialUserMeta: Pick<TrackedUser, 'display_name' | 'avatar_url' | 'role'>): Promise<void> {
    this.channel = supabase.channel(`tracking:${this.targetUserId}`, {
      config: { broadcast: { ack: true } },
    });

    this.channel
      .on('broadcast', { event: 'location_update' }, ({ payload }) => {
        const loc: GlydnLocation = {
          lat: payload.lat,
          lng: payload.lng,
          accuracy: payload.accuracy ?? 0,
          heading: payload.heading ?? null,
          speed: payload.speed ?? null,
          altitude: null,
          source: payload.source ?? 'network',
          timestamp: payload.timestamp ?? Date.now(),
        };

        const updated: TrackedUser = {
          user_id: this.targetUserId,
          role: initialUserMeta.role,
          display_name: initialUserMeta.display_name,
          avatar_url: initialUserMeta.avatar_url,
          location: loc,
          is_online: true,
          last_seen: loc.timestamp,
          trip_id: payload.trip_id ?? null,
          escort_active: !!payload.escort_active,
        };

        this.lastKnown = updated;
        this.resetStaleTimer();
        this.onUpdate(updated);
      })
      .subscribe();

    // Fallback: Read last known record from database directly on init step
    const { data, error } = await supabase
      .from('location_history')
      .select('lat, lng, accuracy, heading, speed, trip_id, created_at')
      .eq('user_id', this.targetUserId)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!error && data) {
      const loc: GlydnLocation = {
        lat: data.lat,
        lng: data.lng,
        accuracy: data.accuracy ?? 0,
        heading: data.heading,
        speed: data.speed,
        altitude: null,
        source: 'cached',
        timestamp: new Date(data.created_at).getTime(),
      };

      const user: TrackedUser = {
        user_id: this.targetUserId,
        role: initialUserMeta.role,
        display_name: initialUserMeta.display_name,
        avatar_url: initialUserMeta.avatar_url,
        location: loc,
        is_online: false, 
        last_seen: new Date(data.created_at).getTime(),
        trip_id: data.trip_id,
        escort_active: false,
      };

      this.lastKnown = user;
      this.onUpdate(user); 
    }
  }

  unsubscribe(): void {
    if (this.channel) {
      this.channel.unsubscribe();
      this.channel = null;
    }
    if (this.staleTimer) {
      clearInterval(this.staleTimer);
      this.staleTimer = null;
    }
  }

  private resetStaleTimer(): void {
    if (this.staleTimer) clearInterval(this.staleTimer);
    this.staleTimer = setInterval(() => {
      this.onStale(this.targetUserId);
    }, 30000); // 30 second threshold for staleness check
  }
}

export class AdminMultiTracker {
  private trackers = new Map<string, RealtimeTracker>();

  addUser(
    userId: string,
    meta: Pick<TrackedUser, 'display_name' | 'avatar_url' | 'role'>,
    onUpdate: (user: TrackedUser) => void,
    onStale: (userId: string) => void
  ): void {
    if (this.trackers.has(userId)) return;
    const t = new RealtimeTracker(userId, onUpdate, onStale);
    t.subscribe(meta);
    this.trackers.set(userId, t);
  }

  removeUser(userId: string): void {
    const t = this.trackers.get(userId);
    if (t) {
      t.unsubscribe();
      this.trackers.delete(userId);
    }
  }

  clearAll(): void {
    this.trackers.forEach((t) => t.unsubscribe());
    this.trackers.clear();
  }
}