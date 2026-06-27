export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      admin_audit_log: {
        Row: {
          action: string
          admin_id: string
          after_state: Json | null
          before_state: Json | null
          created_at: string
          id: string
          target_id: string | null
          target_table: string | null
        }
        Insert: {
          action: string
          admin_id: string
          after_state?: Json | null
          before_state?: Json | null
          created_at?: string
          id?: string
          target_id?: string | null
          target_table?: string | null
        }
        Update: {
          action?: string
          admin_id?: string
          after_state?: Json | null
          before_state?: Json | null
          created_at?: string
          id?: string
          target_id?: string | null
          target_table?: string | null
        }
        Relationships: []
      }
      booking_waitlists: {
        Row: {
          created_at: string
          cruiser_id: string
          id: string
          max_fare_kobo: number | null
          notified_at: string | null
          offer_booking_id: string | null
          offer_expires_at: string | null
          preferred_cabin_class: string | null
          preferred_date: string
          preferred_time_from: string | null
          preferred_time_to: string | null
          route_destination_label: string
          route_origin_label: string
          status: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          cruiser_id: string
          id?: string
          max_fare_kobo?: number | null
          notified_at?: string | null
          offer_booking_id?: string | null
          offer_expires_at?: string | null
          preferred_cabin_class?: string | null
          preferred_date: string
          preferred_time_from?: string | null
          preferred_time_to?: string | null
          route_destination_label: string
          route_origin_label: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          cruiser_id?: string
          id?: string
          max_fare_kobo?: number | null
          notified_at?: string | null
          offer_booking_id?: string | null
          offer_expires_at?: string | null
          preferred_cabin_class?: string | null
          preferred_date?: string
          preferred_time_from?: string | null
          preferred_time_to?: string | null
          route_destination_label?: string
          route_origin_label?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "booking_waitlists_offer_booking_id_fkey"
            columns: ["offer_booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "booking_waitlists_passenger_id_fkey"
            columns: ["cruiser_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      bookings: {
        Row: {
          actual_distance_m: number | null
          actual_duration_s: number | null
          advance_hours_at_booking: number | null
          base_fare_pence: number
          booking_window_closes_at: string | null
          cabin_class: string | null
          calendar_surge_multiplier: number | null
          cancellation_fee_kobo: number | null
          cancellation_reason: string | null
          cancellation_tier: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          category: Database["public"]["Enums"]["booking_category"]
          combined_surge_multiplier: number | null
          created_at: string
          cruiser_id: string | null
          currency: Database["public"]["Enums"]["currency_code"]
          deficit_kobo: number | null
          departure_clearance_granted_at: string | null
          destination_label: string
          destination_lat: number
          destination_lng: number
          discount_pence: number
          dropoff_at: string | null
          early_bird_discount_pct: number | null
          estimated_distance_m: number | null
          estimated_duration_s: number | null
          id: string
          loyalty_points_earned: number
          max_seats: number
          negotiated_fare_kobo: number | null
          notes: string | null
          operator_checked_in_at: string | null
          operator_id: string | null
          origin_label: string
          origin_lat: number
          origin_lng: number
          cruiser_checked_in_at: string | null
          passenger_checked_in_at: string | null
          penalty_pct: number | null
          pickup_at: string | null
          platform_fee_pence: number
          polyline: string | null
          prebooking_surge_multiplier: number | null
          promo_code: string | null
          recovery_of_booking_id: string | null
          recovery_window_closes_at: string | null
          refund_kobo: number | null
          region_code: string
          reminder_24h_sent: boolean
          reminder_2h_sent: boolean
          ride_class: Database["public"]["Enums"]["ride_class"]
          route_category: string | null
          scheduled_departure_at: string | null
          scheduled_pickup_at: string | null
          seat_count: number
          service_tier: string | null
          status: Database["public"]["Enums"]["booking_status"]
          surge_capped: boolean | null
          surge_multiplier: number
          surge_tier: string | null
          total_fare_pence: number
          traffic_telemetry_kobo: number | null
          trip_type: Database["public"]["Enums"]["trip_type"]
          updated_at: string
          vehicle_subclass: string | null
          was_surged_at_booking: boolean | null
          waypoints: Json
        }
        Insert: {
          actual_distance_m?: number | null
          actual_duration_s?: number | null
          advance_hours_at_booking?: number | null
          base_fare_pence: number
          booking_window_closes_at?: string | null
          cabin_class?: string | null
          calendar_surge_multiplier?: number | null
          cancellation_fee_kobo?: number | null
          cancellation_reason?: string | null
          cancellation_tier?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          category: Database["public"]["Enums"]["booking_category"]
          combined_surge_multiplier?: number | null
          created_at?: string
          cruiser_id?: string | null
          currency?: Database["public"]["Enums"]["currency_code"]
          deficit_kobo?: number | null
          departure_clearance_granted_at?: string | null
          destination_label: string
          destination_lat: number
          destination_lng: number
          discount_pence?: number
          dropoff_at?: string | null
          early_bird_discount_pct?: number | null
          estimated_distance_m?: number | null
          estimated_duration_s?: number | null
          id?: string
          loyalty_points_earned?: number
          max_seats?: number
          negotiated_fare_kobo?: number | null
          notes?: string | null
          operator_checked_in_at?: string | null
          operator_id?: string | null
          origin_label: string
          origin_lat: number
          origin_lng: number
          cruiser_checked_in_at?: string | null
          passenger_checked_in_at?: string | null
          penalty_pct?: number | null
          pickup_at?: string | null
          platform_fee_pence?: number
          polyline?: string | null
          prebooking_surge_multiplier?: number | null
          promo_code?: string | null
          recovery_of_booking_id?: string | null
          recovery_window_closes_at?: string | null
          refund_kobo?: number | null
          region_code?: string
          reminder_24h_sent?: boolean
          reminder_2h_sent?: boolean
          ride_class: Database["public"]["Enums"]["ride_class"]
          route_category?: string | null
          scheduled_departure_at?: string | null
          scheduled_pickup_at?: string | null
          seat_count?: number
          service_tier?: string | null
          status?: Database["public"]["Enums"]["booking_status"]
          surge_capped?: boolean | null
          surge_multiplier?: number
          surge_tier?: string | null
          total_fare_pence: number
          traffic_telemetry_kobo?: number | null
          trip_type: Database["public"]["Enums"]["trip_type"]
          updated_at?: string
          vehicle_subclass?: string | null
          was_surged_at_booking?: boolean | null
          waypoints?: Json
        }
        Update: {
          actual_distance_m?: number | null
          actual_duration_s?: number | null
          advance_hours_at_booking?: number | null
          base_fare_pence?: number
          booking_window_closes_at?: string | null
          cabin_class?: string | null
          calendar_surge_multiplier?: number | null
          cancellation_fee_kobo?: number | null
          cancellation_reason?: string | null
          cancellation_tier?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          category?: Database["public"]["Enums"]["booking_category"]
          combined_surge_multiplier?: number | null
          created_at?: string
          cruiser_id?: string | null
          currency?: Database["public"]["Enums"]["currency_code"]
          deficit_kobo?: number | null
          departure_clearance_granted_at?: string | null
          destination_label?: string
          destination_lat?: number
          destination_lng?: number
          discount_pence?: number
          dropoff_at?: string | null
          early_bird_discount_pct?: number | null
          estimated_distance_m?: number | null
          estimated_duration_s?: number | null
          id?: string
          loyalty_points_earned?: number
          max_seats?: number
          negotiated_fare_kobo?: number | null
          notes?: string | null
          operator_checked_in_at?: string | null
          operator_id?: string | null
          origin_label?: string
          origin_lat?: number
          origin_lng?: number
          cruiser_checked_in_at?: string | null
          passenger_checked_in_at?: string | null
          penalty_pct?: number | null
          pickup_at?: string | null
          platform_fee_pence?: number
          polyline?: string | null
          prebooking_surge_multiplier?: number | null
          promo_code?: string | null
          recovery_of_booking_id?: string | null
          recovery_window_closes_at?: string | null
          refund_kobo?: number | null
          region_code?: string
          reminder_24h_sent?: boolean
          reminder_2h_sent?: boolean
          ride_class?: Database["public"]["Enums"]["ride_class"]
          route_category?: string | null
          scheduled_departure_at?: string | null
          scheduled_pickup_at?: string | null
          seat_count?: number
          service_tier?: string | null
          status?: Database["public"]["Enums"]["booking_status"]
          surge_capped?: boolean | null
          surge_multiplier?: number
          surge_tier?: string | null
          total_fare_pence?: number
          traffic_telemetry_kobo?: number | null
          trip_type?: Database["public"]["Enums"]["trip_type"]
          updated_at?: string
          vehicle_subclass?: string | null
          was_surged_at_booking?: boolean | null
          waypoints?: Json
        }
        Relationships: [
          {
            foreignKeyName: "bookings_operator_id_fkey"
            columns: ["operator_id"]
            isOneToOne: false
            referencedRelation: "driver_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_recovery_of_booking_id_fkey"
            columns: ["recovery_of_booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_bookings_cancelled_by"
            columns: ["cancelled_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_bookings_region"
            columns: ["region_code"]
            isOneToOne: false
            referencedRelation: "regional_settings"
            referencedColumns: ["region_code"]
          },
        ]
      }
      canonical_route_schedules: {
        Row: {
          cabin_class: string | null
          created_at: string
          days_of_week: number[]
          departure_time: string
          id: string
          is_active: boolean
          route_id: string
          updated_at: string
        }
        Insert: {
          cabin_class?: string | null
          created_at?: string
          days_of_week: number[]
          departure_time: string
          id?: string
          is_active?: boolean
          route_id: string
          updated_at?: string
        }
        Update: {
          cabin_class?: string | null
          created_at?: string
          days_of_week?: number[]
          departure_time?: string
          id?: string
          is_active?: boolean
          route_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "canonical_route_schedules_route_id_fkey"
            columns: ["route_id"]
            isOneToOne: false
            referencedRelation: "canonical_routes"
            referencedColumns: ["id"]
          },
        ]
      }
      canonical_routes: {
        Row: {
          base_duration_minutes: number | null
          created_at: string
          destination_label: string
          destination_lat: number
          destination_lng: number
          distance_km: number | null
          id: string
          is_active: boolean
          origin_label: string
          origin_lat: number
          origin_lng: number
          region_code: string | null
          route_code: string
          updated_at: string
          waypoints: Json | null
        }
        Insert: {
          base_duration_minutes?: number | null
          created_at?: string
          destination_label: string
          destination_lat: number
          destination_lng: number
          distance_km?: number | null
          id?: string
          is_active?: boolean
          origin_label: string
          origin_lat: number
          origin_lng: number
          region_code?: string | null
          route_code: string
          updated_at?: string
          waypoints?: Json | null
        }
        Update: {
          base_duration_minutes?: number | null
          created_at?: string
          destination_label?: string
          destination_lat?: number
          destination_lng?: number
          distance_km?: number | null
          id?: string
          is_active?: boolean
          origin_label?: string
          origin_lat?: number
          origin_lng?: number
          region_code?: string | null
          route_code?: string
          updated_at?: string
          waypoints?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "canonical_routes_region_code_fkey"
            columns: ["region_code"]
            isOneToOne: false
            referencedRelation: "regional_settings"
            referencedColumns: ["region_code"]
          },
        ]
      }
      cliqque_cruise_requests: {
        Row: {
          acceptance_deadline: string
          acceptance_window_hrs: number
          bill_split: Database["public"]["Enums"]["cliqque_bill_split"]
          booking_id: string | null
          combined_group_ids: string[] | null
          created_at: string
          destination_label: string
          destination_lat: number
          destination_lng: number
          group_id: string
          id: string
          initiator_id: string
          initiator_share_kobo: number
          loyalty_points_awarded: number
          origin_label: string
          origin_lat: number
          origin_lng: number
          per_member_share_kobo: number
          scheduled_pickup_at: string
          seat_count: number
          status: Database["public"]["Enums"]["cliqque_cruise_status"]
          total_fare_pence: number
          updated_at: string
          vehicle_class: Database["public"]["Enums"]["cliqque_vehicle_class"]
        }
        Insert: {
          acceptance_deadline: string
          acceptance_window_hrs: number
          bill_split?: Database["public"]["Enums"]["cliqque_bill_split"]
          booking_id?: string | null
          combined_group_ids?: string[] | null
          created_at?: string
          destination_label: string
          destination_lat: number
          destination_lng: number
          group_id: string
          id?: string
          initiator_id: string
          initiator_share_kobo?: number
          loyalty_points_awarded?: number
          origin_label: string
          origin_lat: number
          origin_lng: number
          per_member_share_kobo?: number
          scheduled_pickup_at: string
          seat_count: number
          status?: Database["public"]["Enums"]["cliqque_cruise_status"]
          total_fare_pence?: number
          updated_at?: string
          vehicle_class: Database["public"]["Enums"]["cliqque_vehicle_class"]
        }
        Update: {
          acceptance_deadline?: string
          acceptance_window_hrs?: number
          bill_split?: Database["public"]["Enums"]["cliqque_bill_split"]
          booking_id?: string | null
          combined_group_ids?: string[] | null
          created_at?: string
          destination_label?: string
          destination_lat?: number
          destination_lng?: number
          group_id?: string
          id?: string
          initiator_id?: string
          initiator_share_kobo?: number
          loyalty_points_awarded?: number
          origin_label?: string
          origin_lat?: number
          origin_lng?: number
          per_member_share_kobo?: number
          scheduled_pickup_at?: string
          seat_count?: number
          status?: Database["public"]["Enums"]["cliqque_cruise_status"]
          total_fare_pence?: number
          updated_at?: string
          vehicle_class?: Database["public"]["Enums"]["cliqque_vehicle_class"]
        }
        Relationships: [
          {
            foreignKeyName: "cliqque_cruise_requests_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cliqque_cruise_requests_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "cliqque_groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cliqque_cruise_requests_initiator_id_fkey"
            columns: ["initiator_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      cliqque_groups: {
        Row: {
          combined_group_ids: string[] | null
          created_at: string
          expires_at: string
          founder_id: string
          id: string
          is_active: boolean
          max_members: number
          min_tier: Database["public"]["Enums"]["cliqque_tier"]
          name: string
          renewed_at: string | null
          tag: string
          vehicle_class: Database["public"]["Enums"]["cliqque_vehicle_class"]
        }
        Insert: {
          combined_group_ids?: string[] | null
          created_at?: string
          expires_at?: string
          founder_id: string
          id?: string
          is_active?: boolean
          max_members?: number
          min_tier?: Database["public"]["Enums"]["cliqque_tier"]
          name: string
          renewed_at?: string | null
          tag: string
          vehicle_class?: Database["public"]["Enums"]["cliqque_vehicle_class"]
        }
        Update: {
          combined_group_ids?: string[] | null
          created_at?: string
          expires_at?: string
          founder_id?: string
          id?: string
          is_active?: boolean
          max_members?: number
          min_tier?: Database["public"]["Enums"]["cliqque_tier"]
          name?: string
          renewed_at?: string | null
          tag?: string
          vehicle_class?: Database["public"]["Enums"]["cliqque_vehicle_class"]
        }
        Relationships: [
          {
            foreignKeyName: "cliqque_groups_founder_id_fkey"
            columns: ["founder_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      cliqque_invitations: {
        Row: {
          created_at: string
          expires_at: string
          group_id: string
          id: string
          invited_by: string
          invitee_id: string
          responded_at: string | null
          status: Database["public"]["Enums"]["cliqque_invite_status"]
        }
        Insert: {
          created_at?: string
          expires_at: string
          group_id: string
          id?: string
          invited_by: string
          invitee_id: string
          responded_at?: string | null
          status?: Database["public"]["Enums"]["cliqque_invite_status"]
        }
        Update: {
          created_at?: string
          expires_at?: string
          group_id?: string
          id?: string
          invited_by?: string
          invitee_id?: string
          responded_at?: string | null
          status?: Database["public"]["Enums"]["cliqque_invite_status"]
        }
        Relationships: [
          {
            foreignKeyName: "cliqque_invitations_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "cliqque_groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cliqque_invitations_invited_by_fkey"
            columns: ["invited_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cliqque_invitations_invitee_id_fkey"
            columns: ["invitee_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      cliqque_members: {
        Row: {
          group_id: string
          id: string
          is_active: boolean
          joined_at: string
          revoke_reason: string | null
          revoked_at: string | null
          strike_count: number
          tier_at_join: Database["public"]["Enums"]["cliqque_tier"]
          user_id: string
        }
        Insert: {
          group_id: string
          id?: string
          is_active?: boolean
          joined_at?: string
          revoke_reason?: string | null
          revoked_at?: string | null
          strike_count?: number
          tier_at_join: Database["public"]["Enums"]["cliqque_tier"]
          user_id: string
        }
        Update: {
          group_id?: string
          id?: string
          is_active?: boolean
          joined_at?: string
          revoke_reason?: string | null
          revoked_at?: string | null
          strike_count?: number
          tier_at_join?: Database["public"]["Enums"]["cliqque_tier"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cliqque_members_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "cliqque_groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cliqque_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      cliqque_memories: {
        Row: {
          caption: string | null
          created_at: string
          group_id: string
          id: string
          media_urls: string[] | null
          posted_by: string
          request_id: string | null
        }
        Insert: {
          caption?: string | null
          created_at?: string
          group_id: string
          id?: string
          media_urls?: string[] | null
          posted_by: string
          request_id?: string | null
        }
        Update: {
          caption?: string | null
          created_at?: string
          group_id?: string
          id?: string
          media_urls?: string[] | null
          posted_by?: string
          request_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cliqque_memories_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "cliqque_groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cliqque_memories_posted_by_fkey"
            columns: ["posted_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cliqque_memories_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "cliqque_cruise_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      cliqque_seat_assignments: {
        Row: {
          accepted_at: string | null
          cabin_label: string
          expires_at: string
          id: string
          member_id: string
          request_id: string
          share_kobo: number
          status: Database["public"]["Enums"]["cliqque_invite_status"]
        }
        Insert: {
          accepted_at?: string | null
          cabin_label: string
          expires_at: string
          id?: string
          member_id: string
          request_id: string
          share_kobo?: number
          status?: Database["public"]["Enums"]["cliqque_invite_status"]
        }
        Update: {
          accepted_at?: string | null
          cabin_label?: string
          expires_at?: string
          id?: string
          member_id?: string
          request_id?: string
          share_kobo?: number
          status?: Database["public"]["Enums"]["cliqque_invite_status"]
        }
        Relationships: [
          {
            foreignKeyName: "cliqque_seat_assignments_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cliqque_seat_assignments_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "cliqque_cruise_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      cliqque_strikes: {
        Row: {
          group_id: string
          id: string
          issued_at: string
          issued_by: string | null
          member_id: string
          note: string | null
          reason: Database["public"]["Enums"]["cliqque_strike_reason"]
        }
        Insert: {
          group_id: string
          id?: string
          issued_at?: string
          issued_by?: string | null
          member_id: string
          note?: string | null
          reason: Database["public"]["Enums"]["cliqque_strike_reason"]
        }
        Update: {
          group_id?: string
          id?: string
          issued_at?: string
          issued_by?: string | null
          member_id?: string
          note?: string | null
          reason?: Database["public"]["Enums"]["cliqque_strike_reason"]
        }
        Relationships: [
          {
            foreignKeyName: "cliqque_strikes_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "cliqque_groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cliqque_strikes_issued_by_fkey"
            columns: ["issued_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cliqque_strikes_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "cliqque_members"
            referencedColumns: ["id"]
          },
        ]
      }
      clique_communities: {
        Row: {
          avatar_url: string | null
          created_at: string
          creator_id: string
          description: string | null
          id: string
          is_invite_only: boolean
          max_members: number
          member_count: number
          name: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          creator_id: string
          description?: string | null
          id?: string
          is_invite_only?: boolean
          max_members?: number
          member_count?: number
          name: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          creator_id?: string
          description?: string | null
          id?: string
          is_invite_only?: boolean
          max_members?: number
          member_count?: number
          name?: string
        }
        Relationships: []
      }
      clique_community_members: {
        Row: {
          community_id: string
          invited_by: string | null
          joined_at: string
          role: string
          user_id: string
        }
        Insert: {
          community_id: string
          invited_by?: string | null
          joined_at?: string
          role?: string
          user_id: string
        }
        Update: {
          community_id?: string
          invited_by?: string | null
          joined_at?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "clique_community_members_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "clique_communities"
            referencedColumns: ["id"]
          },
        ]
      }
      clique_follows: {
        Row: {
          created_at: string
          follower_id: string
          following_id: string
        }
        Insert: {
          created_at?: string
          follower_id: string
          following_id: string
        }
        Update: {
          created_at?: string
          follower_id?: string
          following_id?: string
        }
        Relationships: []
      }
      clique_messages: {
        Row: {
          content: string
          created_at: string
          id: string
          is_deleted_by_recipient: boolean
          is_deleted_by_sender: boolean
          is_read: boolean
          recipient_id: string
          sender_id: string
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          is_deleted_by_recipient?: boolean
          is_deleted_by_sender?: boolean
          is_read?: boolean
          recipient_id: string
          sender_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          is_deleted_by_recipient?: boolean
          is_deleted_by_sender?: boolean
          is_read?: boolean
          recipient_id?: string
          sender_id?: string
        }
        Relationships: []
      }
      clique_posts: {
        Row: {
          author_id: string
          censor_override_by: string | null
          censor_reason: string | null
          community_id: string | null
          content: string
          created_at: string
          id: string
          is_censored: boolean
          like_count: number
          media_types: string[] | null
          media_urls: string[] | null
          reply_count: number
          thread_depth: number
          thread_parent_id: string | null
          updated_at: string
          visibility: Database["public"]["Enums"]["post_visibility_enum"]
        }
        Insert: {
          author_id: string
          censor_override_by?: string | null
          censor_reason?: string | null
          community_id?: string | null
          content: string
          created_at?: string
          id?: string
          is_censored?: boolean
          like_count?: number
          media_types?: string[] | null
          media_urls?: string[] | null
          reply_count?: number
          thread_depth?: number
          thread_parent_id?: string | null
          updated_at?: string
          visibility?: Database["public"]["Enums"]["post_visibility_enum"]
        }
        Update: {
          author_id?: string
          censor_override_by?: string | null
          censor_reason?: string | null
          community_id?: string | null
          content?: string
          created_at?: string
          id?: string
          is_censored?: boolean
          like_count?: number
          media_types?: string[] | null
          media_urls?: string[] | null
          reply_count?: number
          thread_depth?: number
          thread_parent_id?: string | null
          updated_at?: string
          visibility?: Database["public"]["Enums"]["post_visibility_enum"]
        }
        Relationships: [
          {
            foreignKeyName: "clique_posts_thread_parent_id_fkey"
            columns: ["thread_parent_id"]
            isOneToOne: false
            referencedRelation: "clique_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      cruise_ratings: {
        Row: {
          booking_id: string
          comfort: number | null
          comment: string | null
          created_at: string
          cruiser_id: string
          id: string
          is_anonymous: boolean
          manifest_id: string | null
          operator_id: string
          overall_rating: number
          punctuality: number | null
          service: number | null
          updated_at: string
          value: number | null
        }
        Insert: {
          booking_id: string
          comfort?: number | null
          comment?: string | null
          created_at?: string
          cruiser_id: string
          id?: string
          is_anonymous?: boolean
          manifest_id?: string | null
          operator_id: string
          overall_rating: number
          punctuality?: number | null
          service?: number | null
          updated_at?: string
          value?: number | null
        }
        Update: {
          booking_id?: string
          comfort?: number | null
          comment?: string | null
          created_at?: string
          cruiser_id?: string
          id?: string
          is_anonymous?: boolean
          manifest_id?: string | null
          operator_id?: string
          overall_rating?: number
          punctuality?: number | null
          service?: number | null
          updated_at?: string
          value?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "cruise_ratings_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cruise_ratings_manifest_id_fkey"
            columns: ["manifest_id"]
            isOneToOne: false
            referencedRelation: "operator_manifests"
            referencedColumns: ["id"]
          },
        ]
      }
      disputes: {
        Row: {
          against: string
          assigned_agent_id: string | null
          booking_id: string
          closed_at: string | null
          created_at: string
          currency: Database["public"]["Enums"]["currency_code"]
          description: string
          disputed_amount_pence: number | null
          escalated_at: string | null
          evidence_urls: Json
          id: string
          raised_by: string
          reason: Database["public"]["Enums"]["dispute_reason"]
          refund_amount_pence: number | null
          resolution_notes: string | null
          resolved_at: string | null
          status: Database["public"]["Enums"]["dispute_status"]
          timeline: Json
          updated_at: string
        }
        Insert: {
          against: string
          assigned_agent_id?: string | null
          booking_id: string
          closed_at?: string | null
          created_at?: string
          currency?: Database["public"]["Enums"]["currency_code"]
          description: string
          disputed_amount_pence?: number | null
          escalated_at?: string | null
          evidence_urls?: Json
          id?: string
          raised_by: string
          reason: Database["public"]["Enums"]["dispute_reason"]
          refund_amount_pence?: number | null
          resolution_notes?: string | null
          resolved_at?: string | null
          status?: Database["public"]["Enums"]["dispute_status"]
          timeline?: Json
          updated_at?: string
        }
        Update: {
          against?: string
          assigned_agent_id?: string | null
          booking_id?: string
          closed_at?: string | null
          created_at?: string
          currency?: Database["public"]["Enums"]["currency_code"]
          description?: string
          disputed_amount_pence?: number | null
          escalated_at?: string | null
          evidence_urls?: Json
          id?: string
          raised_by?: string
          reason?: Database["public"]["Enums"]["dispute_reason"]
          refund_amount_pence?: number | null
          resolution_notes?: string | null
          resolved_at?: string | null
          status?: Database["public"]["Enums"]["dispute_status"]
          timeline?: Json
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_disputes_against"
            columns: ["against"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_disputes_booking"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_disputes_raised_by"
            columns: ["raised_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      driver_profiles: {
        Row: {
          average_rating: number
          badge: Database["public"]["Enums"]["driver_badge_enum"]
          badge_expires_at: string | null
          badge_protected: boolean
          created_at: string
          current_lat: number | null
          current_lng: number | null
          id: string
          is_online: boolean
          kyb_status: Database["public"]["Enums"]["kyc_status_enum"]
          last_location_update: string | null
          number_plate: string
          total_business_trips: number
          total_distance_km: number
          total_first_class_trips: number
          total_premium_trips: number
          total_ratings: number
          total_satisfied_trips: number
          updated_at: string
          vehicle_class: Database["public"]["Enums"]["trip_class_enum"]
          vehicle_colour: string
          vehicle_model: string
        }
        Insert: {
          average_rating?: number
          badge?: Database["public"]["Enums"]["driver_badge_enum"]
          badge_expires_at?: string | null
          badge_protected?: boolean
          created_at?: string
          current_lat?: number | null
          current_lng?: number | null
          id: string
          is_online?: boolean
          kyb_status?: Database["public"]["Enums"]["kyc_status_enum"]
          last_location_update?: string | null
          number_plate: string
          total_business_trips?: number
          total_distance_km?: number
          total_first_class_trips?: number
          total_premium_trips?: number
          total_ratings?: number
          total_satisfied_trips?: number
          updated_at?: string
          vehicle_class?: Database["public"]["Enums"]["trip_class_enum"]
          vehicle_colour: string
          vehicle_model: string
        }
        Update: {
          average_rating?: number
          badge?: Database["public"]["Enums"]["driver_badge_enum"]
          badge_expires_at?: string | null
          badge_protected?: boolean
          created_at?: string
          current_lat?: number | null
          current_lng?: number | null
          id?: string
          is_online?: boolean
          kyb_status?: Database["public"]["Enums"]["kyc_status_enum"]
          last_location_update?: string | null
          number_plate?: string
          total_business_trips?: number
          total_distance_km?: number
          total_first_class_trips?: number
          total_premium_trips?: number
          total_ratings?: number
          total_satisfied_trips?: number
          updated_at?: string
          vehicle_class?: Database["public"]["Enums"]["trip_class_enum"]
          vehicle_colour?: string
          vehicle_model?: string
        }
        Relationships: []
      }
      emergency_contacts: {
        Row: {
          created_at: string
          cruiser_id: string
          id: string
          is_primary: boolean
          name: string
          notified_at: string | null
          phone: string
          relationship: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          cruiser_id: string
          id?: string
          is_primary?: boolean
          name: string
          notified_at?: string | null
          phone: string
          relationship?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          cruiser_id?: string
          id?: string
          is_primary?: boolean
          name?: string
          notified_at?: string | null
          phone?: string
          relationship?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      escort_clips: {
        Row: {
          analysis_flags: string[] | null
          chunk_sequence: number
          created_at: string | null
          duration_seconds: number
          escort_session_id: string
          id: string
          iv_hex: string | null
          media_type: string
          size_bytes: number
          storage_path: string
          updated_at: string | null
          upload_status: string | null
          uploaded_at: string | null
        }
        Insert: {
          analysis_flags?: string[] | null
          chunk_sequence: number
          created_at?: string | null
          duration_seconds: number
          escort_session_id: string
          id?: string
          iv_hex?: string | null
          media_type: string
          size_bytes: number
          storage_path: string
          updated_at?: string | null
          upload_status?: string | null
          uploaded_at?: string | null
        }
        Update: {
          analysis_flags?: string[] | null
          chunk_sequence?: number
          created_at?: string | null
          duration_seconds?: number
          escort_session_id?: string
          id?: string
          iv_hex?: string | null
          media_type?: string
          size_bytes?: number
          storage_path?: string
          updated_at?: string | null
          upload_status?: string | null
          uploaded_at?: string | null
        }
        Relationships: []
      }
      escort_preferences: {
        Row: {
          activation_scope: Database["public"]["Enums"]["safety_activation_scope"]
          cam_permission_granted: boolean
          created_at: string
          enabled: boolean
          id: string
          instinct_sensitivity: number
          max_clip_duration_sec: number
          mic_permission_granted: boolean
          noise_suppression: boolean
          permission_context: string | null
          permission_granted_at: string | null
          preferred_mode: Database["public"]["Enums"]["escort_recording_mode"]
          run_in_background: boolean
          speaker_diarization: boolean
          updated_at: string
          upload_on_wifi_only: boolean
          user_id: string
        }
        Insert: {
          activation_scope?: Database["public"]["Enums"]["safety_activation_scope"]
          cam_permission_granted?: boolean
          created_at?: string
          enabled?: boolean
          id?: string
          instinct_sensitivity?: number
          max_clip_duration_sec?: number
          mic_permission_granted?: boolean
          noise_suppression?: boolean
          permission_context?: string | null
          permission_granted_at?: string | null
          preferred_mode?: Database["public"]["Enums"]["escort_recording_mode"]
          run_in_background?: boolean
          speaker_diarization?: boolean
          updated_at?: string
          upload_on_wifi_only?: boolean
          user_id: string
        }
        Update: {
          activation_scope?: Database["public"]["Enums"]["safety_activation_scope"]
          cam_permission_granted?: boolean
          created_at?: string
          enabled?: boolean
          id?: string
          instinct_sensitivity?: number
          max_clip_duration_sec?: number
          mic_permission_granted?: boolean
          noise_suppression?: boolean
          permission_context?: string | null
          permission_granted_at?: string | null
          preferred_mode?: Database["public"]["Enums"]["escort_recording_mode"]
          run_in_background?: boolean
          speaker_diarization?: boolean
          updated_at?: string
          upload_on_wifi_only?: boolean
          user_id?: string
        }
        Relationships: []
      }
      escort_sessions: {
        Row: {
          asset_id: string
          booking_id: string
          channels: Json
          closed_at: string | null
          consent_log: Json
          emergency_alert_sent_at: string | null
          encryption_key_ref: string
          gps_snapshot_at_trigger: Json | null
          initiated_at: string
          instinct_mode: boolean
          last_event_at: string
          remote_storage_path: string
          segments: Json
          session_id: string
          status: string
        }
        Insert: {
          asset_id: string
          booking_id: string
          channels?: Json
          closed_at?: string | null
          consent_log?: Json
          emergency_alert_sent_at?: string | null
          encryption_key_ref?: string
          gps_snapshot_at_trigger?: Json | null
          initiated_at?: string
          instinct_mode?: boolean
          last_event_at?: string
          remote_storage_path?: string
          segments?: Json
          session_id: string
          status?: string
        }
        Update: {
          asset_id?: string
          booking_id?: string
          channels?: Json
          closed_at?: string | null
          consent_log?: Json
          emergency_alert_sent_at?: string | null
          encryption_key_ref?: string
          gps_snapshot_at_trigger?: Json | null
          initiated_at?: string
          instinct_mode?: boolean
          last_event_at?: string
          remote_storage_path?: string
          segments?: Json
          session_id?: string
          status?: string
        }
        Relationships: []
      }
      escrow_ledger: {
        Row: {
          booking_id: string
          cancellation_fee_kobo: number | null
          cancellation_penalty_kobo: number | null
          created_at: string
          dispute_notes: string | null
          fee_amount: number | null
          forfeiture_distributed_at: string | null
          forfeiture_glydn_kobo: number | null
          forfeiture_maintenance_kobo: number | null
          forfeiture_operator_kobo: number | null
          forfeiture_platform_kobo: number | null
          glydn_commission: number
          held_amount: number
          id: string
          operator_id: string | null
          operator_net_kobo: number | null
          operator_payout: number
          penalty_amount: number | null
          platform_amount: number | null
          refund_amount: number | null
          refund_amount_kobo: number | null
          release_trigger: string | null
          released_at: string | null
          status: Database["public"]["Enums"]["escrow_status_enum"]
          tax_amount: number
          user_id: string
        }
        Insert: {
          booking_id: string
          cancellation_fee_kobo?: number | null
          cancellation_penalty_kobo?: number | null
          created_at?: string
          dispute_notes?: string | null
          fee_amount?: number | null
          forfeiture_distributed_at?: string | null
          forfeiture_glydn_kobo?: number | null
          forfeiture_maintenance_kobo?: number | null
          forfeiture_operator_kobo?: number | null
          forfeiture_platform_kobo?: number | null
          glydn_commission: number
          held_amount: number
          id?: string
          operator_id?: string | null
          operator_net_kobo?: number | null
          operator_payout: number
          penalty_amount?: number | null
          platform_amount?: number | null
          refund_amount?: number | null
          refund_amount_kobo?: number | null
          release_trigger?: string | null
          released_at?: string | null
          status?: Database["public"]["Enums"]["escrow_status_enum"]
          tax_amount: number
          user_id: string
        }
        Update: {
          booking_id?: string
          cancellation_fee_kobo?: number | null
          cancellation_penalty_kobo?: number | null
          created_at?: string
          dispute_notes?: string | null
          fee_amount?: number | null
          forfeiture_distributed_at?: string | null
          forfeiture_glydn_kobo?: number | null
          forfeiture_maintenance_kobo?: number | null
          forfeiture_operator_kobo?: number | null
          forfeiture_platform_kobo?: number | null
          glydn_commission?: number
          held_amount?: number
          id?: string
          operator_id?: string | null
          operator_net_kobo?: number | null
          operator_payout?: number
          penalty_amount?: number | null
          platform_amount?: number | null
          refund_amount?: number | null
          refund_amount_kobo?: number | null
          release_trigger?: string | null
          released_at?: string | null
          status?: Database["public"]["Enums"]["escrow_status_enum"]
          tax_amount?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "escrow_ledger_operator_id_fkey"
            columns: ["operator_id"]
            isOneToOne: false
            referencedRelation: "driver_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      feature_flags: {
        Row: {
          created_at: string
          description: string | null
          enabled: boolean
          key: string
          region: string | null
          role: string | null
          rollout_percentage: number
          tier: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          enabled?: boolean
          key: string
          region?: string | null
          role?: string | null
          rollout_percentage?: number
          tier?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          enabled?: boolean
          key?: string
          region?: string | null
          role?: string | null
          rollout_percentage?: number
          tier?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      glydn_db_audit: {
        Row: {
          compiled_payload: string | null
        }
        Insert: {
          compiled_payload?: string | null
        }
        Update: {
          compiled_payload?: string | null
        }
        Relationships: []
      }
      glydn_locations: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          is_destination: boolean
          is_origin: boolean
          lat: number | null
          lng: number | null
          location_type: string
          metadata: Json
          name: string
          parent_id: string | null
          region: string
          short_code: string
          state: string
          state_code: string
          tier: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          is_destination?: boolean
          is_origin?: boolean
          lat?: number | null
          lng?: number | null
          location_type: string
          metadata?: Json
          name: string
          parent_id?: string | null
          region: string
          short_code: string
          state: string
          state_code: string
          tier: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          is_destination?: boolean
          is_origin?: boolean
          lat?: number | null
          lng?: number | null
          location_type?: string
          metadata?: Json
          name?: string
          parent_id?: string | null
          region?: string
          short_code?: string
          state?: string
          state_code?: string
          tier?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "glydn_locations_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "glydn_locations"
            referencedColumns: ["id"]
          },
        ]
      }
      location_history: {
        Row: {
          accuracy: number
          created_at: string
          cruise_id: string | null
          heading: number | null
          id: number
          lat: number
          lng: number
          source: string
          speed: number | null
          user_id: string
        }
        Insert: {
          accuracy?: number
          created_at?: string
          cruise_id?: string | null
          heading?: number | null
          id?: number
          lat: number
          lng: number
          source?: string
          speed?: number | null
          user_id: string
        }
        Update: {
          accuracy?: number
          created_at?: string
          cruise_id?: string | null
          heading?: number | null
          id?: number
          lat?: number
          lng?: number
          source?: string
          speed?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "location_history_cruise_id_fkey"
            columns: ["cruise_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      location_pings: {
        Row: {
          accuracy_m: number | null
          booking_id: string | null
          cruise_id: string | null
          cruiser_id: string
          id: string
          lat: number
          lng: number
          metadata: Json
          pinged_at: string
        }
        Insert: {
          accuracy_m?: number | null
          booking_id?: string | null
          cruise_id?: string | null
          cruiser_id: string
          id?: string
          lat: number
          lng: number
          metadata?: Json
          pinged_at?: string
        }
        Update: {
          accuracy_m?: number | null
          booking_id?: string | null
          cruise_id?: string | null
          cruiser_id?: string
          id?: string
          lat?: number
          lng?: number
          metadata?: Json
          pinged_at?: string
        }
        Relationships: []
      }
      loyalty_points_ledger: {
        Row: {
          booking_id: string | null
          cabin_class: string | null
          created_at: string
          description: string | null
          expires_at: string | null
          id: string
          points_balance_after: number
          points_delta: number
          profile_id: string
          transaction_type: string
        }
        Insert: {
          booking_id?: string | null
          cabin_class?: string | null
          created_at?: string
          description?: string | null
          expires_at?: string | null
          id?: string
          points_balance_after: number
          points_delta: number
          profile_id: string
          transaction_type: string
        }
        Update: {
          booking_id?: string | null
          cabin_class?: string | null
          created_at?: string
          description?: string | null
          expires_at?: string | null
          id?: string
          points_balance_after?: number
          points_delta?: number
          profile_id?: string
          transaction_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "loyalty_points_ledger_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "loyalty_points_ledger_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          body: string
          channel: string[] | null
          created_at: string
          id: string
          is_read: boolean
          metadata: Json | null
          scheduled_at: string | null
          sent_at: string | null
          title: string
          type: string
          user_id: string
        }
        Insert: {
          body: string
          channel?: string[] | null
          created_at?: string
          id?: string
          is_read?: boolean
          metadata?: Json | null
          scheduled_at?: string | null
          sent_at?: string | null
          title: string
          type: string
          user_id: string
        }
        Update: {
          body?: string
          channel?: string[] | null
          created_at?: string
          id?: string
          is_read?: boolean
          metadata?: Json | null
          scheduled_at?: string | null
          sent_at?: string | null
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      operator_availability: {
        Row: {
          available_date: string
          corridor_id: string | null
          created_at: string
          id: string
          is_available: boolean
          notes: string | null
          operator_id: string
          updated_at: string
        }
        Insert: {
          available_date: string
          corridor_id?: string | null
          created_at?: string
          id?: string
          is_available?: boolean
          notes?: string | null
          operator_id: string
          updated_at?: string
        }
        Update: {
          available_date?: string
          corridor_id?: string | null
          created_at?: string
          id?: string
          is_available?: boolean
          notes?: string | null
          operator_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "operator_availability_corridor_id_fkey"
            columns: ["corridor_id"]
            isOneToOne: false
            referencedRelation: "glydn_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "operator_availability_operator_id_fkey"
            columns: ["operator_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      operator_emergency_suspensions: {
        Row: {
          admin_notes: string | null
          auto_refund_at: string | null
          auto_refund_triggered: boolean
          coordinates: Json | null
          created_at: string
          cruise_id: string | null
          cruiser_id: string | null
          id: string
          manifest_id: string | null
          operator_id: string
          reason: string
          replacement_operator_id: string | null
          replacement_search_closes_at: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          sla_deadline_at: string
          status: string
          updated_at: string
        }
        Insert: {
          admin_notes?: string | null
          auto_refund_at?: string | null
          auto_refund_triggered?: boolean
          coordinates?: Json | null
          created_at?: string
          cruise_id?: string | null
          cruiser_id?: string | null
          id?: string
          manifest_id?: string | null
          operator_id: string
          reason: string
          replacement_operator_id?: string | null
          replacement_search_closes_at?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          sla_deadline_at?: string
          status?: string
          updated_at?: string
        }
        Update: {
          admin_notes?: string | null
          auto_refund_at?: string | null
          auto_refund_triggered?: boolean
          coordinates?: Json | null
          created_at?: string
          cruise_id?: string | null
          cruiser_id?: string | null
          id?: string
          manifest_id?: string | null
          operator_id?: string
          reason?: string
          replacement_operator_id?: string | null
          replacement_search_closes_at?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          sla_deadline_at?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "operator_emergency_suspensions_cruise_id_fkey"
            columns: ["cruise_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "operator_emergency_suspensions_manifest_id_fkey"
            columns: ["manifest_id"]
            isOneToOne: false
            referencedRelation: "operator_manifests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "operator_emergency_suspensions_operator_id_fkey"
            columns: ["operator_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "operator_emergency_suspensions_replacement_operator_id_fkey"
            columns: ["replacement_operator_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "operator_emergency_suspensions_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      operator_manifests: {
        Row: {
          checked_in_cruiser_count: number
          confirmed_cruiser_count: number
          created_at: string
          cruise_id: string | null
          departure_sequence: Json
          id: string
          locked_at: string | null
          manifest_date: string
          manifest_hash: string | null
          notes: string | null
          operator_id: string
          status: string
          total_seats: number
          updated_at: string
        }
        Insert: {
          checked_in_cruiser_count?: number
          confirmed_cruiser_count?: number
          created_at?: string
          cruise_id?: string | null
          departure_sequence?: Json
          id?: string
          locked_at?: string | null
          manifest_date: string
          manifest_hash?: string | null
          notes?: string | null
          operator_id: string
          status?: string
          total_seats?: number
          updated_at?: string
        }
        Update: {
          checked_in_cruiser_count?: number
          confirmed_cruiser_count?: number
          created_at?: string
          cruise_id?: string | null
          departure_sequence?: Json
          id?: string
          locked_at?: string | null
          manifest_date?: string
          manifest_hash?: string | null
          notes?: string | null
          operator_id?: string
          status?: string
          total_seats?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "operator_manifests_cruise_id_fkey"
            columns: ["cruise_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "operator_manifests_operator_id_fkey"
            columns: ["operator_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      operator_monthly_metrics: {
        Row: {
          badge_awarded: Database["public"]["Enums"]["driver_badge_enum"] | null
          business_trips: number
          computed_at: string | null
          first_class_trips: number
          id: string
          metric_month: string
          operator_id: string
          premium_trips: number
          satisfied_trips: number
          total_km: number
        }
        Insert: {
          badge_awarded?:
            | Database["public"]["Enums"]["driver_badge_enum"]
            | null
          business_trips?: number
          computed_at?: string | null
          first_class_trips?: number
          id?: string
          metric_month: string
          operator_id: string
          premium_trips?: number
          satisfied_trips?: number
          total_km?: number
        }
        Update: {
          badge_awarded?:
            | Database["public"]["Enums"]["driver_badge_enum"]
            | null
          business_trips?: number
          computed_at?: string | null
          first_class_trips?: number
          id?: string
          metric_month?: string
          operator_id?: string
          premium_trips?: number
          satisfied_trips?: number
          total_km?: number
        }
        Relationships: [
          {
            foreignKeyName: "operator_monthly_metrics_operator_id_fkey"
            columns: ["operator_id"]
            isOneToOne: false
            referencedRelation: "driver_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      operator_route_reports: {
        Row: {
          coordinates: Json | null
          created_at: string
          cruise_id: string | null
          description: string
          id: string
          manifest_id: string | null
          operator_id: string
          report_type: string
          resolved: boolean
          resolved_at: string | null
          resolved_by: string | null
          severity: string
        }
        Insert: {
          coordinates?: Json | null
          created_at?: string
          cruise_id?: string | null
          description: string
          id?: string
          manifest_id?: string | null
          operator_id: string
          report_type: string
          resolved?: boolean
          resolved_at?: string | null
          resolved_by?: string | null
          severity?: string
        }
        Update: {
          coordinates?: Json | null
          created_at?: string
          cruise_id?: string | null
          description?: string
          id?: string
          manifest_id?: string | null
          operator_id?: string
          report_type?: string
          resolved?: boolean
          resolved_at?: string | null
          resolved_by?: string | null
          severity?: string
        }
        Relationships: [
          {
            foreignKeyName: "operator_route_reports_cruise_id_fkey"
            columns: ["cruise_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "operator_route_reports_manifest_id_fkey"
            columns: ["manifest_id"]
            isOneToOne: false
            referencedRelation: "operator_manifests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "operator_route_reports_operator_id_fkey"
            columns: ["operator_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "operator_route_reports_resolved_by_fkey"
            columns: ["resolved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      operator_telemetry: {
        Row: {
          asset_id: string
          bearing: number
          latitude: number
          longitude: number
          operator_id: string
          speed: number
          updated_at: string
          vehicle_id: string
        }
        Insert: {
          asset_id: string
          bearing?: number
          latitude: number
          longitude: number
          operator_id: string
          speed?: number
          updated_at?: string
          vehicle_id: string
        }
        Update: {
          asset_id?: string
          bearing?: number
          latitude?: number
          longitude?: number
          operator_id?: string
          speed?: number
          updated_at?: string
          vehicle_id?: string
        }
        Relationships: []
      }
      operator_vehicles: {
        Row: {
          capacity: number
          colour: string
          created_at: string
          hev_cleared_at: string | null
          hev_cleared_by: string | null
          hev_flag_reason: string | null
          hev_flagged: boolean
          hev_flagged_at: string | null
          id: string
          insurance_exp: string | null
          is_lease_asset: boolean
          lease_started_at: string | null
          make: string
          metadata: Json | null
          model: string
          operator_id: string
          plate_number: string
          road_worthiness_exp: string | null
          status: Database["public"]["Enums"]["vehicle_status"]
          updated_at: string
          vehicle_class: Database["public"]["Enums"]["vehicle_class"]
          vin: string | null
          year: number
        }
        Insert: {
          capacity: number
          colour: string
          created_at?: string
          hev_cleared_at?: string | null
          hev_cleared_by?: string | null
          hev_flag_reason?: string | null
          hev_flagged?: boolean
          hev_flagged_at?: string | null
          id?: string
          insurance_exp?: string | null
          is_lease_asset?: boolean
          lease_started_at?: string | null
          make: string
          metadata?: Json | null
          model: string
          operator_id: string
          plate_number: string
          road_worthiness_exp?: string | null
          status?: Database["public"]["Enums"]["vehicle_status"]
          updated_at?: string
          vehicle_class: Database["public"]["Enums"]["vehicle_class"]
          vin?: string | null
          year: number
        }
        Update: {
          capacity?: number
          colour?: string
          created_at?: string
          hev_cleared_at?: string | null
          hev_cleared_by?: string | null
          hev_flag_reason?: string | null
          hev_flagged?: boolean
          hev_flagged_at?: string | null
          id?: string
          insurance_exp?: string | null
          is_lease_asset?: boolean
          lease_started_at?: string | null
          make?: string
          metadata?: Json | null
          model?: string
          operator_id?: string
          plate_number?: string
          road_worthiness_exp?: string | null
          status?: Database["public"]["Enums"]["vehicle_status"]
          updated_at?: string
          vehicle_class?: Database["public"]["Enums"]["vehicle_class"]
          vin?: string | null
          year?: number
        }
        Relationships: []
      }
      pricing_config: {
        Row: {
          base_fare: number
          created_at: string
          glydn_commission_pct: number
          id: string
          is_active: boolean
          per_km_rate: number
          per_min_rate: number
          region: string
          service_fee_pct: number
          surge_multiplier: number
          tax_pct: number
          trip_class: Database["public"]["Enums"]["trip_class_enum"]
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          base_fare?: number
          created_at?: string
          glydn_commission_pct?: number
          id?: string
          is_active?: boolean
          per_km_rate?: number
          per_min_rate?: number
          region?: string
          service_fee_pct?: number
          surge_multiplier?: number
          tax_pct?: number
          trip_class?: Database["public"]["Enums"]["trip_class_enum"]
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          base_fare?: number
          created_at?: string
          glydn_commission_pct?: number
          id?: string
          is_active?: boolean
          per_km_rate?: number
          per_min_rate?: number
          region?: string
          service_fee_pct?: number
          surge_multiplier?: number
          tax_pct?: number
          trip_class?: Database["public"]["Enums"]["trip_class_enum"]
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      priority_bookings: {
        Row: {
          booking_id: string
          created_at: string
          id: string
          priority_surcharge_kobo: number
          request_to_confirm_seconds: number | null
          standby_operator_id: string | null
          updated_at: string
        }
        Insert: {
          booking_id: string
          created_at?: string
          id?: string
          priority_surcharge_kobo: number
          request_to_confirm_seconds?: number | null
          standby_operator_id?: string | null
          updated_at?: string
        }
        Update: {
          booking_id?: string
          created_at?: string
          id?: string
          priority_surcharge_kobo?: number
          request_to_confirm_seconds?: number | null
          standby_operator_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "priority_bookings_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: true
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "priority_bookings_standby_operator_id_fkey"
            columns: ["standby_operator_id"]
            isOneToOne: false
            referencedRelation: "priority_operator_standby"
            referencedColumns: ["id"]
          },
        ]
      }
      priority_operator_standby: {
        Row: {
          created_at: string
          cruises_completed_in_window: number
          id: string
          is_active: boolean
          operator_id: string
          region_code: string | null
          standby_fee_kobo: number
          standby_from: string
          standby_until: string
          updated_at: string
          vehicle_id: string | null
        }
        Insert: {
          created_at?: string
          cruises_completed_in_window?: number
          id?: string
          is_active?: boolean
          operator_id: string
          region_code?: string | null
          standby_fee_kobo?: number
          standby_from: string
          standby_until: string
          updated_at?: string
          vehicle_id?: string | null
        }
        Update: {
          created_at?: string
          cruises_completed_in_window?: number
          id?: string
          is_active?: boolean
          operator_id?: string
          region_code?: string | null
          standby_fee_kobo?: number
          standby_from?: string
          standby_until?: string
          updated_at?: string
          vehicle_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "priority_operator_standby_operator_id_fkey"
            columns: ["operator_id"]
            isOneToOne: false
            referencedRelation: "driver_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "priority_operator_standby_region_code_fkey"
            columns: ["region_code"]
            isOneToOne: false
            referencedRelation: "regional_settings"
            referencedColumns: ["region_code"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          bvn_hash: string | null
          cid: string | null
          cliqque_group_count: number
          clique_handle: string | null
          clique_handle_changes_this_year: number | null
          clique_tier: Database["public"]["Enums"]["cliqque_tier"] | null
          created_at: string
          currency: Database["public"]["Enums"]["currency_code"]
          current_lat: number | null
          current_lng: number | null
          date_of_birth: string | null
          deactivated_at: string | null
          driver_rating: number | null
          escrow_balance_pence: number
          full_name: string
          gender: string | null
          id: string
          is_active: boolean
          is_driver: boolean
          kyc_document_ref: string | null
          kyc_status: Database["public"]["Enums"]["kyc_status"]
          kyc_verified_at: string | null
          location_updated_at: string | null
          loyalty_points: number
          loyalty_tier: Database["public"]["Enums"]["loyalty_tier"]
          nin_hash: string | null
          oid: string | null
          panel_access: string[] | null
          passenger_rating: number | null
          phone_number: string | null
          preferred_language: string
          region_code: string
          role: string
          total_rides: number
          total_spent_pence: number
          updated_at: string
          wallet_balance_pence: number
        }
        Insert: {
          avatar_url?: string | null
          bvn_hash?: string | null
          cid?: string | null
          cliqque_group_count?: number
          clique_handle?: string | null
          clique_handle_changes_this_year?: number | null
          clique_tier?: Database["public"]["Enums"]["cliqque_tier"] | null
          created_at?: string
          currency?: Database["public"]["Enums"]["currency_code"]
          current_lat?: number | null
          current_lng?: number | null
          date_of_birth?: string | null
          deactivated_at?: string | null
          driver_rating?: number | null
          escrow_balance_pence?: number
          full_name: string
          gender?: string | null
          id: string
          is_active?: boolean
          is_driver?: boolean
          kyc_document_ref?: string | null
          kyc_status?: Database["public"]["Enums"]["kyc_status"]
          kyc_verified_at?: string | null
          location_updated_at?: string | null
          loyalty_points?: number
          loyalty_tier?: Database["public"]["Enums"]["loyalty_tier"]
          nin_hash?: string | null
          oid?: string | null
          panel_access?: string[] | null
          passenger_rating?: number | null
          phone_number?: string | null
          preferred_language?: string
          region_code?: string
          role?: string
          total_rides?: number
          total_spent_pence?: number
          updated_at?: string
          wallet_balance_pence?: number
        }
        Update: {
          avatar_url?: string | null
          bvn_hash?: string | null
          cid?: string | null
          cliqque_group_count?: number
          clique_handle?: string | null
          clique_handle_changes_this_year?: number | null
          clique_tier?: Database["public"]["Enums"]["cliqque_tier"] | null
          created_at?: string
          currency?: Database["public"]["Enums"]["currency_code"]
          current_lat?: number | null
          current_lng?: number | null
          date_of_birth?: string | null
          deactivated_at?: string | null
          driver_rating?: number | null
          escrow_balance_pence?: number
          full_name?: string
          gender?: string | null
          id?: string
          is_active?: boolean
          is_driver?: boolean
          kyc_document_ref?: string | null
          kyc_status?: Database["public"]["Enums"]["kyc_status"]
          kyc_verified_at?: string | null
          location_updated_at?: string | null
          loyalty_points?: number
          loyalty_tier?: Database["public"]["Enums"]["loyalty_tier"]
          nin_hash?: string | null
          oid?: string | null
          panel_access?: string[] | null
          passenger_rating?: number | null
          phone_number?: string | null
          preferred_language?: string
          region_code?: string
          role?: string
          total_rides?: number
          total_spent_pence?: number
          updated_at?: string
          wallet_balance_pence?: number
        }
        Relationships: [
          {
            foreignKeyName: "fk_profiles_region"
            columns: ["region_code"]
            isOneToOne: false
            referencedRelation: "regional_settings"
            referencedColumns: ["region_code"]
          },
        ]
      }
      regional_settings: {
        Row: {
          bus_base_fare_pence: number
          bus_per_km_pence: number
          car_base_fare_pence: number
          car_per_km_pence: number
          charter_enabled: boolean
          charter_multiplier: number
          country_code: string
          created_at: string
          currency: Database["public"]["Enums"]["currency_code"]
          curvy_route_multiplier: number
          diamond_min_points: number
          gold_min_points: number
          id: string
          is_active: boolean
          kyc_required_above_pence: number
          live_tracking_enabled: boolean
          max_passengers_bus: number
          max_passengers_car: number
          operating_hours_end: string
          operating_hours_start: string
          platform_fee_percent: number
          platinum_min_points: number
          points_per_100_pence: number
          region_code: string
          region_name: string
          regulator_ref: string | null
          shared_bus_enabled: boolean
          silver_min_points: number
          surge_enabled: boolean
          surge_max_multiplier: number
          surge_threshold_demand: number
          tax_percent: number
          updated_at: string
          wallet_enabled: boolean
        }
        Insert: {
          bus_base_fare_pence?: number
          bus_per_km_pence?: number
          car_base_fare_pence?: number
          car_per_km_pence?: number
          charter_enabled?: boolean
          charter_multiplier?: number
          country_code: string
          created_at?: string
          currency?: Database["public"]["Enums"]["currency_code"]
          curvy_route_multiplier?: number
          diamond_min_points?: number
          gold_min_points?: number
          id?: string
          is_active?: boolean
          kyc_required_above_pence?: number
          live_tracking_enabled?: boolean
          max_passengers_bus?: number
          max_passengers_car?: number
          operating_hours_end?: string
          operating_hours_start?: string
          platform_fee_percent?: number
          platinum_min_points?: number
          points_per_100_pence?: number
          region_code: string
          region_name: string
          regulator_ref?: string | null
          shared_bus_enabled?: boolean
          silver_min_points?: number
          surge_enabled?: boolean
          surge_max_multiplier?: number
          surge_threshold_demand?: number
          tax_percent?: number
          updated_at?: string
          wallet_enabled?: boolean
        }
        Update: {
          bus_base_fare_pence?: number
          bus_per_km_pence?: number
          car_base_fare_pence?: number
          car_per_km_pence?: number
          charter_enabled?: boolean
          charter_multiplier?: number
          country_code?: string
          created_at?: string
          currency?: Database["public"]["Enums"]["currency_code"]
          curvy_route_multiplier?: number
          diamond_min_points?: number
          gold_min_points?: number
          id?: string
          is_active?: boolean
          kyc_required_above_pence?: number
          live_tracking_enabled?: boolean
          max_passengers_bus?: number
          max_passengers_car?: number
          operating_hours_end?: string
          operating_hours_start?: string
          platform_fee_percent?: number
          platinum_min_points?: number
          points_per_100_pence?: number
          region_code?: string
          region_name?: string
          regulator_ref?: string | null
          shared_bus_enabled?: boolean
          silver_min_points?: number
          surge_enabled?: boolean
          surge_max_multiplier?: number
          surge_threshold_demand?: number
          tax_percent?: number
          updated_at?: string
          wallet_enabled?: boolean
        }
        Relationships: []
      }
      security_exceptions: {
        Row: {
          created_at: string
          details: Json
          entity_id: string
          entity_type: string
          exception_type: string
          id: string
          metadata: Json
          reference_id: string | null
          reference_table: string | null
          resolved: boolean
          resolved_at: string | null
          severity: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          details?: Json
          entity_id: string
          entity_type: string
          exception_type: string
          id?: string
          metadata?: Json
          reference_id?: string | null
          reference_table?: string | null
          resolved?: boolean
          resolved_at?: string | null
          severity?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          details?: Json
          entity_id?: string
          entity_type?: string
          exception_type?: string
          id?: string
          metadata?: Json
          reference_id?: string | null
          reference_table?: string | null
          resolved?: boolean
          resolved_at?: string | null
          severity?: string
          updated_at?: string
        }
        Relationships: []
      }
      sos_escalations: {
        Row: {
          booking_id: string | null
          contacts_notified: number
          created_at: string
          cruise_id: string | null
          cruiser_id: string
          escalation_type: string
          id: string
          metadata: Json
          resolved_at: string | null
          resolved_by: string | null
          status: string
          updated_at: string
        }
        Insert: {
          booking_id?: string | null
          contacts_notified?: number
          created_at?: string
          cruise_id?: string | null
          cruiser_id: string
          escalation_type: string
          id?: string
          metadata?: Json
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          booking_id?: string | null
          contacts_notified?: number
          created_at?: string
          cruise_id?: string | null
          cruiser_id?: string
          escalation_type?: string
          id?: string
          metadata?: Json
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      support_tickets: {
        Row: {
          assigned_to: string | null
          body: string
          booking_id: string | null
          created_at: string
          id: string
          status: string
          subject: string
          updated_at: string
          user_id: string | null
        }
        Insert: {
          assigned_to?: string | null
          body: string
          booking_id?: string | null
          created_at?: string
          id?: string
          status?: string
          subject: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          assigned_to?: string | null
          body?: string
          booking_id?: string | null
          created_at?: string
          id?: string
          status?: string
          subject?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      surge_admin_overrides: {
        Row: {
          active_from: string
          active_until: string
          created_at: string
          created_by: string
          destination_location_id: string | null
          force_cap_display: boolean
          forced_multiplier: number
          id: string
          is_active: boolean
          origin_location_id: string | null
          reason: string
        }
        Insert: {
          active_from: string
          active_until: string
          created_at?: string
          created_by: string
          destination_location_id?: string | null
          force_cap_display?: boolean
          forced_multiplier: number
          id?: string
          is_active?: boolean
          origin_location_id?: string | null
          reason: string
        }
        Update: {
          active_from?: string
          active_until?: string
          created_at?: string
          created_by?: string
          destination_location_id?: string | null
          force_cap_display?: boolean
          forced_multiplier?: number
          id?: string
          is_active?: boolean
          origin_location_id?: string | null
          reason?: string
        }
        Relationships: []
      }
      surge_holiday_calendar: {
        Row: {
          country_code: string
          created_at: string
          holiday_date: string
          holiday_name: string
          id: string
          is_active: boolean
          override_multiplier: number | null
          surge_rule_id: string | null
        }
        Insert: {
          country_code?: string
          created_at?: string
          holiday_date: string
          holiday_name: string
          id?: string
          is_active?: boolean
          override_multiplier?: number | null
          surge_rule_id?: string | null
        }
        Update: {
          country_code?: string
          created_at?: string
          holiday_date?: string
          holiday_name?: string
          id?: string
          is_active?: boolean
          override_multiplier?: number | null
          surge_rule_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "surge_holiday_calendar_surge_rule_id_fkey"
            columns: ["surge_rule_id"]
            isOneToOne: false
            referencedRelation: "surge_rules"
            referencedColumns: ["id"]
          },
        ]
      }
      surge_rules: {
        Row: {
          cabin_class: string | null
          capacity_threshold: number | null
          category: Database["public"]["Enums"]["surge_category"]
          created_at: string
          early_bird_discount_pct: number | null
          freeze_threshold_days: number | null
          id: string
          is_active: boolean
          max_hours_before: number | null
          min_hours_before: number | null
          multiplier: number
          rule_name: string
          surge_cap: number
          updated_at: string
        }
        Insert: {
          cabin_class?: string | null
          capacity_threshold?: number | null
          category: Database["public"]["Enums"]["surge_category"]
          created_at?: string
          early_bird_discount_pct?: number | null
          freeze_threshold_days?: number | null
          id?: string
          is_active?: boolean
          max_hours_before?: number | null
          min_hours_before?: number | null
          multiplier: number
          rule_name: string
          surge_cap?: number
          updated_at?: string
        }
        Update: {
          cabin_class?: string | null
          capacity_threshold?: number | null
          category?: Database["public"]["Enums"]["surge_category"]
          created_at?: string
          early_bird_discount_pct?: number | null
          freeze_threshold_days?: number | null
          id?: string
          is_active?: boolean
          max_hours_before?: number | null
          min_hours_before?: number | null
          multiplier?: number
          rule_name?: string
          surge_cap?: number
          updated_at?: string
        }
        Relationships: []
      }
      temp_code_audit: {
        Row: {
          audit_output: string | null
        }
        Insert: {
          audit_output?: string | null
        }
        Update: {
          audit_output?: string | null
        }
        Relationships: []
      }
      transactions: {
        Row: {
          amount_pence: number
          booking_id: string | null
          created_at: string
          currency: Database["public"]["Enums"]["currency_code"]
          description: string | null
          escrow_balance_after: number
          escrow_held_at: string | null
          escrow_refunded_at: string | null
          escrow_released_at: string | null
          fee_pence: number
          gateway_provider: string | null
          gateway_reference: string | null
          gateway_response: Json | null
          id: string
          idempotency_key: string | null
          metadata: Json
          profile_id: string
          status: Database["public"]["Enums"]["transaction_status"]
          transaction_type: Database["public"]["Enums"]["transaction_type"]
          updated_at: string
          wallet_balance_after: number
        }
        Insert: {
          amount_pence: number
          booking_id?: string | null
          created_at?: string
          currency?: Database["public"]["Enums"]["currency_code"]
          description?: string | null
          escrow_balance_after: number
          escrow_held_at?: string | null
          escrow_refunded_at?: string | null
          escrow_released_at?: string | null
          fee_pence?: number
          gateway_provider?: string | null
          gateway_reference?: string | null
          gateway_response?: Json | null
          id?: string
          idempotency_key?: string | null
          metadata?: Json
          profile_id: string
          status?: Database["public"]["Enums"]["transaction_status"]
          transaction_type: Database["public"]["Enums"]["transaction_type"]
          updated_at?: string
          wallet_balance_after: number
        }
        Update: {
          amount_pence?: number
          booking_id?: string | null
          created_at?: string
          currency?: Database["public"]["Enums"]["currency_code"]
          description?: string | null
          escrow_balance_after?: number
          escrow_held_at?: string | null
          escrow_refunded_at?: string | null
          escrow_released_at?: string | null
          fee_pence?: number
          gateway_provider?: string | null
          gateway_reference?: string | null
          gateway_response?: Json | null
          id?: string
          idempotency_key?: string | null
          metadata?: Json
          profile_id?: string
          status?: Database["public"]["Enums"]["transaction_status"]
          transaction_type?: Database["public"]["Enums"]["transaction_type"]
          updated_at?: string
          wallet_balance_after?: number
        }
        Relationships: [
          {
            foreignKeyName: "fk_transactions_booking"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_transactions_profile"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      trips: {
        Row: {
          created_at: string
          cruiser_id: string
          id: string
          operator_id: string | null
          status: string
        }
        Insert: {
          created_at?: string
          cruiser_id: string
          id?: string
          operator_id?: string | null
          status?: string
        }
        Update: {
          created_at?: string
          cruiser_id?: string
          id?: string
          operator_id?: string | null
          status?: string
        }
        Relationships: []
      }
      vehicle_telemetry_hev: {
        Row: {
          admin_notes: string | null
          coordinates: Json | null
          created_at: string
          flagged: boolean
          id: string
          operator_id: string
          reading_type: string
          recorded_at: string
          reviewed_at: string | null
          reviewed_by: string | null
          threshold: number | null
          value_numeric: number | null
          value_text: string | null
          vehicle_id: string
        }
        Insert: {
          admin_notes?: string | null
          coordinates?: Json | null
          created_at?: string
          flagged?: boolean
          id?: string
          operator_id: string
          reading_type: string
          recorded_at?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          threshold?: number | null
          value_numeric?: number | null
          value_text?: string | null
          vehicle_id: string
        }
        Update: {
          admin_notes?: string | null
          coordinates?: Json | null
          created_at?: string
          flagged?: boolean
          id?: string
          operator_id?: string
          reading_type?: string
          recorded_at?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          threshold?: number | null
          value_numeric?: number | null
          value_text?: string | null
          vehicle_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vehicle_telemetry_hev_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "operator_vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      verification_tokens: {
        Row: {
          attempts_count: number
          channel: string
          created_at: string
          expires_at: string
          id: string
          is_verified: boolean
          recipient: string
          token_hash: string
          user_id: string
        }
        Insert: {
          attempts_count?: number
          channel: string
          created_at?: string
          expires_at: string
          id?: string
          is_verified?: boolean
          recipient: string
          token_hash: string
          user_id: string
        }
        Update: {
          attempts_count?: number
          channel?: string
          created_at?: string
          expires_at?: string
          id?: string
          is_verified?: boolean
          recipient?: string
          token_hash?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "verification_tokens_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      wallet_transactions: {
        Row: {
          amount: number
          created_at: string
          description: string | null
          id: string
          metadata: Json | null
          provider: string | null
          reference: string | null
          type: string
          user_id: string
        }
        Insert: {
          amount: number
          created_at?: string
          description?: string | null
          id?: string
          metadata?: Json | null
          provider?: string | null
          reference?: string | null
          type: string
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          description?: string | null
          id?: string
          metadata?: Json | null
          provider?: string | null
          reference?: string | null
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      wallets: {
        Row: {
          balance: number
          created_at: string
          currency: string
          deficit_kobo: number | null
          escrow_balance: number
          id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          balance?: number
          created_at?: string
          currency?: string
          deficit_kobo?: number | null
          escrow_balance?: number
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          balance?: number
          created_at?: string
          currency?: string
          deficit_kobo?: number | null
          escrow_balance?: number
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      webhook_events: {
        Row: {
          event_type: string
          id: string
          idempotency_key: string | null
          processed_at: string
          processing_error: string | null
          raw_payload: Json | null
          reference: string
        }
        Insert: {
          event_type: string
          id?: string
          idempotency_key?: string | null
          processed_at?: string
          processing_error?: string | null
          raw_payload?: Json | null
          reference: string
        }
        Update: {
          event_type?: string
          id?: string
          idempotency_key?: string | null
          processed_at?: string
          processing_error?: string | null
          raw_payload?: Json | null
          reference?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      auto_release_escrow: { Args: never; Returns: undefined }
      cancel_booking_with_penalty: {
        Args: {
          p_booking_id: string
          p_forfeiture_app_fee_kobo: number
          p_forfeiture_driver_kobo: number
          p_forfeiture_maintenance_kobo: number
          p_forfeiture_platform_kobo: number
          p_penalty_kobo: number
          p_reason: string
          p_refund_kobo: number
          p_rider_id: string
        }
        Returns: undefined
      }
      compute_driver_badges: { Args: never; Returns: undefined }
      credit_rider_wallet: {
        Args: { p_amount_kobo: number; p_reference: string }
        Returns: undefined
      }
      debit_driver_wallet_for_withdrawal: {
        Args: {
          p_amount_kobo: number
          p_driver_id: string
          p_fee_kobo: number
          p_reference: string
        }
        Returns: undefined
      }
      debit_passenger_wallet: {
        Args: {
          p_amount_kobo: number
          p_booking_id: string
          p_description?: string
          p_user_id: string
        }
        Returns: Json
      }
      escrow_hold: {
        Args: {
          p_amount_pence: number
          p_booking_id: string
          p_idempotency: string
          p_profile_id: string
        }
        Returns: undefined
      }
      escrow_refund: {
        Args: {
          p_amount_pence: number
          p_booking_id: string
          p_idempotency: string
          p_passenger_id: string
        }
        Returns: undefined
      }
      escrow_release: {
        Args: {
          p_amount_pence: number
          p_booking_id: string
          p_driver_id: string
          p_fee_pence: number
          p_idempotency: string
          p_passenger_id: string
        }
        Returns: undefined
      }
      freeze_escrow_dissatisfied: {
        Args: { p_booking_id: string; p_reason: string; p_user_id: string }
        Returns: Json
      }
      generate_secure_otp: {
        Args: {
          p_channel: string
          p_cleartext_token: string
          p_recipient: string
          p_user_id: string
        }
        Returns: undefined
      }
      get_session_clip_count: {
        Args: { p_session_id: string }
        Returns: number
      }
      glydn_jwt_role: { Args: never; Returns: string }
      glydn_revoke_user_role: {
        Args: { target_user_id: string }
        Returns: undefined
      }
      glydn_set_user_role: {
        Args: { target_role: string; target_user_id: string }
        Returns: undefined
      }
      hold_booking_escrow: {
        Args: {
          p_booking_id: string
          p_buffer_escrow_kobo: number
          p_fare_escrow_kobo: number
          p_rider_id: string
        }
        Returns: string
      }
      hold_escrow: {
        Args: {
          p_amount: number
          p_booking_id: string
          p_hold_hours?: number
          p_profile_id: string
        }
        Returns: undefined
      }
      hold_escrow_for_booking:
        | {
            Args: {
              p_booking_id: string
              p_commission: number
              p_held_amount: number
              p_operator_id: string
              p_operator_net: number
              p_tax: number
              p_user_id: string
            }
            Returns: Json
          }
        | {
            Args: {
              p_booking_id: string
              p_commission: number
              p_held_amount: number
              p_operator_id: string
              p_operator_net: number
              p_tax: number
              p_user_id: string
            }
            Returns: Json
          }
      increment_wallet: {
        Args: { p_amount_kobo: number; p_user_id: string }
        Returns: number
      }
      increment_wallet_escrow_balance: {
        Args: { p_amount: number; p_wallet_id: string }
        Returns: undefined
      }
      nearest_online_drivers: {
        Args: {
          lat: number
          lng: number
          max_distance_meters?: number
          max_results?: number
        }
        Returns: {
          current_latitude: number
          current_longitude: number
          distance_meters: number
          full_name: string
          id: string
        }[]
      }
      refresh_loyalty_tier: {
        Args: { p_profile_id: string }
        Returns: undefined
      }
      release_booking_escrow: {
        Args: {
          p_booking_id: string
          p_driver_id: string
          p_net_driver_kobo: number
          p_platform_kobo: number
          p_refund_buffer_to_rider: number
          p_rider_id: string
        }
        Returns: undefined
      }
      release_escrow: {
        Args: { p_booking_id: string; p_to_driver?: boolean }
        Returns: undefined
      }
      release_escrow_for_booking: {
        Args: {
          p_booking_id: string
          p_fee_amount: number
          p_penalty_amount: number
          p_platform_amount: number
          p_refund_amount: number
        }
        Returns: Json
      }
      release_escrow_satisfied: {
        Args: { p_booking_id: string; p_user_id: string }
        Returns: Json
      }
      release_standby_seats: {
        Args: { p_schedule_id: string }
        Returns: undefined
      }
      reverse_driver_withdrawal_debit: {
        Args: {
          p_driver_id: string
          p_reference: string
          p_total_returned_kobo: number
        }
        Returns: undefined
      }
    }
    Enums: {
      booking_category: "SHARE" | "CHARTER"
      booking_status:
        | "PENDING"
        | "CONFIRMED"
        | "IN_PROGRESS"
        | "COMPLETED"
        | "CANCELLED"
        | "DISPUTED"
        | "NO_SHOW"
      booking_status_enum:
        | "pending"
        | "confirmed"
        | "active"
        | "completed"
        | "cancelled"
        | "disputed"
      cliqque_bill_split: "INITIATOR_FULL" | "EQUAL" | "MAJORITY"
      cliqque_cruise_status:
        | "DRAFT"
        | "AWAITING_ACCEPTANCE"
        | "CONFIRMED"
        | "ACTIVE_CRUISE"
        | "COMPLETED"
        | "CANCELLED"
        | "EXPIRED"
      cliqque_invite_status:
        | "PENDING"
        | "ACCEPTED"
        | "DECLINED"
        | "EXPIRED"
        | "REVOKED"
      cliqque_strike_reason:
        | "TIER_DROP"
        | "NO_SHOW"
        | "PAYMENT_FAILURE"
        | "CONDUCT_VIOLATION"
      cliqque_tier: "GOLD" | "DIAMOND" | "PLATINUM"
      cliqque_vehicle_class:
        | "CHARTER_SEDAN"
        | "CHARTER_SUV"
        | "CHARTER_MPV"
        | "CHARTER_MICROBUS"
        | "CHARTER_MINIBUS"
        | "CHARTER_MIDIBUS"
        | "CHARTER_TRANSIT_BUS"
      currency_code: "NGN" | "GBP" | "USD" | "GHS" | "KES"
      dispute_reason:
        | "OVERCHARGE"
        | "NO_SHOW"
        | "SAFETY"
        | "ROUTE_DEVIATION"
        | "VEHICLE_CONDITION"
        | "OTHER"
      dispute_status:
        | "OPEN"
        | "UNDER_REVIEW"
        | "RESOLVED"
        | "ESCALATED"
        | "CLOSED"
      driver_badge_enum: "bronze" | "silver" | "gold" | "diamond" | "platinum"
      escort_recording_mode: "audio" | "video" | "instinct"
      escrow_status_enum: "held" | "released" | "frozen" | "auto_released"
      kyc_status:
        | "UNVERIFIED"
        | "PENDING"
        | "VERIFIED"
        | "REJECTED"
        | "SUSPENDED"
      kyc_status_enum: "pending" | "verified" | "rejected" | "unverified"
      loyalty_tier: "BRONZE" | "SILVER" | "GOLD" | "DIAMOND" | "PLATINUM"
      loyalty_tier_enum: "bronze" | "silver" | "gold" | "diamond" | "platinum"
      post_visibility_enum: "public" | "followers" | "community"
      ride_class: "BUS" | "CAR"
      safety_activation_scope: "always" | "trips_only" | "manual"
      satisfaction_enum: "satisfied" | "dissatisfied" | "pending"
      surge_category: "A" | "B" | "C" | "D"
      surge_tier_label:
        | "NONE"
        | "LOW"
        | "MODERATE"
        | "HIGH"
        | "VERY_HIGH"
        | "CAPPED"
      transaction_status: "PENDING" | "COMPLETED" | "FAILED" | "REVERSED"
      transaction_type:
        | "TOPUP"
        | "DEBIT"
        | "REFUND"
        | "ESCROW_HOLD"
        | "ESCROW_RELEASE"
        | "ESCROW_REFUND"
        | "LOYALTY_CREDIT"
      trip_class_enum: "economy" | "business" | "first_class" | "premium"
      trip_type: "LINEAR" | "CURVY"
      user_role: "PASSENGER" | "DRIVER" | "ADMIN" | "SUPPORT"
      user_role_enum: "rider" | "driver" | "admin" | "marshal"
      vehicle_class:
        | "TRANSIT_BUS"
        | "MIDIBUS"
        | "MINIBUS"
        | "SALON"
        | "SUV"
        | "VAN"
        | "COASTER"
      vehicle_status:
        | "ACTIVE"
        | "INACTIVE"
        | "SUSPENDED"
        | "MAINTENANCE"
        | "DECOMMISSIONED"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      booking_category: ["SHARE", "CHARTER"],
      booking_status: [
        "PENDING",
        "CONFIRMED",
        "IN_PROGRESS",
        "COMPLETED",
        "CANCELLED",
        "DISPUTED",
        "NO_SHOW",
      ],
      booking_status_enum: [
        "pending",
        "confirmed",
        "active",
        "completed",
        "cancelled",
        "disputed",
      ],
      cliqque_bill_split: ["INITIATOR_FULL", "EQUAL", "MAJORITY"],
      cliqque_cruise_status: [
        "DRAFT",
        "AWAITING_ACCEPTANCE",
        "CONFIRMED",
        "ACTIVE_CRUISE",
        "COMPLETED",
        "CANCELLED",
        "EXPIRED",
      ],
      cliqque_invite_status: [
        "PENDING",
        "ACCEPTED",
        "DECLINED",
        "EXPIRED",
        "REVOKED",
      ],
      cliqque_strike_reason: [
        "TIER_DROP",
        "NO_SHOW",
        "PAYMENT_FAILURE",
        "CONDUCT_VIOLATION",
      ],
      cliqque_tier: ["GOLD", "DIAMOND", "PLATINUM"],
      cliqque_vehicle_class: [
        "CHARTER_SEDAN",
        "CHARTER_SUV",
        "CHARTER_MPV",
        "CHARTER_MICROBUS",
        "CHARTER_MINIBUS",
        "CHARTER_MIDIBUS",
        "CHARTER_TRANSIT_BUS",
      ],
      currency_code: ["NGN", "GBP", "USD", "GHS", "KES"],
      dispute_reason: [
        "OVERCHARGE",
        "NO_SHOW",
        "SAFETY",
        "ROUTE_DEVIATION",
        "VEHICLE_CONDITION",
        "OTHER",
      ],
      dispute_status: [
        "OPEN",
        "UNDER_REVIEW",
        "RESOLVED",
        "ESCALATED",
        "CLOSED",
      ],
      driver_badge_enum: ["bronze", "silver", "gold", "diamond", "platinum"],
      escort_recording_mode: ["audio", "video", "instinct"],
      escrow_status_enum: ["held", "released", "frozen", "auto_released"],
      kyc_status: [
        "UNVERIFIED",
        "PENDING",
        "VERIFIED",
        "REJECTED",
        "SUSPENDED",
      ],
      kyc_status_enum: ["pending", "verified", "rejected", "unverified"],
      loyalty_tier: ["BRONZE", "SILVER", "GOLD", "DIAMOND", "PLATINUM"],
      loyalty_tier_enum: ["bronze", "silver", "gold", "diamond", "platinum"],
      post_visibility_enum: ["public", "followers", "community"],
      ride_class: ["BUS", "CAR"],
      safety_activation_scope: ["always", "trips_only", "manual"],
      satisfaction_enum: ["satisfied", "dissatisfied", "pending"],
      surge_category: ["A", "B", "C", "D"],
      surge_tier_label: [
        "NONE",
        "LOW",
        "MODERATE",
        "HIGH",
        "VERY_HIGH",
        "CAPPED",
      ],
      transaction_status: ["PENDING", "COMPLETED", "FAILED", "REVERSED"],
      transaction_type: [
        "TOPUP",
        "DEBIT",
        "REFUND",
        "ESCROW_HOLD",
        "ESCROW_RELEASE",
        "ESCROW_REFUND",
        "LOYALTY_CREDIT",
      ],
      trip_class_enum: ["economy", "business", "first_class", "premium"],
      trip_type: ["LINEAR", "CURVY"],
      user_role: ["PASSENGER", "DRIVER", "ADMIN", "SUPPORT"],
      user_role_enum: ["rider", "driver", "admin", "marshal"],
      vehicle_class: [
        "TRANSIT_BUS",
        "MIDIBUS",
        "MINIBUS",
        "SALON",
        "SUV",
        "VAN",
        "COASTER",
      ],
      vehicle_status: [
        "ACTIVE",
        "INACTIVE",
        "SUSPENDED",
        "MAINTENANCE",
        "DECOMMISSIONED",
      ],
    },
  },
} as const
