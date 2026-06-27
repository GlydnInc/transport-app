'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import maplibregl from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import { useLocationTracker } from '@/hooks/useLocationTracker'
import { useWeather } from '@/hooks/useWeather'
import { purgeExpiredTiles } from '@/lib/maps/offlineTileManager'

interface ActiveTripMapProps {
  cruiser_id:    string
  cruise_id:     string
  booking_id:    string
  origin:        { lat: number; lng: number; label: string }
  destination:   { lat: number; lng: number; label: string }
  scheduledDepartureAt: string
}

const MAPTILER_KEY = process.env.NEXT_PUBLIC_MAPTILER_KEY ?? ''

async function fetchRoute(
  from: { lat: number; lng: number },
  to:   { lat: number; lng: number }
): Promise<GeoJSON.LineString | null> {
  try {
    const r = await fetch(
      `https://api.maptiler.com/directions/v2/route/driving/` +
      `${from.lng},${from.lat};${to.lng},${to.lat}` +
      `?key=${MAPTILER_KEY}&geometries=geojson&steps=true&overview=full`
    )
    if (!r.ok) throw new Error()
    const d = await r.json()
    return d.routes?.[0]?.geometry ?? null
  } catch {
    return null
  }
}

function etaLabel(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  return h > 0 ? `${h}h ${m}m` : `${m}m`
}

export default function ActiveTripMap({
  cruiser_id, cruise_id, booking_id, origin, destination, scheduledDepartureAt,
}: ActiveTripMapProps) {
  const mapRef     = useRef<HTMLDivElement>(null)
  const mapInst    = useRef<maplibregl.Map | null>(null)
  const markerRef  = useRef<maplibregl.Marker | null>(null)
  const [pos, setPos]     = useState<{ lat: number; lng: number } | null>(null)
  const [eta, setEta]     = useState<string | null>(null)
  const [offline, setOffline] = useState(!navigator.onLine)
  const weather = useWeather(pos?.lat ?? null, pos?.lng ?? null)

  useLocationTracker({ cruiser_id, cruise_id, booking_id, enabled: true })

  useEffect(() => {
    purgeExpiredTiles()
    const onOn  = () => setOffline(false)
    const onOff = () => setOffline(true)
    window.addEventListener('online',  onOn)
    window.addEventListener('offline', onOff)
    return () => { window.removeEventListener('online', onOn); window.removeEventListener('offline', onOff) }
  }, [])

  // Watch own position for UI
  useEffect(() => {
    const id = navigator.geolocation.watchPosition(
      (p) => setPos({ lat: p.coords.latitude, lng: p.coords.longitude }),
      () => {},
      { enableHighAccuracy: true, maximumAge: 10_000 }
    )
    return () => navigator.geolocation.clearWatch(id)
  }, [])

  // Init map
  useEffect(() => {
    if (!mapRef.current || mapInst.current) return
    const map = new maplibregl.Map({
      container: mapRef.current,
      style:     `https://api.maptiler.com/maps/streets-v2/style.json?key=${MAPTILER_KEY}`,
      center:    [origin.lng, origin.lat],
      zoom:      13,
    })
    map.addControl(new maplibregl.NavigationControl(), 'top-right')
    map.addControl(new maplibregl.GeolocateControl({
      positionOptions:  { enableHighAccuracy: true },
      trackUserLocation: true,
    }), 'top-right')

    map.on('load', async () => {
      // Boarding point marker
      new maplibregl.Marker({ color: '#4F46E5' })
        .setLngLat([origin.lng, origin.lat])
        .setPopup(new maplibregl.Popup().setText(origin.label))
        .addTo(map)

      // Destination marker
      new maplibregl.Marker({ color: '#DC2626' })
        .setLngLat([destination.lng, destination.lat])
        .setPopup(new maplibregl.Popup().setText(destination.label))
        .addTo(map)

      // Draw route
      const geom = await fetchRoute(origin, destination)
      if (geom) {
        map.addSource('route', { type: 'geojson', data: { type: 'Feature', geometry: geom, properties: {} } })
        map.addLayer({
          id: 'route-line', type: 'line', source: 'route',
          layout: { 'line-join': 'round', 'line-cap': 'round' },
          paint:  { 'line-color': '#4F46E5', 'line-width': 4, 'line-opacity': 0.85 },
        })
      }
    })

    mapInst.current = map
    return () => { map.remove(); mapInst.current = null }
  }, [origin, destination])

  // Move cruiser dot as position updates
  useEffect(() => {
    const map = mapInst.current
    if (!map || !pos) return

    if (!markerRef.current) {
      const el = document.createElement('div')
      el.className = 'w-4 h-4 rounded-full bg-indigo-600 border-2 border-white shadow-lg'
      markerRef.current = new maplibregl.Marker({ element: el })
        .setLngLat([pos.lng, pos.lat])
        .addTo(map)
    } else {
      markerRef.current.setLngLat([pos.lng, pos.lat])
    }

    // Recalculate ETA from current position
    ;(async () => {
      try {
        const r = await fetch(
          `https://api.maptiler.com/directions/v2/route/driving/` +
          `${pos.lng},${pos.lat};${destination.lng},${destination.lat}` +
          `?key=${MAPTILER_KEY}&geometries=geojson&overview=false`
        )
        if (r.ok) {
          const d = await r.json()
          const secs = d.routes?.[0]?.duration
          if (secs) setEta(etaLabel(secs))
        }
      } catch {}
    })()
  }, [pos, destination])

  return (
    <div className="relative w-full h-full min-h-[400px] rounded-xl overflow-hidden">
      <div ref={mapRef} className="w-full h-full" />

      {/* Status bar */}
      <div className="absolute top-3 left-3 right-14 flex flex-col gap-1.5 pointer-events-none">
        {offline && (
          <div className="bg-sky-500 text-white text-xs font-medium px-3 py-1.5 rounded-lg shadow">
            Offline — tracking active, syncing when connected
          </div>
        )}
        {weather && (
          <div className="bg-white/90 backdrop-blur text-xs text-gray-700 px-3 py-1.5 rounded-lg shadow flex items-center gap-2">
            <span>{typeof weather.icon === 'string' && weather.icon.startsWith('http')
              ? <img src={weather.icon} className="w-5 h-5 inline" alt="" />
              : weather.icon}
            </span>
            <span>{weather.description} · {weather.temp_c.toFixed(0)}°C · Wind {weather.wind_kph.toFixed(0)} km/h</span>
            {weather.alert && <span className="text-red-600 font-semibold ml-1">⚠ {weather.alert}</span>}
          </div>
        )}
        {eta && (
          <div className="bg-indigo-600 text-white text-xs font-semibold px-3 py-1.5 rounded-lg shadow">
            ETA to destination: {eta}
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="absolute bottom-4 left-3 bg-white/90 backdrop-blur text-xs text-gray-600 px-3 py-2 rounded-lg shadow space-y-1">
        <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-indigo-600 inline-block" /> Boarding Point</div>
        <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-red-600 inline-block" /> Destination</div>
        <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-indigo-400 inline-block" /> You</div>
      </div>
    </div>
  )
}