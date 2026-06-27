'use client'

import { useState, useEffect, useRef } from 'react'

export interface WeatherData {
  description: string
  temp_c:      number
  wind_kph:    number
  rain_1h_mm:  number
  visibility_m: number
  icon:        string
  alert:       string | null
  source:      'owm' | 'open-meteo'
}

const CACHE: Record<string, { data: WeatherData; exp: number }> = {}
const TTL = 10 * 60 * 1000 // 10 min

async function fetchOWM(lat: number, lng: number, key: string): Promise<WeatherData> {
  const r = await fetch(
    `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lng}&appid=${key}&units=metric`,
    { signal: AbortSignal.timeout(6000) }
  )
  if (!r.ok) throw new Error('OWM failed')
  const d = await r.json()
  return {
    description:  d.weather?.[0]?.description ?? '',
    temp_c:       d.main?.temp ?? 0,
    wind_kph:     (d.wind?.speed ?? 0) * 3.6,
    rain_1h_mm:   d.rain?.['1h'] ?? 0,
    visibility_m: d.visibility ?? 10000,
    icon:         `https://openweathermap.org/img/wn/${d.weather?.[0]?.icon ?? '01d'}@2x.png`,
    alert:        null,
    source:       'owm',
  }
}

async function fetchOpenMeteo(lat: number, lng: number): Promise<WeatherData> {
  const r = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}` +
    `&current=temperature_2m,wind_speed_10m,rain,visibility,weather_code` +
    `&wind_speed_unit=kmh`,
    { signal: AbortSignal.timeout(6000) }
  )
  if (!r.ok) throw new Error('Open-Meteo failed')
  const d  = await r.json()
  const c  = d.current ?? {}
  const wc = c.weather_code ?? 0
  return {
    description:  wmoDescription(wc),
    temp_c:       c.temperature_2m ?? 0,
    wind_kph:     c.wind_speed_10m ?? 0,
    rain_1h_mm:   c.rain ?? 0,
    visibility_m: (c.visibility ?? 10) * 1000,
    icon:         wmoIcon(wc),
    alert:        wc >= 95 ? 'Thunderstorm warning' : null,
    source:       'open-meteo',
  }
}

function wmoDescription(code: number): string {
  if (code === 0)              return 'Clear sky'
  if (code <= 3)               return 'Partly cloudy'
  if (code <= 49)              return 'Foggy'
  if (code <= 69)              return 'Rain'
  if (code <= 79)              return 'Snow'
  if (code <= 84)              return 'Rain showers'
  if (code >= 95)              return 'Thunderstorm'
  return 'Cloudy'
}

function wmoIcon(code: number): string {
  if (code === 0)  return '☀️'
  if (code <= 3)   return '⛅'
  if (code <= 49)  return '🌫️'
  if (code <= 69)  return '🌧️'
  if (code >= 95)  return '⛈️'
  return '☁️'
}

export function useWeather(lat: number | null, lng: number | null) {
  const [weather, setWeather] = useState<WeatherData | null>(null)
  const owmKey = process.env.NEXT_PUBLIC_OWM_KEY ?? ''
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (!lat || !lng) return

    const cacheKey = `${lat.toFixed(3)},${lng.toFixed(3)}`
    const cached   = CACHE[cacheKey]
    if (cached && Date.now() < cached.exp) { setWeather(cached.data); return }

    async function load() {
      try {
        const data = await fetchOWM(lat!, lng!, owmKey)
        CACHE[cacheKey] = { data, exp: Date.now() + TTL }
        setWeather(data)
      } catch {
        try {
          const data = await fetchOpenMeteo(lat!, lng!)
          CACHE[cacheKey] = { data, exp: Date.now() + TTL }
          setWeather(data)
        } catch {}
      }
    }

    load()
    timerRef.current = setInterval(load, TTL)
    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [lat, lng, owmKey])

  return weather
}