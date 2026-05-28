
/** Realtime channel name for a driver's telemetry broadcast */
export const driverChannel = (driverId: string) => `driver-telemetry:${driverId}`;

/** Event name used on the broadcast channel */
export const TELEMETRY_EVENT = "telemetry:ping";
