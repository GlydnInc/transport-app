'use client';
import React, { useEffect } from 'react';
import maplibregl from 'maplibre-gl';

interface TrackingProps {
  mapInstance: maplibregl.Map;
  tripId?: string;
}

export default function TrackingOverlay({ mapInstance, tripId }: TrackingProps) {
  useEffect(() => {
    if (!mapInstance || !navigator.geolocation) return;

    const markerElement = document.createElement('div');
    markerElement.className = 'w-4 h-4 bg-emerald-500 rounded-full border-2 border-zinc-950 shadow-[0_0_10px_rgba(16,185,129,0.5)]';

    const marker = new maplibregl.Marker({ element: markerElement })
      .setLngLat([3.3792, 6.5244]) // Default Lagos
      .addTo(mapInstance);

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const { longitude, latitude } = pos.coords;
        marker.setLngLat([longitude, latitude]);
        mapInstance.easeTo({ center: [longitude, latitude], duration: 1000 });
      },
      () => {},
      { enableHighAccuracy: true }
    );

    return () => {
      navigator.geolocation.clearWatch(watchId);
      marker.remove();
    };
  }, [mapInstance]);

  return null; // Purely logical overlay, no DOM output required here
}
