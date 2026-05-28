/**
 * 1D Kalman filter for GPS coordinate smoothing.
 * Applied independently to lat/lng/accuracy/speed/heading.
 */
export class KalmanFilter {
  private Q: number; // process noise
  private R: number; // measurement noise
  private P: number; // estimation error covariance
  private x: number; // state estimate
  private initialized = false;

  constructor(Q = 0.0001, R = 0.01) {
    this.Q = Q;
    this.R = R;
    this.P = 1;
    this.x = 0;
  }

  filter(measurement: number): number {
    if (!this.initialized) {
      this.x = measurement;
      this.initialized = true;
      return measurement;
    }
    this.P = this.P + this.Q;
    const K = this.P / (this.P + this.R);
    this.x = this.x + K * (measurement - this.x);
    this.P = (1 - K) * this.P;
    return this.x;
  }

  reset() {
    this.initialized = false;
    this.P = 1;
    this.x = 0;
  }
}

export interface GeoTelemetry {
  lat: number;
  lng: number;
  accuracy: number;
  speed: number | null;
  heading: number | null;
  altitude: number | null;
  timestamp: number;
  driverId: string;
  tripId: string | null;
}

export interface SmoothedTelemetry extends GeoTelemetry {
  rawLat: number;
  rawLng: number;
}

export class GeodesicEngine {
  private latFilter = new KalmanFilter(0.00001, 0.0001);
  private lngFilter = new KalmanFilter(0.00001, 0.0001);
  private speedFilter = new KalmanFilter(0.01, 0.1);
  private headingFilter = new KalmanFilter(0.1, 1.0);

  smooth(pos: GeolocationPosition, meta: { driverId: string; tripId: string | null }): SmoothedTelemetry {
    const rawLat = pos.coords.latitude;
    const rawLng = pos.coords.longitude;

    return {
      lat: this.latFilter.filter(rawLat),
      lng: this.lngFilter.filter(rawLng),
      accuracy: pos.coords.accuracy,
      speed: pos.coords.speed != null ? this.speedFilter.filter(pos.coords.speed) : null,
      heading: pos.coords.heading != null ? this.headingFilter.filter(pos.coords.heading) : null,
      altitude: pos.coords.altitude,
      timestamp: pos.timestamp,
      driverId: meta.driverId,
      tripId: meta.tripId,
      rawLat,
      rawLng,
    };
  }

  reset() {
    this.latFilter.reset();
    this.lngFilter.reset();
    this.speedFilter.reset();
    this.headingFilter.reset();
  }

  /** Haversine distance in meters */
  static distanceMeters(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
    const R = 6371000;
    const dLat = ((b.lat - a.lat) * Math.PI) / 180;
    const dLng = ((b.lng - a.lng) * Math.PI) / 180;
    const sinDLat = Math.sin(dLat / 2);
    const sinDLng = Math.sin(dLng / 2);
    const chord =
      sinDLat * sinDLat +
      Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * sinDLng * sinDLng;
    return R * 2 * Math.atan2(Math.sqrt(chord), Math.sqrt(1 - chord));
  }
}
