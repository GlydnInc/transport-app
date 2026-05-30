/**
 * src/app/api/safety/escort/preferences/route.ts
 * GLYDN MODULE 3 — Escort Preferences API
 */

import { NextRequest, NextResponse } from 'next/server';
import { createRouteHandlerClient }  from '@supabase/auth-helpers-nextjs';
import { cookies }                   from 'next/headers';
import type { EscortPreferences }    from '@/lib/safety/types';

export async function GET(): Promise<NextResponse> {
  const supabase = createRouteHandlerClient({ cookies });
  const { data: { user }, error: authErr } = await supabase.auth.getUser();
  if (authErr || !user) return NextResponse.json({ error: 'Unauthorized context boundary' }, { status: 401 });

  const { data, error } = await supabase
    .from('escort_preferences')
    .select('*')
    .eq('user_id', user.id)
    .single();

  // == MODIFICATION: CODE 1 GRACEFUL INITIALIZATION NULL INTERCEPTION CONTRACT ==
  if (error && error.code !== 'PGRST116') {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const mappedPrefs: EscortPreferences | null = data ? {
    id:                    data.id,
    user_id:               data.user_id,
    enabled:               data.enabled,
    activation_scope:      data.activation_scope,
    preferred_mode:        data.preferred_mode,
    instinct_sensitivity:  data.instinct_sensitivity,
    max_clip_duration_sec: data.max_clip_duration_sec,
    upload_on_wifi_only:   data.upload_on_wifi_only,
    run_in_background:     data.run_in_background,
    noise_suppression:      data.noise_suppression,
    speaker_diarization:    data.speaker_diarization,
    mic_permission_granted: data.mic_permission_granted,
    cam_permission_granted: data.cam_permission_granted,
    permission_granted_at:  data.permission_granted_at,
    permission_context:     data.permission_context,
    created_at:             data.created_at,
    updated_at:             data.updated_at
  } : null;

  return NextResponse.json({ prefs: mappedPrefs });
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  const supabase = createRouteHandlerClient({ cookies });
  const { data: { user }, error: authErr } = await supabase.auth.getUser();
  if (authErr || !user) return NextResponse.json({ error: 'Unauthorized context boundary' }, { status: 401 });

  // == MODIFICATION: STRICT PAYLOAD WRAPPER FROM CODE 2 ==
  let body: Partial<EscortPreferences> & Record<string, any>;
  try { body = await req.json(); }
  catch { return NextResponse.json({ error: 'Malformed JSON payload sequence' }, { status: 400 }); }

  // == MODIFICATION: SECURE DYNAMIC FILTER UPDATE LEDGER FROM CODE 2 ==
  const dbUpdates: Record<string, any> = {};
  if (body.enabled !== undefined)               dbUpdates.enabled                = body.enabled;
  if (body.activationScope !== undefined)       dbUpdates.activation_scope      = body.activationScope;
  if (body.preferredMode !== undefined)         dbUpdates.preferred_mode        = body.preferredMode;
  if (body.instinctSensitivity !== undefined)   dbUpdates.instinct_sensitivity  = body.instinctSensitivity;
  if (body.maxClipDurationSec !== undefined)    dbUpdates.max_clip_duration_sec = body.maxClipDurationSec;
  if (body.uploadOnWifiOnly !== undefined)      dbUpdates.upload_on_wifi_only   = body.uploadOnWifiOnly;
  if (body.runInBackground !== undefined)       dbUpdates.run_in_background     = body.runInBackground;
  if (body.noiseSuppression !== undefined)      dbUpdates.noise_suppression      = body.noiseSuppression;
  if (body.speakerDiarization !== undefined)    dbUpdates.speaker_diarization    = body.speakerDiarization;
  if (body.micPermissionGranted !== undefined)  dbUpdates.mic_permission_granted = body.micPermissionGranted;
  if (body.camPermissionGranted !== undefined)  dbUpdates.cam_permission_granted = body.camPermissionGranted;
  if (body.permissionGrantedAt !== undefined)   dbUpdates.permission_granted_at  = body.permissionGrantedAt;
  if (body.permissionContext !== undefined)     dbUpdates.permission_context     = body.permissionContext;

  dbUpdates.updated_at = new Date().toISOString();

  const { data, error } = await supabase
    .from('escort_preferences')
    .update(dbUpdates)
    .eq('user_id', user.id)
    .select('*')
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // == MODIFICATION: DATABASE-VERIFIED PAYLOAD MAPPING FROM CODE 2 ==
  // Snake_case EscortPreferences contract fulfilled; camelCase aliases spread alongside for frontend consumption
  const mappedResult: EscortPreferences & Record<string, any> = {
    // --- EscortPreferences required snake_case keys ---
    id:                    data.id,
    user_id:               data.user_id,
    enabled:               data.enabled,
    activation_scope:      data.activation_scope,
    preferred_mode:        data.preferred_mode,
    instinct_sensitivity:  data.instinct_sensitivity,
    max_clip_duration_sec: data.max_clip_duration_sec,
    upload_on_wifi_only:   data.upload_on_wifi_only,
    run_in_background:     data.run_in_background,
    noise_suppression:      data.noise_suppression,
    speaker_diarization:    data.speaker_diarization,
    mic_permission_granted: data.mic_permission_granted,
    cam_permission_granted: data.cam_permission_granted,
    permission_granted_at:  data.permission_granted_at,
    permission_context:     data.permission_context,
    created_at:             data.created_at,
    updated_at:             data.updated_at,
    // --- camelCase aliases for frontend client consumers ---
    userId:                data.user_id,
    activationScope:       data.activation_scope,
    preferredMode:         data.preferred_mode,
    instinctSensitivity:   data.instinct_sensitivity,
    maxClipDurationSec:    data.max_clip_duration_sec,
    uploadOnWifiOnly:      data.upload_on_wifi_only,
    runInBackground:       data.run_in_background,
    noiseSuppression:      data.noise_suppression,
    speakerDiarization:    data.speaker_diarization,
    micPermissionGranted:  data.mic_permission_granted,
    camPermissionGranted:  data.cam_permission_granted,
    permissionGrantedAt:   data.permission_granted_at,
    permissionContext:     data.permission_context,
    createdAt:             data.created_at,
    updatedAt:             data.updated_at,
  };

  return NextResponse.json({ prefs: mappedResult });
}
