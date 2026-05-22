'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import type { Map as MLMap, Marker, LngLatLike } from 'maplibre-gl';
import type { GlydnMapProps, GlydnLocation, TrackedUser } from '@/lib/map/types';
import { getOrCreateTracker, stopTracker } from '@/lib/map/location-tracker';
import { RealtimeTracker } from '@/lib/map/realtime-tracking';
import TrackingOverlay from './TrackingOverlay';

async function loadMapLibre() {
  const ml = await import('maplibre-gl');
  if (typeof window !== 'undefined') { const link = document.createElement('link'); link.rel = 'stylesheet'; link.href = 'https://unpkg.com/maplibre-gl@4.1.3/dist/maplibre-gl.css'; document.head.appendChild(link); }
  return ml;
}

export default function GlydnMap({
  mode,
  userId,
  tripId = '',
  partnerUserId,
  escortActive = false,
  onLocationUpdate,
  className = 'w-full h-full',
}: GlydnMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MLMap | null>(null);
  const myMarkerRef = useRef<Marker | null>(null);
  const partnerMarkerRef = useRef<Marker | null>(null);

  const [myLocation, setMyLocation] = useState<GlydnLocation | null>(null);
  const [partnerLocation, setPartnerLocation] = useState<TrackedUser | null>(null);
  const [partnerStale, setPartnerStale] = useState(false);

  // Initialize Map Engine canvas
  useEffect(() => {
    if (!mapContainerRef.current) return;

    let destroyed = false;

    loadMapLibre().then((ml) => {
      if (destroyed) return;

      const map = new ml.Map({
        container: mapContainerRef.current!,
        style: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
        center: [3.3792, 6.5244], // Default Lagos coordinate array fallback
        zoom: 13,
        pitch: 0,
      });

      mapRef.current = map;

      // Mount internal background tracker instances
      if (mode !== 'admin') {
        getOrCreateTracker(userId, tripId || null, (loc) => {
          if (destroyed) return;
          setMyLocation(loc);
          onLocationUpdate?.(loc);

          // Update position point safely on view canvas
          if (!myMarkerRef.current) {
            const el = buildMarkerEl('self', mode);
            myMarkerRef.current = new ml.Marker({ element: el })
              .setLngLat([loc.lng, loc.lat])
              .addTo(map);
          } else {
            myMarkerRef.current.setLngLat([loc.lng, loc.lat]);
          }
        });
      }

      // Initialize remote listener channels
      if (partnerUserId) {
        const remote = new RealtimeTracker(
          partnerUserId,
          (user) => {
            if (destroyed) return;
            setPartnerLocation(user);
            setPartnerStale(false);

            if (!partnerMarkerRef.current) {
              const el = buildMarkerEl('partner', user.role);
              partnerMarkerRef.current = new ml.Marker({ element: el })
                .setLngLat([user.location.lng, user.location.lat])
                .addTo(map);
            } else {
              partnerMarkerRef.current.setLngLat([user.location.lng, user.location.lat]);
            }
          },
          () => {
            if (!destroyed) setPartnerStale(true);
          }
        );
        remote.subscribe({ display_name: 'Connecting...', avatar_url: null, role: 'driver' });
      }
    });

    return () => {
      destroyed = true;
      stopTracker();
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [userId, tripId, mode, partnerUserId, onLocationUpdate]);

  const centerOnSelf = useCallback(() => {
    if (mapRef.current && myLocation) {
      mapRef.current.flyTo({ center: [myLocation.lng, myLocation.lat], zoom: 15 });
    }
  }, [myLocation]);

  const centerOnPartner = useCallback(() => {
    if (mapRef.current && partnerLocation) {
      mapRef.current.flyTo({ center: [partnerLocation.location.lng, partnerLocation.location.lat], zoom: 15 });
    }
  }, [partnerLocation]);

  return (
    <div className={`relative ${className}`}>
      <div ref={mapContainerRef} className="w-full h-full" />
      <TrackingOverlay
        mode={mode}
        myLocation={myLocation}
        partnerLocation={partnerLocation}
        partnerStale={partnerStale}
        escortActive={escortActive}
        onCenterSelf={centerOnSelf}
        onCenterPartner={centerOnPartner}
      />
    </div>
  );
}

function buildMarkerEl(type: 'self' | 'partner', role: string): HTMLElement {
  const el = document.createElement('div');
  const isSelf = type === 'self';
  el.style.cssText = `
    width: ${isSelf ? '24px' : '20px'};
    height: ${isSelf ? '24px' : '20px'};
    border-radius: 50%;
    background: ${isSelf ? '#F59E0B' : role === 'driver' ? '#3B82F6' : '#10B981'};
    border: 2px solid #0F172A;
    box-shadow: 0 0 10px rgba(0,0,0,0.5);
  `;
  return el;
}