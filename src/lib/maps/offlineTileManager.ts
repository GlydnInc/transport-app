const DB_NAME    = 'glydn_tiles'
const DB_VERSION = 1
const STORE      = 'tiles'
const TTL_MS     = 72 * 60 * 60 * 1000 // 72 hours

interface TileEntry {
  key:      string
  data:     ArrayBuffer
  expires:  number
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: 'key' })
      }
    }
    req.onsuccess = () => res(req.result)
    req.onerror   = () => rej(req.error)
  })
}

export async function getCachedTile(url: string): Promise<ArrayBuffer | null> {
  try {
    const db    = await openDB()
    const tx    = db.transaction(STORE, 'readonly')
    const store = tx.objectStore(STORE)
    const req   = store.get(url)
    return new Promise((res) => {
      req.onsuccess = () => {
        const entry = req.result as TileEntry | undefined
        if (!entry || Date.now() > entry.expires) { res(null); return }
        res(entry.data)
      }
      req.onerror = () => res(null)
    })
  } catch {
    return null
  }
}

export async function cacheTile(url: string, data: ArrayBuffer): Promise<void> {
  try {
    const db    = await openDB()
    const tx    = db.transaction(STORE, 'readwrite')
    const store = tx.objectStore(STORE)
    const entry: TileEntry = { key: url, data, expires: Date.now() + TTL_MS }
    store.put(entry)
  } catch {}
}

export async function purgeExpiredTiles(): Promise<void> {
  try {
    const db    = await openDB()
    const tx    = db.transaction(STORE, 'readwrite')
    const store = tx.objectStore(STORE)
    const req   = store.openCursor()
    req.onsuccess = () => {
      const cursor = req.result
      if (!cursor) return
      const entry = cursor.value as TileEntry
      if (Date.now() > entry.expires) cursor.delete()
      cursor.continue()
    }
  } catch {}
}

// Pre-cache tiles for a bounding box at zoom levels 8–14 (Nigeria-optimised)
export async function prefetchRegion(
  minLat: number, maxLat: number,
  minLng: number, maxLng: number,
  apiKey: string,
  onProgress?: (pct: number) => void
): Promise<void> {
  const urls: string[] = []
  for (let z = 8; z <= 14; z++) {
    const [xMin, xMax] = [lngToTile(minLng, z), lngToTile(maxLng, z)]
    const [yMin, yMax] = [latToTile(maxLat, z), latToTile(minLat, z)]
    for (let x = xMin; x <= xMax; x++) {
      for (let y = yMin; y <= yMax; y++) {
        urls.push(
          `https://api.maptiler.com/tiles/v3/${z}/${x}/${y}.pbf?key=${apiKey}`
        )
      }
    }
  }

  let done = 0
  const BATCH = 10
  for (let i = 0; i < urls.length; i += BATCH) {
    const batch = urls.slice(i, i + BATCH)
    await Promise.all(
      batch.map(async (url) => {
        const cached = await getCachedTile(url)
        if (cached) { done++; return }
        try {
          const res = await fetch(url)
          if (res.ok) await cacheTile(url, await res.arrayBuffer())
        } catch {}
        done++
      })
    )
    onProgress?.(Math.round((done / urls.length) * 100))
  }
}

function lngToTile(lng: number, z: number) {
  return Math.floor(((lng + 180) / 360) * Math.pow(2, z))
}
function latToTile(lat: number, z: number) {
  const r = (lat * Math.PI) / 180
  return Math.floor(((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * Math.pow(2, z))
}