/**
 * GLYDN MODULE 2: EMERGENCY CONTACT MANAGEMENT INTERFACE
 * File: src/lib/safety/emergency-contacts.ts
 * Thoroughly merged and hardened with Server Actions and strict slot architectures.
 */

import { createClient } from '@/lib/supabase/server';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/types/supabase';

// ─── Types & Schema Alignment ──────────────────────────────────────────────────

export type EmergencyContactRelationship =
  | 'spouse'
  | 'parent'
  | 'sibling'
  | 'child'
  | 'friend'
  | 'colleague'
  | 'other';

export type EmergencyContact = {
  id: string;
  user_id: string;
  slot: 1 | 2 | 3; // Enforces our strict 3-contact invariant constraint
  full_name: string;
  phone_number: string; // E.164 verification pattern rules
  email: string;
  physical_address: string | null;
  relationship: EmergencyContactRelationship | null;
  notify_by_sms: boolean;
  notify_by_email: boolean;
  notify_by_call: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type ContactsResult =
  | { data: EmergencyContact[]; error: null }
  | { data: null; error: string };

const E164_REGEX = /^\+[1-9]\d{1,14}$/;
const TABLE = 'emergency_contacts' as const;

// ─── Queries ──────────────────────────────────────────────────────────────────

/**
 * Fetches all emergency contacts for a given passenger from the server context.
 * Orders strictly by slot sequence (1, 2, 3) for display integrity.
 */
export async function getEmergencyContactsByPassengerId(
  passengerId: string
): Promise<ContactsResult> {
  if (!passengerId?.trim()) {
    return { data: null, error: 'Invalid passenger or user ID.' };
  }

  const supabase: SupabaseClient<Database> = createClient();

  const { data, error } = await supabase
    .from(TABLE)
    .select('*')
    .eq('user_id', passengerId.trim())
    .eq('is_active', true)
    .order('slot', { ascending: true });

  if (error) {
    return {
      data: null,
      error: error.message ?? 'Failed to resolve active emergency contact layout.',
    };
  }

  return { data: (data ?? []) as EmergencyContact[], error: null };
}

// ─── Deterministic Slot Mutations ─────────────────────────────────────────────

/**
 * Executes a deterministic upsert for an emergency contact slot.
 * Leverages RPC to bypass RLS validation and enforce strict DB-level slot uniqueness constraints.
 */
export async function upsertContactSlot(
  passengerId: string,
  contact: Omit<EmergencyContact, 'id' | 'user_id' | 'is_active' | 'created_at' | 'updated_at'>
): Promise<{ data: string | null; error: string | null }> {
  if (!passengerId?.trim()) {
    return { data: null, error: 'Authentication state validation fault: missing identifier.' };
  }

  // Application layer safety invariants before execution
  if (!E164_REGEX.test(contact.phone_number)) {
    return { data: null, error: `Phone number ${contact.phone_number} fails rigid E.164 verification pattern rules.` };
  }

  if (contact.full_name.length < 2 || contact.full_name.length > 100) {
    return { data: null, error: 'Full name invariant error: string length must be between 2 and 100 characters.' };
  }

  if (!contact.notify_by_sms && !contact.notify_by_email && !contact.notify_by_call) {
    return { data: null, error: 'Constraint violation: Minimum of one communication alert stream must be configured active.' };
  }

  if (contact.slot < 1 || contact.slot > 3) {
    return { data: null, error: 'Index bound violation: Slot assignment must translate exactly to 1, 2, or 3.' };
  }

  const supabase: SupabaseClient<Database> = createClient();

  try {
    const { data, error } = await supabase.rpc('upsert_emergency_contact', {
      p_user_id: passengerId.trim(),
      p_slot: contact.slot,
      p_full_name: contact.full_name,
      p_phone: contact.phone_number,
      p_email: contact.email,
      p_address: contact.physical_address,
      p_relationship: contact.relationship || null,
      p_notify_sms: contact.notify_by_sms,
      p_notify_email: contact.notify_by_email,
      p_notify_call: contact.notify_by_call
    });

    if (error) throw error;
    return { data: data as string, error: null };
  } catch (err: any) {
    return { data: null, error: err.message || 'Database execution fault on contact mapping pipeline.' };
  }
}

// ─── Validation & Gate Checkers ───────────────────────────────────────────────

/**
 * Checks if a passenger has completely populated all 3 mandatory contact allocations.
 * Used as a locking predicate rule before allowing any scheduling or booking actions.
 */
export async function passengerHasRequiredContacts(
  passengerId: string
): Promise<{ satisfied: boolean; count: number; error: string | null }> {
  const { data, error } = await getEmergencyContactsByPassengerId(passengerId);

  if (error) {
    return { satisfied: false, count: 0, error };
  }

  const activeCount = data?.length ?? 0;

  return {
    // Must have exactly 3 to satisfy our strict organizational transport rule
    satisfied: activeCount === 3,
    count: activeCount,
    error: null,
  };
}
