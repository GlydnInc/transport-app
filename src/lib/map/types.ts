export type LatLng = { lat: number; lng: number };

export type LocationAccuracy = 'gps' | 'network' | 'cached' | 'offline-estimated';

export interface GlydnLocation {
  lat: number;
  lng: number;
  accuracy: number; // in meters
  heading: number | null; // degrees 0-360
  speed: number | null; // meters per second
  altitude: number | null;
  source: LocationAccuracy;
  timestamp: number; // Unix epoch millisecond timestamp
}

export interface TrackedUser {
  user_id: string;
  role: 'driver' | 'rider' | 'admin';
  display_name: string;
  avatar_url: string | null;
  location: GlydnLocation;
  is_online: boolean;
  last_seen: number;
  trip_id: string | null;
  escort_active: boolean;
}

export interface GeocodedPlace {
  display_name: string;
  lat: number;
  lng: number;
  confidence: number; // Score from 0 to 1
  source: 'nominatim' | 'local-cache' | 'coordinate-parse' | 'postcode';
  postcode: string | null;
  city: string | null;
  country: string | null;
  raw: Record<string, unknown>;
}

export interface OfflineTileRegion {
  id: string;
  name: string;
  bounds: { north: number; south: number; east: number; west: number };
  min_zoom: number;
  max_zoom: number;
  tile_count: number;
  size_bytes: number;
  downloaded_at: number;
  complete: boolean;
}

export interface TrackingSession {
  session_id: string;
  trip_id: string | null;
  user_id: string;
  partner_user_id: string | null;
  escort_active: boolean;
  started_at: number;
  last_location: GlydnLocation | null;
}

export interface AdminLocationRecord {
  id: string;
  user_id: string;
  trip_id: string | null;
  lat: number;
  lng: number;
  accuracy: number;
  heading: number | null;
  speed: number | null;
  source: LocationAccuracy;
  is_online: boolean;
  created_at: string; // ISO string format
}

export type MapMode = 'rider' | 'driver' | 'admin' | 'escort';

export interface GlydnMapProps {
  mode: MapMode;
  userId: string;
  tripId?: string;
  partnerUserId?: string;
  escortActive?: boolean;
  onLocationUpdate?: (loc: GlydnLocation) => void;
  className?: string;
}

export interface OfflineStorageStats {
  regions: OfflineTileRegion[];
  geocodeCacheCount: number;
  locationHistoryCount: number;
}