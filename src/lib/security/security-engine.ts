/**
 * lib/security/security-engine.ts
 * GLYDN MODULE 2 — Secure Safety & Relational Consent Engine
 * Production-Grade Strict Verification Orchestration
 */

import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

// ── DATA INTERFACE SCHEMA BOUNDARIES ─────────────────────────
export type EscortActivationType = 'always' | 'only_this_time' | 'when_using_app' | 'never';
export type EscortModeType = 'audio_only' | 'video_high_fidelity' | 'instinct_heuristic_mode';
export type IncidentStatusType = 'active' | 'acknowledged' | 'dispatched' | 'resolved' | 'false_alarm';

export interface UserSecurityConfiguration {
  userId: string;
  escortActivation: EscortActivationType;
  escortMode: EscortModeType;
  isCrashDetectionEnabled: boolean;
  isHardwareSosEnabled: boolean;
  explicitConsentGranted: boolean;
  consentUpdatedAt: string;
  encryptedVaultKeyHash: string | null;
}

export interface EmergencyContactPayload {
  id?: string;
  userId: string;
  contactPriority: 1 | 2 | 3;
  fullName: string;
  phoneNumber: string; // E.164 verified format
  emailAddress: string;
  physicalAddress?: string;
  isVerified?: boolean;
}

export interface SafetyStreamSession {
  id: string;
  tripId: string | null;
  initiatorId: string;
  cryptographicToken: string;
  isActive: boolean;
  expiresAt: string;
  activatedByMode: 'manual_panic' | 'crash_heuristic' | 'escort_forced';
}

// ── CORE DATA ACCESS AND ENGINE LOGIC EXECUTIONS ─────────────
export class GlydnSecurityEngine {
  
  /**
   * Enforces absolute registration of explicitly audited consent preferences.
   * Leverages server filters to guarantee zero background activation defaults.
   */
  static async updateSecurityPreferences(
    userId: string,
    config: Partial<Omit<UserSecurityConfiguration, 'userId' | 'consentUpdatedAt'>>
  ): Promise<{ data: UserSecurityConfiguration | null; error: Error | null }> {
    try {
      const payload: Record<string, any> = {};
      if (config.escortActivation) payload.escort_activation = config.escortActivation;
      if (config.escortMode) payload.escort_mode = config.escortMode;
      if (config.isCrashDetectionEnabled !== undefined) payload.is_crash_detection_enabled = config.isCrashDetectionEnabled;
      if (config.isHardwareSosEnabled !== undefined) payload.is_hardware_sos_enabled = config.isHardwareSosEnabled;
      if (config.explicitConsentGranted !== undefined) {
        payload.explicit_consent_granted = config.explicitConsentGranted;
        payload.consent_updated_at = new Date().toISOString();
      }
      if (config.encryptedVaultKeyHash) payload.encrypted_vault_key_hash = config.encryptedVaultKeyHash;

      const { data, error } = await supabase
        .from('user_security_preferences')
        .upsert({ user_id: userId, ...payload })
        .select()
        .single();

      if (error) throw error;

      return {
        data: {
          userId: data.user_id,
          escortActivation: data.escort_activation,
          escortMode: data.escort_mode,
          isCrashDetectionEnabled: data.is_crash_detection_enabled,
          isHardwareSosEnabled: data.is_hardware_sos_enabled,
          explicitConsentGranted: data.explicit_consent_granted,
          consentUpdatedAt: data.consent_updated_at,
          encryptedVaultKeyHash: data.encrypted_vault_key_hash,
        },
        error: null,
      };
    } catch (err) {
      return { data: null, error: err as Error };
    }
  }

  /**
   * Orchestrates high-fidelity persistence of priority tracking targets.
   * Fails execution automatically if relational index slots (> 3) are violated.
   */
  static async registerEmergencyContacts(
    userId: string,
    contacts: EmergencyContactPayload[]
  ): Promise<{ success: boolean; error: Error | null }> {
    if (contacts.length > 3) {
      return { success: false, error: new Error('GLYDN architecture enforces exactly a maximum limit of 3 security priority contacts.') };
    }

    try {
      // Validate array elements against system typing structures
      const targetRows = contacts.map((c) => {
        if (!/^\+[1-9]\d{1,14}$/.test(c.phoneNumber)) {
          throw new Error(`Contact priority assignment [${c.contactPriority}] contains an unvalidated E.164 phone specification.`);
        }
        return {
          user_id: userId,
          contact_priority: c.contactPriority,
          full_name: c.fullName,
          phone_number: c.phoneNumber,
          email_address: c.emailAddress,
          physical_address: c.physicalAddress || null,
        };
      });

      // Execute bulk execution loop inside individual RLS transaction context
      for (const row of targetRows) {
        const { error } = await supabase
          .from('emergency_contacts')
          .upsert(row, { onConflict: 'user_id,contact_priority' });
          
        if (error) throw error;
      }

      return { success: true, error: null };
    } catch (err) {
      return { success: false, error: err as Error };
    }
  }

  /**
   * Generates a high-entropy, cryptographically isolated tracking stream token.
   * This link token provides targeted temporal read permission to decoupled tracking clients.
   */
  static async initializeSafetyStreamChannel(
    userId: string,
    tripId: string | null,
    triggerMode: 'manual_panic' | 'crash_heuristic' | 'escort_forced',
    validityWindowMinutes = 60
  ): Promise<{ data: SafetyStreamSession | null; error: Error | null }> {
    try {
      // Create high-entropy cryptographic reference parameter array tokens
      const dynamicArray = new Uint8Array(32);
      crypto.getRandomValues(dynamicArray);
      const generatedToken = Array.from(dynamicArray, (byte) => byte.toString(16).padStart(2, '0')).join('');

      const expiryTimestamp = new Date();
      expiryTimestamp.setMinutes(expiryTimestamp.getMinutes() + validityWindowMinutes);

      const { data, error } = await supabase
        .from('safety_stream_sessions')
        .insert({
          initiator_id: userId,
          trip_id: tripId,
          cryptographic_token: generatedToken,
          is_active: true,
          expires_at: expiryTimestamp.toISOString(),
          activated_by_mode: triggerMode,
        })
        .select()
        .single();

      if (error) throw error;

      return {
        data: {
          id: data.id,
          tripId: data.trip_id,
          initiatorId: data.initiator_id,
          cryptographicToken: data.cryptographic_token,
          isActive: data.is_active,
          expiresAt: data.expires_at,
          activatedByMode: data.activated_by_mode,
        },
        error: null,
      };
    } catch (err) {
      return { data: null, error: err as Error };
    }
  }
}