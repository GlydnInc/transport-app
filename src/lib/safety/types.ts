/**
 * GLYDN MODULE 2: SAFETY & SECURITY DOMAIN TYPES
 * File: lib/safety/types.ts
 */

export type ActivationScope      = 'always' | 'this_trip' | 'when_in_app';
export type EscortMode           = 'audio' | 'video' | 'instinct';
export type EscortRecordingMode  = EscortMode;
export type InstinctSensitivity  = 'low' | 'medium' | 'high';
export type SessionStatus        = 'armed' | 'recording' | 'paused' | 'uploading' | 'synced' | 'aborted';
export type UploadStatus         = 'pending' | 'uploading' | 'uploaded' | 'failed';
export type NetworkState         = 'wifi' | 'cellular' | 'offline-cached';

export type PermissionType =
  | 'location_foreground'
  | 'location_background'
  | 'microphone'
  | 'camera'
  | 'notifications'
  | 'escort_feature'
  | 'autodialer_feature'
  | 'contact_tracking_share';

export type PermissionAction = 'granted' | 'revoked' | 'denied';

export interface EscortPreferences {
  id?:                    string;
  user_id:                string;
  enabled:                boolean;
  activation_scope:       ActivationScope;
  preferred_mode:         EscortMode;
  instinct_sensitivity:   InstinctSensitivity;
  max_clip_duration_sec:  number;
  upload_on_wifi_only:    boolean;
  run_in_background:      boolean;
  noise_suppression:      boolean;
  speaker_diarization:    boolean;
  mic_permission_granted: boolean;
  cam_permission_granted: boolean;
  permission_granted_at:  string | null;
  permission_context:     string | null;
  created_at?:            string;
  updated_at?:            string;
}

export interface EscortSession {
  id:            string;
  user_id:       string;
  trip_id:       string | null;
  status:        SessionStatus;
  mode:          EscortRecordingMode;
  resolved_mode: 'audio' | 'video' | null;
  started_at:    string;
  ended_at:      string | null;
  created_at:    string;
  updated_at:    string;
}

export interface EscortClip {
  id:              string;
  session_id:      string;
  user_id:         string;
  media_type:      'audio' | 'video';
  duration_seconds: number;
  size_bytes:      number;
  storage_path:    string;
  upload_status:   UploadStatus;
  analysis_flags:  string[] | null;
  uploaded_at:     string | null;
  created_at:      string;
}

export interface EmergencyContact {
  id?:              string;
  user_id:          string;
  slot:             1 | 2 | 3;
  full_name:        string;
  phone_number:     string;
  email:            string;
  physical_address: string;
  notify_by_sms:    boolean;
  notify_by_email:  boolean;
  notify_by_call:   boolean;
  relationship?:    string;
  is_verified?:     boolean;
  verified_at?:     string | null;
  is_active?:       boolean;
}

export interface SafetyPermissionsAuditPayload {
  permission_type:  PermissionType;
  action:           PermissionAction;
  context?:         string;
  device_platform:  'web' | 'ios' | 'android';
  user_agent:       string;
  target_user_id?:  string;
}