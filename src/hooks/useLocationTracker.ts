'use client'

import { useEffect, useRef, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'

interface TrackerOptions {
  cruiser_id: string
  cruise_id?: string
  booking_id?: string
  intervalMs?: number
  enabled?: boolean
}

interface QueuedPing {
  lat: number
  lng: number
  accuracy_m: number
  pinged_at: string
  metadata: Record<string, unknown>
}

const QUEUE_KEY = 'glydn_ping_queue'
const MAX_QUEUE = 200

function readQueue(): QueuedPing[] {
  try {
    return JSON.parse(localStorage.getItem(QUEUE_KEY) ?? '[]')
  } catch {
    return []
  }
}

function writeQueue(q: QueuedPing[]) {
  try {
    localStorage.setItem(QUEUE_KEY, JSON.stringify(q.slice(-MAX_QUEUE)))
  } catch {}
}

export function useLocationTracker({
  cruiser_id,
  cruise_id,
  booking_id,
  intervalMs = 15_000,
  enabled = true,
}: TrackerOptions) {
  const supabase = createClient()
  const watchRef = useRef<number | null>(null)
  const flushRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const lastPingRef = useRef<{ lat: number; lng: number } | null>(null)

  const insertPing = useCallback(
    async (ping: QueuedPing) => {
      await (supabase as any).from('location_pings').insert({
        cruiser_id,
        cruise_id:  cruise_id  ?? null,
        booking_id: booking_id ?? null,
        lat:        ping.lat,
        lng:        ping.lng,
        accuracy_m: ping.accuracy_m,
        pinged_at:  ping.pinged_at,
        metadata:   ping.metadata,
      })
    },
    [cruiser_id, cruise_id, booking_id, supabase]
  )

  // Flush offline queue when back online
  const flushQueue = useCallback(async () => {
    const q = readQueue()
    if (q.length === 0) return
    const remaining: QueuedPing[] = []
    for (const ping of q) {
      try {
        await insertPing(ping)
      } catch {
        remaining.push(ping)
      }
    }
    writeQueue(remaining)
  }, [insertPing])

  const handlePosition = useCallback(
    async (pos: GeolocationPosition) => {
      const { latitude: lat, longitude: lng, accuracy } = pos.coords
      // Skip duplicate if moved < 5m
      if (
        lastPingRef.current &&
        Math.abs(lastPingRef.current.lat - lat) < 0.00004 &&
        Math.abs(lastPingRef.current.lng - lng) < 0.00004
      ) return
      lastPingRef.current = { lat, lng }

      const ping: QueuedPing = {
        lat,
        lng,
        accuracy_m: accuracy ?? 0,
        pinged_at:  new Date().toISOString(),
        metadata:   { source: 'gps', heading: pos.coords.heading ?? null },
      }

      if (!navigator.onLine) {
        // Queue for later flush
        writeQueue([...readQueue(), ping])
        return
      }

      try {
        await insertPing(ping)
      } catch {
        writeQueue([...readQueue(), ping])
      }
    },
    [insertPing]
  )

  useEffect(() => {
    if (!enabled || typeof navigator === 'undefined') return

    watchRef.current = navigator.geolocation.watchPosition(
      handlePosition,
      () => {},
      { enableHighAccuracy: true, maximumAge: 10_000, timeout: 20_000 }
    )

    // Flush queue every 30s when online
    flushRef.current = setInterval(flushQueue, 30_000)
    window.addEventListener('online', flushQueue)

    return () => {
      if (watchRef.current !== null) navigator.geolocation.clearWatch(watchRef.current)
      if (flushRef.current !== null) clearInterval(flushRef.current)
      window.removeEventListener('online', flushQueue)
    }
  }, [enabled, handlePosition, flushQueue])
}