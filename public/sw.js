const CACHE_NAME = "glydn-v1";
const STATIC_ASSETS = ["/", "/driver", "/offline.html"];
const TELEMETRY_SYNC_TAG = "glydn-telemetry-sync";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);

  if (url.host.includes("supabase.co") || url.pathname.startsWith("/api/")) {
    event.respondWith(
      fetch(event.request).catch(() =>
        caches.match(event.request).then((r) => r ?? Response.error())
      )
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then(
      (cached) => cached ?? fetch(event.request)
    )
  );
});

self.addEventListener("sync", (event) => {
  if (event.tag === TELEMETRY_SYNC_TAG) {
    event.waitUntil(flushTelemetryQueue());
  }
});

async function flushTelemetryQueue() {
  const db = await openDB("glydn_offline", 1);
  const points = await getAllAndClear(db, "telemetry_queue");
  if (!points.length) return;

  const clients = await self.clients.matchAll({ type: "window" });
  for (const client of clients) {
    client.postMessage({ type: "FLUSH_TELEMETRY", points });
  }
}

self.addEventListener("message", (event) => {
  if (event.data?.type === "PING") {
    event.source?.postMessage({ type: "PONG", ts: Date.now() });
  }
  if (event.data?.type === "REGISTER_SYNC") {
    self.registration.sync
      .register(TELEMETRY_SYNC_TAG)
      .catch(() => {});
  }
});

function openDB(name, version) {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(name, version);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains("telemetry_queue")) {
        db.createObjectStore("telemetry_queue", { keyPath: "timestamp" });
      }
    };
  });
}

function getAllAndClear(db, storeName) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, "readwrite");
    const store = tx.objectStore(storeName);
    const getAll = store.getAll();
    getAll.onsuccess = () => {
      const records = getAll.result;
      store.clear();
      tx.oncomplete = () => resolve(records);
    };
    getAll.onerror = () => reject(getAll.error);
    tx.onerror = () => reject(tx.error);
  });
}
