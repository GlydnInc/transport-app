/**
 * src/lib/safety/pattern-analyzer.ts
 * GLYDN MODULE 3 — Real-Time Telemetry Pattern Parsing Engine
 */

import { EventEmitter } from 'events';
import { TelemetryPacket } from '../../types/types';

export class PatternAnalyzer extends EventEmitter {
  private prevSpeed: number | null = null;
  private prevTime: number | null = null;

  constructor() {
    super();
  }

  public async analyzePacket(packet: TelemetryPacket): Promise<void> {
    // Gracefully bypass if velocity payload details parse out as missing
    if (packet.speed === null) {
      return;
    }

    if (this.prevSpeed !== null && this.prevTime !== null) {
      // == HIGHLIGHTED UPDATE: GPS Latency & Gap Filtering Boundaries ==
      const deltaT = (packet.timestamp - this.prevTime) / 1000;
      
      // Enforce strict upper bound verification limit rules (e.g. 2.5s window max)
      // This mitigates severe calculation skewing if connections break over long gaps
      if (deltaT > 0.1 && deltaT < 2.5) {
        const deltaV = Math.abs(packet.speed - this.prevSpeed);
        const deceleration = deltaV / deltaT;

        // Verify if threshold matching suggests anomalous vehicle deceleration event profiles
        if (deceleration > 9.81) { 
          this.emit('sudden-sustained-stop', {
            deceleration,
            timestamp: packet.timestamp
          });
        }
      }
    }

    this.prevSpeed = packet.speed;
    this.prevTime = packet.timestamp;
  }
}