/**
 * GLYDN MODULE 2: IMMUTABLE AUDIT ATTESTATION INTERFACE
 * File: lib/safety/permissions-audit.ts
 */import { SafetyPermissionsAuditPayload } from './types';/**
 * Forwards verified hardware tracking / configuration changes to the secure API route.
 * Explicitly evades standard user RLS contexts to preserve a tamper-proof audit trail.
 */export async function transmitAuditEntry(payload: Omit<SafetyPermissionsAuditPayload, 'device_platform' | 'user_agent'>): Promise<boolean> {
  try {
    const userAgentStr = typeof window !== 'undefined' ? window.navigator.userAgent : 'Server-Side Task Engine';
    const parsedPlatform = /iPad|iPhone|iPod/.test(userAgentStr) ? 'ios' : /Android/.test(userAgentStr) ? 'android' : 'web';

    const cleanPayload: SafetyPermissionsAuditPayload = {
      ...payload,
      device_platform: parsedPlatform,
      user_agent: userAgentStr
    };

    const response = await fetch('/api/safety/audit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(cleanPayload)
    });

    if (!response.ok) {
      const errorJson = await response.json();
      console.error(`[AUDIT_FAIL] Validation error response returned from secure route: ${errorJson.error}`);
      return false;
    }

    return true;
  } catch (error) {
    console.error('[AUDIT_EXCEPTION] Critical communication layer failure writing permission attestation block:', error);
    return false;
  }
}