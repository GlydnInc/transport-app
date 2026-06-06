// src/hooks/useServiceWorker.ts
"use client";

import { useEffect } from "react";

export function useServiceWorker() {
  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;

    let pingInterval: ReturnType<typeof setInterval> | null = null;

    navigator.serviceWorker
      .register("/sw.js", { scope: "/" })
      .then((registration) => {
        if (registration.active) {
          registration.active.postMessage({ type: "REGISTER_SYNC" });
        }

        pingInterval = setInterval(() => {
          if (registration.active) {
            registration.active.postMessage({ type: "PING" });
          }
        }, 20000);

        navigator.serviceWorker.addEventListener("message", (evt) => {
          if (evt.data?.type === "FLUSH_TELEMETRY") {
            window.dispatchEvent(
              new CustomEvent("glydn:flush_telemetry", { detail: evt.data.points })
            );
          }
        });
      })
      .catch(console.error);

    return () => {
      if (pingInterval) clearInterval(pingInterval);
    };
  }, []);
}