'use client'

import { useEffect, useRef, useState } from 'react'
import maplibregl from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import { createClient } from '@/lib/supabase/client'
import { useWeather } from '@/hooks/useWeather'

interface CruiserPin {
  cruiser_id: string
  name:       string
  lat:        number
  lng:        number
  pinged_at:  string
}

interface OperatorCruiseMapProps {
  operator_id:  string
  manifest_id:  string
  cruise_id:    string
  origin:       { lat: number; lng: number; label: string }
  destination:  { lat: number; lng: number; label: string }
  cruisers:     { id: string; name: string }[]
}

const MAPTILER_KEY = process.env.NEXT_PUBLIC_MAPTILER_KEY ?? ''

export default function OperatorCruiseMap({
  manifest_id, cruise_id, origin, destination, cruisers,
}: OperatorCruiseMapProps) {
  const mapRef   = useRef<HTMLDivElement>(null)
  const mapInst  = useRef<maplibregl.Map | null>(null)
  const markersRef = useRef<Record<string, maplibregl.Marker>>({})
  const [pins, setPins]       = useState<CruiserPin[]>([])
  const [centerPos, setCenterPos] = useState<{ lat: number; lng: number } | null>(null)
  const weather = useWeather(centerPos?.lat ?? null, centerPos?.lng ?? null)
  const supabase = createClient()

  // Initial load of latest pings per cruiser
  useEffect(() => {
    async function load() {
      const ids = cruisers.map(c => c.id)
      if (!ids.length) return
      const { data } = await (supabase as any)
        .from('location_pings')
        .select('cruiser_id, lat, lng, pinged_at')
        .eq('cruise_id', cruise_id)
        .in('cruiser_id', ids)
        .order('pinged_at', { ascending: false })
      if (!data) return
      // Keep only latest per cruiser
      const seen = new Set<string>()
      const latest: CruiserPin[] = []
      for (const row of data) {
        if (seen.has(row.cruiser_id)) continue
        seen.add(row.cruiser_id)
        const c = cruisers.find(x => x.id === row.cruiser_id)
        latest.push({ cruiser_id: row.cruiser_id, name: c?.name ?? 'Cruiser', lat: row.lat, lng: row.lng, pinged_at: row.pinged_at })
      }
      setPins(latest)
      if (latest.length > 0) setCenterPos({ lat: latest[0].lat, lng: latest[0].lng })
    }
    load()
  }, [cruise_id, cruisers, supabase])

  // Realtime subscription for live pings
  useEffect(() => {
    const channel = (supabase as any)
      .channel(`operator-pings-${manifest_id}`)
      .on('postgres_changes', {
        event:  'INSERT',
        schema: 'public',
        table:  'location_pings',
        filter: `cruise_id=eq.${cruise_id}`,
      }, (payload: { new: { cruiser_id: string; lat: number; lng: number; pinged_at: string } }) => {
        const row = payload.new
        const c   = cruisers.find(x => x.id === row.cruiser_id)
        setPins(prev => {
          const filtered = prev.filter(p => p.cruiser_id !== row.cruiser_id)
          return [...filtered, { cruiser_id: row.cruiser_id, name: c?.name ?? 'Cruiser', lat: row.lat, lng: row.lng, pinged_at: row.pinged_at }]
        })
      })
      .subscribe()
    return () => { (supabase as any).removeChannel(channel) }
  }, [manifest_id, cruise_id, cruisers, supabase])

  // Init map
  useEffect(() => {
    if (!mapRef.current || mapInst.current) return
    const map = new maplibregl.Map({
      container: mapRef.current,
      style:     `https://api.maptiler.com/maps/streets-v2/style.json?key=${MAPTILER_KEY}`,
      center:    [origin.lng, origin.lat],
      zoom:      12,
    })
    map.addControl(new maplibregl.NavigationControl(), 'top-right')
    map.on('load', async () => {
      new maplibregl.Marker({ color: '#4F46E5' })
        .setLngLat([origin.lng, origin.lat])
        .setPopup(new maplibregl.Popup().setText(origin.label))
        .addTo(map)
      new maplibregl.Marker({ color: '#DC2626' })
        .setLngLat([destination.lng, destination.lat])
        .setPopup(new maplibregl.Popup().setText(destination.label))
        .addTo(map)

      // Route line
      try {
        const r = await fetch(
          `https://api.maptiler.com/directions/v2/route/driving/` +
          `${origin.lng},${origin.lat};${destination.lng},${destination.lat}` +
          `?key=${MAPTILER_KEY}&geometries=geojson&overview=full`
        )
        if (r.ok) {
          const d = await r.json()
          const geom = d.routes?.[0]?.geometry
          if (geom) {
            map.addSource('route', { type: 'geojson', data: { type: 'Feature', geometry: geom, properties: {} } })
            map.addLayer({
              id: 'route-line', type: 'line', source: 'route',
              layout: { 'line-join': 'round', 'line-cap': 'round' },
              paint:  { 'line-color': '#4F46E5', 'line-width': 3, 'line-opacity': 0.7 },
            })
          }
        }
      } catch {}
    })
    mapInst.current = map
    return () => { map.remove(); mapInst.current = null }
  }, [origin, destination])

  // Update cruiser markers
  useEffect(() => {
    const map = mapInst.current
    if (!map) return
    pins.forEach(pin => {
      if (markersRef.current[pin.cruiser_id]) {
        markersRef.current[pin.cruiser_id].setLngLat([pin.lng, pin.lat])
      } else {
        const el = document.createElement('div')
        el.className = 'w-3.5 h-3.5 rounded-full bg-green-500 border-2 border-white shadow cursor-pointer'
        el.title     = pin.name
        const marker = new maplibregl.Marker({ element: el })
          .setLngLat([pin.lng, pin.lat])
          .setPopup(new maplibregl.Popup({ offset: 12 }).setHTML(
            `<div class="text-xs font-semibold">${pin.name}</div>` +
            `<div class="text-xs text-gray-500">Last ping: ${new Date(pin.pinged_at).toLocaleTimeString('en-NG')}</div>`
          ))
          .addTo(map)
        markersRef.current[pin.cruiser_id] = marker
      }
    })
  }, [pins])

  return (
    <div className="relative w-full h-full min-h-[420px] rounded-xl overflow-hidden">
      <div ref={mapRef} className="w-full h-full" />
      {weather && (
        <div className="absolute top-3 left-3 bg-white/90 backdrop-blur text-xs text-gray-700 px-3 py-1.5 rounded-lg shadow flex items-center gap-2">
          <span>{typeof weather.icon === 'string' && weather.icon.startsWith('http')
            ? <img src={weather.icon} className="w-5 h-5 inline" alt="" />
            : weather.icon}
          </span>
          <span>{weather.description} · {weather.temp_c.toFixed(0)}°C</span>
          {weather.alert && <span className="text-red-600 font-semibold ml-1">⚠ {weather.alert}</span>}
        </div>
      )}
      <div className="absolute bottom-4 left-3 bg-white/90 backdrop-blur text-xs text-gray-600 px-3 py-2 rounded-lg shadow">
        <div className="font-semibold mb-1">Live Cruisers ({pins.length})</div>
        {pins.map(p => (
          <div key={p.cruiser_id} className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-green-500 inline-block" />
            <span>{p.name}</span>
          </div>
        ))}
      </div>
    </div>
  )
}