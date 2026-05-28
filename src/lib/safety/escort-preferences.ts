/**
 * GLYDN MODULE 2: ESCORT CONFIGURATION SETTINGS INTERFACE
 * File: lib/safety/escort-preferences.ts
 */import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';import { EscortPreferences } from './types';import { transmitAuditEntry } from './permissions-audit';/**
 * Initializes default client-consent records if missing, or retrieves the active state map.
 */export async function synchronizeEscortPreferences(defaults?: Partial<EscortPreferences>): Promise<EscortPreferences> {
  const supabase = createClientComponentClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) throw new Error('Active user runtime identity required to query escort preference sets');

  const { data, error } = await supabase
    .from('escort_preferences')
    .select('*')
    .eq('user_id', user.id)
    .maybeSingle();

  if (error) throw new Error(`Query fault checking escort preference state mapping: ${error.message}`);

  if (!data) {
    const initializedRecord = {
      user_id: user.id,
      enabled: false,
      activation_scope: 'when_in_app',
      preferred_mode: 'instinct',
      instinct_sensitivity: 'medium',
      max_clip_duration_sec: 120,
      upload_on_wifi_only: true,
      run_in_background: false,
      noise_suppression: true,
      speaker_diarization: true,
      ...defaults
    };

    const { data: insertedData, error: insertError } = await supabase
      .from('escort_preferences')
      .insert(initializedRecord)
      .select('*')
      .single();

    if (insertError) throw new Error(`Failed to create default consent row boundary: ${insertError.message}`);
    return insertedData as EscortPreferences;
  }

  return data as EscortPreferences;
}/**
 * Dispatches an optimized configuration update execution path.
 * Triggers an immutable audit log entry if structural permission levels are modified.
 */export async function updateEscortPreferences(updates: Partial<EscortPreferences>): Promise<EscortPreferences> {
  const supabase = createClientComponentClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Active authorization profile required for operational updates');

  const { data: initialData } = await supabase
    .from('escort_preferences')
    .select('enabled')
    .eq('user_id', user.id)
    .single();

  const { data, error } = await supabase
    .from('escort_preferences')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('user_id', user.id)
    .select('*')
    .single();

  if (error) throw new Error(`Preference modification failed validation constraints: ${error.message}`);

  // Determine if a functional state switch occurred requiring an invariant audit write
  if (updates.enabled !== undefined && initialData?.enabled !== updates.enabled) {
    await transmitAuditEntry({
      permission_type: 'escort_feature',
      action: updates.enabled ? 'granted' : 'revoked',
      context: updates.permission_context || 'settings_mutation'
    });
  }

  return data as EscortPreferences;
}