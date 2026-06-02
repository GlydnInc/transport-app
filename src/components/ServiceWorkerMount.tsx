'use client';

import { useServiceWorker } from '@/hooks/useServiceWorker';

export function ServiceWorkerMount(): null {
  useServiceWorker();
  return null;
}