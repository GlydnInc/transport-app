/**
 * GLYDN MODULE 2: ESCORT CONFIGURATION SETTINGS INTERFACE
 * File: lib/safety/escort-preferences.ts
 */

import { createBrowserClient } from '@supabase/ssr';
import type { EscortPreferences } from './types';
import { transmitAuditEntry } from './permissions-audit';

// Untyped browser client — @/types/supabase does not exist in this project.
// All table access uses the client directly; no Database generic.
function getSupabase() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}

/**
 * Initializes default client-consent records if missing, or retrieves the active state map.
 */
export async function synchronizeEscortPreferences(
  defaults?: Partial<EscortPreferences>,
): Promise<EscortPreferences> {
  const supabase = getSupabase();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) throw new Error('Active user runtime identity required to query escort preference sets');

  const { data, error } = await (supabase as any)
    .from('escort_preferences')
    .select('*')
    .eq('user_id', user.id)
    .maybeSingle();

  if (error) throw new Error(`Query fault checking escort preference state mapping: ${error.message}`);

  if (!data) {
    const initializedRecord = {
      user_id:               user.id,
      enabled:               false,
      activation_scope:      'when_in_app',
      preferred_mode:        'instinct',
      instinct_sensitivity:  'medium',
      max_clip_duration_sec: 120,
      upload_on_wifi_only:   true,
      run_in_background:     false,
      noise_suppression:     true,
      speaker_diarization:   true,
      ...defaults,
    };

    const { data: insertedData, error: insertError } = await (supabase as any)
      .from('escort_preferences')
      .insert(initializedRecord)
      .select('*')
      .single();

    if (insertError) throw new Error(`Failed to create default consent row boundary: ${insertError.message}`);
    return insertedData as EscortPreferences;
  }

  return data as EscortPreferences;
}

/**
 * Dispatches an optimized configuration update execution path.
 * Triggers an immutable audit log entry if structural permission levels are modified.
 */
export async function updateEscortPreferences(
  updates: Partial<EscortPreferences>,
): Promise<EscortPreferences> {
  const supabase = getSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Active authorization profile required for operational updates');

  const { data: initialData } = await (supabase as any)
    .from('escort_preferences')
    .select('enabled')
    .eq('user_id', user.id)
    .single();

  const { data, error } = await (supabase as any)
    .from('escort_preferences')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('user_id', user.id)
    .select('*')
    .single();

  if (error) throw new Error(`Preference modification failed validation constraints: ${error.message}`);

  // Audit write if functional enabled/disabled state switched
  if (updates.enabled !== undefined && initialData?.enabled !== updates.enabled) {
    await transmitAuditEntry({
      permission_type: 'escort_feature',
      action:          updates.enabled ? 'granted' : 'revoked',
      context:         (updates as any).permission_context || 'settings_mutation',
    });
  }

  return data as EscortPreferences;
}