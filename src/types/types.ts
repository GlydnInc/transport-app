/**
 * src/types/types.ts
 * GLYDN MODULE 4 — Global Safety Domain Type Contracts
 */

export interface TelemetryPacket {
  latitude: number;
  longitude: number;
  // Highlighted Update: Documenting explicit null guard logic for Lagos Island/underpass GPS dead zones
  speed: number | null; 
  timestamp: number;
  heading?: number;
  accuracy?: number;
}

export interface PanicSession {
  id: string;
  user_id: string;
  status: 'active' | 'resolved' | 'expired';
  started_at: string;
  ended_at: string | null;
  contacts_notified: string[];
}

export interface EscortSession {
  id: string;
  user_id: string;
  status: 'pending' | 'active' | 'resolved' | 'expired';
  started_at: string;
  ended_at: string | null;
  updated_at: string;
}

export interface NotificationLog {
  id: string;
  user_id: string;
  panic_id: string;
  channel: 'sms' | 'email';
  recipient: string;
  success: boolean;
  error_msg: string | null;
  created_at: string;
}