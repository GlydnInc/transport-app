import { createBrowserClient as _create } from '@supabase/ssr';

export const createBrowserClient = () => 
  _create(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);

/** Realtime channel name for a driver's telemetry broadcast */
export const driverChannel = (driverId: string) => `driver-telemetry:${driverId}`;

/** Event name used on the broadcast channel */
export const TELEMETRY_EVENT = "telemetry:ping";
