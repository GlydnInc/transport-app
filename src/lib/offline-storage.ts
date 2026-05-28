import type { SmoothedTelemetry } from "./kalman-gps";

const DB_NAME = "glydn_offline";
const DB_VERSION = 1;
const STORE = "telemetry_queue";

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: "timestamp" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function enqueueOfflineTelemetry(point: SmoothedTelemetry): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).put(point);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function drainOfflineQueue(): Promise<SmoothedTelemetry[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    const store = tx.objectStore(STORE);
    const getAll = store.getAll();
    getAll.onsuccess = () => {
      const records: SmoothedTelemetry[] = getAll.result;
      store.clear();
      tx.oncomplete = () => resolve(records);
    };
    getAll.onerror = () => reject(getAll.error);
    tx.onerror = () => reject(tx.error);
  });
}

export async function getOfflineQueueLength(): Promise<number> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readonly");
    const count = tx.objectStore(STORE).count();
    count.onsuccess = () => resolve(count.result);
    count.onerror = () => reject(count.error);
  });
}
