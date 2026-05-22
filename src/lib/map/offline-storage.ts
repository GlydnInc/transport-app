import type {
  OfflineTileRegion,
  GlydnLocation,
  GeocodedPlace,
  OfflineStorageStats,
  AdminLocationRecord,
} from './types';

const DB_NAME = 'glydn_map_v1';
const DB_VERSION = 3;

const STORES = {
  TILES: 'tiles',
  REGIONS: 'tile_regions',
  GEOCODE: 'geocode_cache',
  LOCATION_HISTORY: 'location_history',
  PENDING_SYNC: 'pending_sync', 
} as const;

let _db: IDBDatabase | null = null;

export async function openMapDB(): Promise<IDBDatabase> {
  if (_db) return _db;

  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);

    req.onupgradeneeded = (e) => {
      const db = (e.target as IDBOpenDBRequest).result;

      if (!db.objectStoreNames.contains(STORES.TILES)) {
        db.createObjectStore(STORES.TILES, { keyPath: 'tile_key' });
      }
      if (!db.objectStoreNames.contains(STORES.REGIONS)) {
        db.createObjectStore(STORES.REGIONS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.GEOCODE)) {
        db.createObjectStore(STORES.GEOCODE, { keyPath: 'query_key' });
      }
      if (!db.objectStoreNames.contains(STORES.LOCATION_HISTORY)) {
        const os = db.createObjectStore(STORES.LOCATION_HISTORY, { keyPath: 'id', autoIncrement: true });
        os.createIndex('user_idx', 'user_id', { unique: false });
      }
      if (!db.objectStoreNames.contains(STORES.PENDING_SYNC)) {
        db.createObjectStore(STORES.PENDING_SYNC, { keyPath: 'id', autoIncrement: true });
      }
    };

    req.onsuccess = () => {
      _db = req.result;
      resolve(req.result);
    };
    req.onerror = () => reject(req.error);
  });
}

// Tile storage operational logic
export async function getTile(tileKey: string): Promise<ArrayBuffer | null> {
  const db = await openMapDB();
  return new Promise((resolve) => {
    const tx = db.transaction(STORES.TILES, 'readonly');
    const req = tx.objectStore(STORES.TILES).get(tileKey);
    req.onsuccess = () => resolve(req.result?.data ? req.result.data : null);
    req.onerror = () => resolve(null);
  });
}

export async function saveTile(tileKey: string, data: ArrayBuffer): Promise<void> {
  const db = await openMapDB();
  const tx = db.transaction(STORES.TILES, 'readwrite');
  tx.objectStore(STORES.TILES).put({ tile_key: tileKey, data, saved_at: Date.now() });
}

// Geocode matching caches
export async function getCachedGeocode(query: string): Promise<GeocodedPlace[] | null> {
  const db = await openMapDB();
  return new Promise((resolve) => {
    const tx = db.transaction(STORES.GEOCODE, 'readonly');
    const req = tx.objectStore(STORES.GEOCODE).get(query.toLowerCase().trim());
    req.onsuccess = () => resolve(req.result?.results ? req.result.results : null);
    req.onerror = () => resolve(null);
  });
}

export async function cacheGeocode(query: string, results: GeocodedPlace[]): Promise<void> {
  const db = await openMapDB();
  const tx = db.transaction(STORES.GEOCODE, 'readwrite');
  tx.objectStore(STORES.GEOCODE).put({ query_key: query.toLowerCase().trim(), results, cached_at: Date.now() });
}

// Queue records while offline
export async function appendLocationHistory(userId: string, tripId: string | null, loc: GlydnLocation, synced: boolean): Promise<void> {
  const db = await openMapDB();
  const timestamp = Date.now();

  if (!synced) {
    const txSync = db.transaction(STORES.PENDING_SYNC, 'readwrite');
    txSync.objectStore(STORES.PENDING_SYNC).add({ user_id: userId, trip_id: tripId, location: loc, timestamp });
  }

  const txHist = db.transaction(STORES.LOCATION_HISTORY, 'readwrite');
  txHist.objectStore(STORES.LOCATION_HISTORY).add({ user_id: userId, trip_id: tripId, location: loc, timestamp, synced });
}

export async function getPendingSyncRecords(): Promise<Array<{ id: number; user_id: string; trip_id: string | null; location: GlydnLocation; timestamp: number }>> {
  const db = await openMapDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORES.PENDING_SYNC, 'readonly');
    const req = tx.objectStore(STORES.PENDING_SYNC).getAll();
    req.onsuccess = () => resolve(req.result ?? []);
    req.onerror = () => reject(req.error);
  });
}

export async function clearPendingSyncRecords(ids: number[]): Promise<void> {
  const db = await openMapDB();
  const tx = db.transaction(STORES.PENDING_SYNC, 'readwrite');
  const store = tx.objectStore(STORES.PENDING_SYNC);
  ids.forEach((id) => store.delete(id));
}

export async function getLocalLocationHistory(): Promise<AdminLocationRecord[]> {
  const db = await openMapDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORES.LOCATION_HISTORY, 'readonly');
    const req = tx.objectStore(STORES.LOCATION_HISTORY).getAll();
    req.onsuccess = () => {
      const records = (req.result ?? []).map((r) => ({
        id: String(r.id),
        user_id: r.user_id,
        trip_id: r.trip_id,
        lat: r.location.lat,
        lng: r.location.lng,
        accuracy: r.location.accuracy,
        heading: r.location.heading,
        speed: r.location.speed,
        source: r.location.source,
        is_online: r.synced,
        created_at: new Date(r.timestamp).toISOString(),
      }));
      resolve(records);
    };
    req.onerror = () => reject(req.error);
  });
}

export async function getStorageStats(): Promise<OfflineStorageStats> {
  const db = await openMapDB();

  const [regions, geocodeCount, historyCount] = await Promise.all([
    new Promise<OfflineTileRegion[]>((res, rej) => {
      const tx = db.transaction(STORES.REGIONS, 'readonly');
      const req = tx.objectStore(STORES.REGIONS).getAll();
      req.onsuccess = () => res(req.result ?? []);
      req.onerror = () => rej(req.error);
    }),
    new Promise<number>((res, rej) => {
      const tx = db.transaction(STORES.GEOCODE, 'readonly');
      const req = tx.objectStore(STORES.GEOCODE).count();
      req.onsuccess = () => res(req.result);
      req.onerror = () => rej(req.error);
    }),
    new Promise<number>((res, rej) => {
      const tx = db.transaction(STORES.LOCATION_HISTORY, 'readonly');
      const req = tx.objectStore(STORES.LOCATION_HISTORY).count();
      req.onsuccess = () => res(req.result);
      req.onerror = () => rej(req.error);
    }),
  ]);

  return { regions, geocodeCacheCount: geocodeCount, locationHistoryCount: historyCount };
}