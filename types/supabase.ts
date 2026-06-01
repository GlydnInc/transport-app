// types/supabase.ts
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type BookingStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'CANCELLED'
  | 'COMPLETED'
  | 'DRIVER_ASSIGNED'
  | 'IN_TRANSIT'
  | 'DISPUTED';

// All service categories — PRIORITY added
export type ServiceCategory =
  | 'SHARE'
  | 'CHARTER'
  | 'EXPRESS'
  | 'EXECUTIVE'
  | 'TRAVEL'
  | 'PRIORITY';

export interface Database {
  public: {
    Tables: {
      bookings: {
        Row: {
          id:                   string;
          base_fare:            number;
          cancel_reason:        string | null;
          cancelled_at:         string | null;
          category:             ServiceCategory;
          created_at:           string;
          destination_address:  string;
          destination_lat:      number;
          destination_lng:      number;
          dispatch_mode:        string | null;
          distance_km:          number;
          driver_id:            string | null;
          duration_sec:         number;
          gross_escrow_kobo:    number;
          is_peak:              boolean;
          origin_address:       string;
          origin_lat:           number;
          origin_lng:           number;
          passenger_id:         string;
          payment_reference:    string | null;
          payment_status:       string | null;
          pickup_eta_sec:       number | null;
          scheduled_at:         string | null;
          status:               BookingStatus;
          surge_bps:            number;
          updated_at:           string;
          waypoints:            Json;
          // PRIORITY-specific fields
          negotiated_fare_kobo: number | null;
          priority_reason:      string | null;
          is_priority:          boolean;
        };
        Insert: Partial<Database['public']['Tables']['bookings']['Row']> & {
          base_fare:           number;
          category:            ServiceCategory;
          destination_address: string;
          destination_lat:     number;
          destination_lng:     number;
          distance_km:         number;
          duration_sec:        number;
          gross_escrow_kobo:   number;
          is_peak:             boolean;
          origin_address:      string;
          origin_lat:          number;
          origin_lng:          number;
          passenger_id:        string;
        };
        Update: Partial<Database['public']['Tables']['bookings']['Row']>;
        Relationships: [];
      };
      profiles: {
        Row: {
          id:               string;
          avatar_url:       string | null;
          bonus_balance:    number;
          created_at:       string;
          current_lat:      number | null;
          current_lng:      number | null;
          display_name:     string | null;
          email:            string;
          is_active:        boolean;
          is_driver:        boolean;
          phone_number:     string | null;
          rating:           number | null;
          role:             'passenger' | 'driver' | 'admin';
          updated_at:       string;
          wallet_balance:   number;
          // Surcharge deficit tracking
          deficit_kobo:     number;
          deficit_plan:     string | null;
          deficit_due_at:   string | null;
        };
        Insert: Partial<Database['public']['Tables']['profiles']['Row']> & {
          id:    string;
          email: string;
          role:  'passenger' | 'driver' | 'admin';
        };
        Update: Partial<Database['public']['Tables']['profiles']['Row']>;
        Relationships: [];
      };
      regional_settings: {
        Row: {
          id:           string;
          region_code:  string;
          is_peak:      boolean;
          surge_bps:    number;
          updated_at:   string;
          created_at:   string;
        };
        Insert: Partial<Database['public']['Tables']['regional_settings']['Row']>;
        Update: Partial<Database['public']['Tables']['regional_settings']['Row']>;
        Relationships: [];
      };
      disputes: {
        Row: {
          id:          string;
          booking_id:  string;
          raised_by:   string;
          reason:      string;
          status:      'OPEN' | 'RESOLVED' | 'ESCALATED';
          created_at:  string;
          updated_at:  string;
        };
        Insert: Partial<Database['public']['Tables']['disputes']['Row']>;
        Update: Partial<Database['public']['Tables']['disputes']['Row']>;
        Relationships: [];
      };
      transactions: {
        Row: {
          id:            string;
          booking_id:    string | null;
          user_id:       string;
          amount_kobo:   number;
          type:          'CREDIT' | 'DEBIT' | 'ESCROW' | 'RELEASE';
          status:        'PENDING' | 'PAID' | 'FAILED' | 'REVERSED';
          reference:     string | null;
          created_at:    string;
          updated_at:    string;
        };
        Insert: Partial<Database['public']['Tables']['transactions']['Row']>;
        Update: Partial<Database['public']['Tables']['transactions']['Row']>;
        Relationships: [];
      };
      emergency_contacts: {
        Row: {
          id:               string;
          user_id:          string;
          passenger_id:     string;
          slot:             number;
          full_name:        string;
          phone_number:     string;
          email:            string;
          physical_address: string;
          notify_by_sms:    boolean;
          notify_by_email:  boolean;
          notify_by_call:   boolean;
          relationship:     string | null;
          is_verified:      boolean;
          verified_at:      string | null;
          is_active:        boolean;
          created_at:       string;
          updated_at:       string;
        };
        Insert: Partial<Database['public']['Tables']['emergency_contacts']['Row']>;
        Update: Partial<Database['public']['Tables']['emergency_contacts']['Row']>;
        Relationships: [];
      };
      sos_escalations: {
        Row: {
          id:          string;
          user_id:     string;
          booking_id:  string | null;
          status:      'active' | 'resolved' | 'cancelled';
          lat:         number | null;
          lng:         number | null;
          created_at:  string;
          updated_at:  string;
        };
        Insert: Partial<Database['public']['Tables']['sos_escalations']['Row']>;
        Update: Partial<Database['public']['Tables']['sos_escalations']['Row']>;
        Relationships: [];
      };
      location_pings: {
        Row: {
          id:         string;
          user_id:    string;
          trip_id:    string | null;
          lat:        number;
          lng:        number;
          accuracy:   number | null;
          created_at: string;
        };
        Insert: Partial<Database['public']['Tables']['location_pings']['Row']>;
        Update: Partial<Database['public']['Tables']['location_pings']['Row']>;
        Relationships: [];
      };
      dispatch_assignments: {
        Row: {
          id:           string;
          request_id:   string;
          driver_id:    string;
          booking_id:   string;
          status:       'DISPATCHED' | 'ACCEPTED' | 'REJECTED' | 'CANCELLED';
          assigned_at:  string;
          created_at:   string;
          updated_at:   string;
        };
        Insert: Partial<Database['public']['Tables']['dispatch_assignments']['Row']>;
        Update: Partial<Database['public']['Tables']['dispatch_assignments']['Row']>;
        Relationships: [];
      };
      escort_preferences: {
        Row: {
          id:                     string;
          user_id:                string;
          enabled:                boolean;
          activation_scope:       string;
          preferred_mode:         string;
          instinct_sensitivity:   string;
          max_clip_duration_sec:  number;
          upload_on_wifi_only:    boolean;
          run_in_background:      boolean;
          noise_suppression:      boolean;
          speaker_diarization:    boolean;
          mic_permission_granted: boolean;
          cam_permission_granted: boolean;
          permission_granted_at:  string | null;
          permission_context:     string | null;
          created_at:             string;
          updated_at:             string;
        };
        Insert: Partial<Database['public']['Tables']['escort_preferences']['Row']>;
        Update: Partial<Database['public']['Tables']['escort_preferences']['Row']>;
        Relationships: [];
      };
      escort_sessions: {
        Row: {
          id:            string;
          user_id:       string;
          trip_id:       string | null;
          status:        string;
          mode:          string;
          resolved_mode: string | null;
          started_at:    string;
          ended_at:      string | null;
          created_at:    string;
          updated_at:    string;
        };
        Insert: Partial<Database['public']['Tables']['escort_sessions']['Row']>;
        Update: Partial<Database['public']['Tables']['escort_sessions']['Row']>;
        Relationships: [];
      };
      escort_clips: {
        Row: {
          id:               string;
          session_id:       string;
          user_id:          string;
          media_type:       string;
          duration_seconds: number;
          size_bytes:       number;
          storage_path:     string;
          upload_status:    string;
          analysis_flags:   string[] | null;
          uploaded_at:      string | null;
          created_at:       string;
        };
        Insert: Partial<Database['public']['Tables']['escort_clips']['Row']>;
        Update: Partial<Database['public']['Tables']['escort_clips']['Row']>;
        Relationships: [];
      };
      // Priority dispatch fleet availability tracker
      priority_fleet: {
        Row: {
          id:              string;
          vehicle_type:    'TOWING' | 'AMBULANCE' | 'TRANSIT_BUS' | 'MIDIBUS' | 'MINIBUS' | 'MICROBUS' | 'MPV' | 'SEDAN' | 'SUV';
          driver_id:       string;
          is_available:    boolean;
          current_booking: string | null;
          region_code:     string;
          is_hev:          boolean; // must always be true — enforced at insert
          created_at:      string;
          updated_at:      string;
        };
        Insert: Partial<Database['public']['Tables']['priority_fleet']['Row']>;
        Update: Partial<Database['public']['Tables']['priority_fleet']['Row']>;
        Relationships: [];
      };
    };
    Views:          {};
    Functions:      {};
    Enums:          {};
    CompositeTypes: {};
  };
}