'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import maplibregl from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import { createClient } from '@/lib/supabase/client'
import { useWeather } from '@/hooks/useWeather'

interface LivePin {
  cruiser_id:  string
  cruise_id:   string
  booking_id:  string
  lat:         number
  lng:         number
  pinged_at:   string
  name?:       string
}

const MAPTILER_KEY  = process.env.NEXT_PUBLIC_MAPTILER_KEY ?? ''
// Nigeria bounding box center
const NIGERIA_CENTER: [number, number] = [8.6753, 9.0820]

export default function AdminTrackingMap() {
  const mapRef    = useRef<HTMLDivElement>(null)
  const mapInst   = useRef<maplibregl.Map | null>(null)
  const markersRef = useRef<Record<string, maplibregl.Marker>>({})
  const [pins, setPins]         = useState<LivePin[]>([])
  const [selected, setSelected] = useState<LivePin | null>(null)
  const [filter, setFilter]     = useState<'ALL' | 'SHARE' | 'CHARTER'>('ALL')
  const weather = useWeather(NIGERIA_CENTER[1], NIGERIA_CENTER[0])
  const supabase = createClient()

  // Load all active pings (last 30 min)
  const loadPins = useCallback(async () => {
    const since = new Date(Date.now() - 30 * 60 * 1000).toISOString()
    const { data } = await (supabase as any)
      .from('location_pings')
      .select('cruiser_id, cruise_id, booking_id, lat, lng, pinged_at')
      .gte('pinged_at', since)
      .order('pinged_at', { ascending: false })
    if (!data) return
    // Latest per cruiser
    const seen = new Set<string>()
    const latest: LivePin[] = []
    for (const row of data) {
      if (seen.has(row.cruiser_id)) continue
      seen.add(row.cruiser_id)
      latest.push(row)
    }
    setPins(latest)
  }, [supabase])

  useEffect(() => { loadPins() }, [loadPins])

  // Realtime — all pings
  useEffect(() => {
    const channel = (supabase as any)
      .channel('admin-all-pings')
      .on('postgres_changes', {
        event:  'INSERT',
        schema: 'public',
        table:  'location_pings',
      }, (payload: { new: LivePin }) => {
        const row = payload.new
        setPins(prev => {
          const filtered = prev.filter(p => p.cruiser_id !== row.cruiser_id)
          return [...filtered, row]
        })
      })
      .subscribe()
    return () => { (supabase as any).removeChannel(channel) }
  }, [supabase])

  // Init map
  useEffect(() => {
    if (!mapRef.current || mapInst.current) return
    const map = new maplibregl.Map({
      container: mapRef.current,
      style:     `https://api.maptiler.com/maps/streets-v2/style.json?key=${MAPTILER_KEY}`,
      center:    NIGERIA_CENTER,
      zoom:      6,
    })
    map.addControl(new maplibregl.NavigationControl(), 'top-right')
    map.addControl(new maplibregl.ScaleControl({ unit: 'metric' }), 'bottom-right')
    mapInst.current = map
    return () => { map.remove(); mapInst.current = null }
  }, [])

  // Update all markers
  useEffect(() => {
    const map = mapInst.current
    if (!map) return
    const toRemove = new Set(Object.keys(markersRef.current))

    pins.forEach(pin => {
      toRemove.delete(pin.cruiser_id)
      const stale = Date.now() - new Date(pin.pinged_at).getTime() > 5 * 60 * 1000
      const color  = stale ? '#9CA3AF' : '#10B981'

      if (markersRef.current[pin.cruiser_id]) {
        markersRef.current[pin.cruiser_id].setLngLat([pin.lng, pin.lat])
        const el = markersRef.current[pin.cruiser_id].getElement()
        el.style.backgroundColor = color
      } else {
        const el = document.createElement('div')
        el.className = 'w-3 h-3 rounded-full border-2 border-white shadow cursor-pointer transition-colors'
        el.style.backgroundColor = color
        const marker = new maplibregl.Marker({ element: el })
          .setLngLat([pin.lng, pin.lat])
          .setPopup(new maplibregl.Popup({ offset: 10 }).setHTML(
            `<div class="text-xs space-y-0.5">` +
            `<div class="font-semibold">Cruiser ID</div>` +
            `<div class="text-gray-500">${pin.cruiser_id.slice(0, 8)}…</div>` +
            `<div class="text-gray-400">Last ping: ${new Date(pin.pinged_at).toLocaleTimeString('en-NG')}</div>` +
            `<button class="mt-1 text-indigo-600 underline text-xs" onclick="window.__adminSelectPin('${pin.cruiser_id}')">Focus</button>` +
            `</div>`
          ))
          .addTo(map)
        el.addEventListener('click', () => setSelected(pin))
        markersRef.current[pin.cruiser_id] = marker
      }
    })

    // Remove stale cruisers (offline > 30 min)
    toRemove.forEach(id => {
      markersRef.current[id]?.remove()
      delete markersRef.current[id]
    })
  }, [pins])

  const flyTo = (pin: LivePin) => {
    mapInst.current?.flyTo({ center: [pin.lng, pin.lat], zoom: 15, speed: 1.4 })
    setSelected(pin)
  }

  return (
    <div className="relative w-full h-full min-h-[560px] rounded-xl overflow-hidden bg-gray-900">
      <div ref={mapRef} className="w-full h-full" />

      {/* Top bar */}
      <div className="absolute top-3 left-3 flex flex-col gap-2 pointer-events-none">
        <div className="bg-gray-900/90 text-white text-xs font-semibold px-3 py-1.5 rounded-lg shadow flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse inline-block" />
          Live Tracking — {pins.length} active cruiser{pins.length !== 1 ? 's' : ''}
        </div>
        {weather && (
          <div className="bg-white/90 backdrop-blur text-xs text-gray-700 px-3 py-1.5 rounded-lg shadow flex items-center gap-1.5">
            <span>{typeof weather.icon === 'string' && weather.icon.startsWith('http')
              ? <img src={weather.icon} className="w-4 h-4 inline" alt="" />
              : weather.icon}
            </span>
            <span>{weather.description} · {weather.temp_c.toFixed(0)}°C</span>
            {weather.alert && <span className="text-red-600 font-semibold">⚠ {weather.alert}</span>}
          </div>
        )}
      </div>

      {/* Filter */}
      <div className="absolute top-3 right-14 flex gap-1 pointer-events-auto">
        {(['ALL', 'SHARE', 'CHARTER'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`text-xs px-2.5 py-1 rounded-lg font-medium transition-colors ${
              filter === f
                ? 'bg-indigo-600 text-white'
                : 'bg-white/90 text-gray-700 hover:bg-white'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Sidebar — cruiser list */}
      <div className="absolute top-14 right-0 bottom-0 w-56 bg-white/95 backdrop-blur overflow-y-auto border-l border-gray-200 pointer-events-auto">
        <div className="px-3 py-2 border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase tracking-wide">
          Active Cruisers
        </div>
        {pins.length === 0 && (
          <div className="px-3 py-4 text-xs text-gray-400">No active cruisers</div>
        )}
        {pins.map(pin => {
          const stale = Date.now() - new Date(pin.pinged_at).getTime() > 5 * 60 * 1000
          return (
            <button
              key={pin.cruiser_id}
              onClick={() => flyTo(pin)}
              className={`w-full text-left px-3 py-2.5 border-b border-gray-50 hover:bg-indigo-50 transition-colors ${
                selected?.cruiser_id === pin.cruiser_id ? 'bg-indigo-50' : ''
              }`}
            >
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full flex-shrink-0 ${stale ? 'bg-gray-400' : 'bg-green-500'}`} />
                <span className="text-xs font-medium text-gray-800 truncate">
                  {pin.name ?? pin.cruiser_id.slice(0, 8) + '…'}
                </span>
              </div>
              <div className="text-xs text-gray-400 mt-0.5 pl-4">
                {new Date(pin.pinged_at).toLocaleTimeString('en-NG')}
              </div>
            </button>
          )
        })}
      </div>

      {/* Selected panel */}
      {selected && (
        <div className="absolute bottom-4 left-3 bg-white rounded-xl shadow-xl p-3 text-xs w-64 space-y-1.5 pointer-events-auto">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-gray-800">Cruiser Detail</span>
            <button onClick={() => setSelected(null)} className="text-gray-400 hover:text-gray-600">✕</button>
          </div>
          <div className="text-gray-500">ID: <span className="font-mono text-gray-700">{selected.cruiser_id.slice(0, 16)}…</span></div>
          <div className="text-gray-500">Cruise: <span className="font-mono text-gray-700">{selected.cruise_id?.slice(0, 8) ?? '—'}…</span></div>
          <div className="text-gray-500">Coords: <span className="text-gray-700">{selected.lat.toFixed(5)}, {selected.lng.toFixed(5)}</span></div>
          <div className="text-gray-500">Last ping: <span className="text-gray-700">{new Date(selected.pinged_at).toLocaleTimeString('en-NG')}</span></div>
          <button
            onClick={() => mapInst.current?.flyTo({ center: [selected.lng, selected.lat], zoom: 16 })}
            className="w-full mt-1 bg-indigo-600 text-white py-1.5 rounded-lg font-medium hover:bg-indigo-700 transition-colors"
          >
            Zoom In
          </button>
        </div>
      )}

      {/* Legend */}
      <div className="absolute bottom-4 left-3 mt-36 bg-white/90 backdrop-blur text-xs text-gray-600 px-3 py-2 rounded-lg shadow space-y-1 pointer-events-none"
           style={{ bottom: selected ? '160px' : '16px' }}>
        <div className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-green-500 inline-block" /> Active (&lt;5 min)</div>
        <div className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-gray-400 inline-block" /> Stale (&gt;5 min)</div>
      </div>
    </div>
  )
}