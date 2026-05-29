'use client';
import { useEffect } from 'react';

console.log('🚀 use-service-worker.ts loaded');

export function useServiceWorker() {
  useEffect(() => {
    console.log('🔍 useServiceWorker hook fired');
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      requestIdleCallback(() => {
        console.log('🔍 Attempting SW registration...');
        navigator.serviceWorker.register('/sw.js')
          .then(reg => console.log('✅ SW registered:', reg.scope))
          .catch(err => console.error('❌ SW registration failed:', err));
      });
    } else {
      console.warn('⚠️ Service Workers not supported');
    }
  }, []);
}