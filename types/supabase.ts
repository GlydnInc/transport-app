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
      bookings: {
        Row: {
          base_fare: number
          cancel_reason: string | null
          cancelled_at: string | null
          category: Database["public"]["Enums"]["booking_category"]
          created_at: string
          destination_address: string
          destination_lat: number
          destination_lng: number
          discount_amount: number
          distance_fare: number
          distance_metres: number | null
          driver_id: string | null
          driver_rating_by_passenger: number | null
          dropped_off_at: string | null
          duration_seconds: number | null
          id: string
          origin_address: string
          origin_lat: number
          origin_lng: number
          passenger_id: string
          passenger_rating: number | null
          payment_reference: string | null
          picked_up_at: string | null
          platform_fee: number
          region_code: string
          ride_class: Database["public"]["Enums"]["ride_class"]
          route_polyline: string | null
          scheduled_at: string | null
          seats_booked: number
          seats_total: number
          status: Database["public"]["Enums"]["booking_status"]
          surge_amount: number
          tax_amount: number
          time_fare: number
          total_fare: number
          trip_type: Database["public"]["Enums"]["trip_type"]
          updated_at: string
          waypoints: Json | null
        }
        Insert: {
          base_fare: number
          cancel_reason?: string | null
          cancelled_at?: string | null
          category: Database["public"]["Enums"]["booking_category"]
          created_at?: string
          destination_address: string
          destination_lat: number
          destination_lng: number
          discount_amount?: number
          distance_fare?: number
          distance_metres?: number | null
          driver_id?: string | null
          driver_rating_by_passenger?: number | null
          dropped_off_at?: string | null
          duration_seconds?: number | null
          id?: string
          origin_address: string
          origin_lat: number
          origin_lng: number
          passenger_id: string
          passenger_rating?: number | null
          payment_reference?: string | null
          picked_up_at?: string | null
          platform_fee?: number
          region_code: string
          ride_class: Database["public"]["Enums"]["ride_class"]
          route_polyline?: string | null
          scheduled_at?: string | null
          seats_booked?: number
          seats_total?: number
          status?: Database["public"]["Enums"]["booking_status"]
          surge_amount?: number
          tax_amount?: number
          time_fare?: number
          total_fare: number
          trip_type: Database["public"]["Enums"]["trip_type"]
          updated_at?: string
          waypoints?: Json | null
        }
        Update: {
          base_fare?: number
          cancel_reason?: string | null
          cancelled_at?: string | null
          category?: Database["public"]["Enums"]["booking_category"]
          created_at?: string
          destination_address?: string
          destination_lat?: number
          destination_lng?: number
          discount_amount?: number
          distance_fare?: number
          distance_metres?: number | null
          driver_id?: string | null
          driver_rating_by_passenger?: number | null
          dropped_off_at?: string | null
          duration_seconds?: number | null
          id?: string
          origin_address?: string
          origin_lat?: number
          origin_lng?: number
          passenger_id?: string
          passenger_rating?: number | null
          payment_reference?: string | null
          picked_up_at?: string | null
          platform_fee?: number
          region_code?: string
          ride_class?: Database["public"]["Enums"]["ride_class"]
          route_polyline?: string | null
          scheduled_at?: string | null
          seats_booked?: number
          seats_total?: number
          status?: Database["public"]["Enums"]["booking_status"]
          surge_amount?: number
          tax_amount?: number
          time_fare?: number
          total_fare?: number
          trip_type?: Database["public"]["Enums"]["trip_type"]
          updated_at?: string
          waypoints?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "bookings_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_passenger_id_fkey"
            columns: ["passenger_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_region_code_fkey"
            columns: ["region_code"]
            isOneToOne: false
            referencedRelation: "regional_settings"
            referencedColumns: ["region_code"]
          },
        ]
      }
      disputes: {
        Row: {
          against: string
          booking_id: string
          category: string
          created_at: string
          description: string
          evidence_urls: Json | null
          id: string
          raised_by: string
          refund_amount: number | null
          resolution_note: string | null
          resolved_at: string | null
          resolved_by: string | null
          status: Database["public"]["Enums"]["dispute_status"]
          updated_at: string
        }
        Insert: {
          against: string
          booking_id: string
          category: string
          created_at?: string
          description: string
          evidence_urls?: Json | null
          id?: string
          raised_by: string
          refund_amount?: number | null
          resolution_note?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          status?: Database["public"]["Enums"]["dispute_status"]
          updated_at?: string
        }
        Update: {
          against?: string
          booking_id?: string
          category?: string
          created_at?: string
          description?: string
          evidence_urls?: Json | null
          id?: string
          raised_by?: string
          refund_amount?: number | null
          resolution_note?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          status?: Database["public"]["Enums"]["dispute_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "disputes_against_fkey"
            columns: ["against"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "disputes_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "disputes_raised_by_fkey"
            columns: ["raised_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "disputes_resolved_by_fkey"
            columns: ["resolved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          bonus_balance: number
          created_at: string
          current_lat: number | null
          current_lng: number | null
          driver_rating: number | null
          escrow_balance: number
          full_name: string | null
          id: string
          is_online: boolean | null
          kyc_document_ref: string | null
          kyc_status: Database["public"]["Enums"]["kyc_status"]
          location_updated_at: string | null
          loyalty_points: number
          loyalty_tier: Database["public"]["Enums"]["loyalty_tier"]
          phone: string | null
          preferred_ride_class: Database["public"]["Enums"]["ride_class"] | null
          region_code: string | null
          role: Database["public"]["Enums"]["user_role"]
          updated_at: string
          vehicle_class: Database["public"]["Enums"]["ride_class"] | null
          vehicle_model: string | null
          vehicle_plate: string | null
          wallet_balance: number
        }
        Insert: {
          avatar_url?: string | null
          bonus_balance?: number
          created_at?: string
          current_lat?: number | null
          current_lng?: number | null
          driver_rating?: number | null
          escrow_balance?: number
          full_name?: string | null
          id: string
          is_online?: boolean | null
          kyc_document_ref?: string | null
          kyc_status?: Database["public"]["Enums"]["kyc_status"]
          location_updated_at?: string | null
          loyalty_points?: number
          loyalty_tier?: Database["public"]["Enums"]["loyalty_tier"]
          phone?: string | null
          preferred_ride_class?:
            | Database["public"]["Enums"]["ride_class"]
            | null
          region_code?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string
          vehicle_class?: Database["public"]["Enums"]["ride_class"] | null
          vehicle_model?: string | null
          vehicle_plate?: string | null
          wallet_balance?: number
        }
        Update: {
          avatar_url?: string | null
          bonus_balance?: number
          created_at?: string
          current_lat?: number | null
          current_lng?: number | null
          driver_rating?: number | null
          escrow_balance?: number
          full_name?: string | null
          id?: string
          is_online?: boolean | null
          kyc_document_ref?: string | null
          kyc_status?: Database["public"]["Enums"]["kyc_status"]
          location_updated_at?: string | null
          loyalty_points?: number
          loyalty_tier?: Database["public"]["Enums"]["loyalty_tier"]
          phone?: string | null
          preferred_ride_class?:
            | Database["public"]["Enums"]["ride_class"]
            | null
          region_code?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string
          vehicle_class?: Database["public"]["Enums"]["ride_class"] | null
          vehicle_model?: string | null
          vehicle_plate?: string | null
          wallet_balance?: number
        }
        Relationships: [
          {
            foreignKeyName: "profiles_region_code_fkey"
            columns: ["region_code"]
            isOneToOne: false
            referencedRelation: "regional_settings"
            referencedColumns: ["region_code"]
          },
        ]
      }
      regional_settings: {
        Row: {
          active: boolean
          base_fare_pence: number
          created_at: string
          currency_code: string
          currency_symbol: string
          escrow_hold_hrs: number
          id: string
          per_km_pence: number
          per_min_pence: number
          platform_fee_bps: number
          region_code: string
          surge_multiplier: number
          tax_rate_bps: number
          updated_at: string
        }
        Insert: {
          active?: boolean
          base_fare_pence?: number
          created_at?: string
          currency_code?: string
          currency_symbol?: string
          escrow_hold_hrs?: number
          id?: string
          per_km_pence?: number
          per_min_pence?: number
          platform_fee_bps?: number
          region_code: string
          surge_multiplier?: number
          tax_rate_bps?: number
          updated_at?: string
        }
        Update: {
          active?: boolean
          base_fare_pence?: number
          created_at?: string
          currency_code?: string
          currency_symbol?: string
          escrow_hold_hrs?: number
          id?: string
          per_km_pence?: number
          per_min_pence?: number
          platform_fee_bps?: number
          region_code?: string
          surge_multiplier?: number
          tax_rate_bps?: number
          updated_at?: string
        }
        Relationships: []
      }
      transactions: {
        Row: {
          amount: number
          booking_id: string | null
          created_at: string
          currency_code: string
          escrow_release_due: string | null
          escrow_released_at: string | null
          fee: number
          id: string
          initiated_by: string | null
          net: number | null
          note: string | null
          profile_id: string
          provider: string
          provider_meta: Json | null
          provider_ref: string | null
          provider_status: string | null
          status: Database["public"]["Enums"]["transaction_status"]
          type: Database["public"]["Enums"]["transaction_type"]
          updated_at: string
        }
        Insert: {
          amount: number
          booking_id?: string | null
          created_at?: string
          currency_code?: string
          escrow_release_due?: string | null
          escrow_released_at?: string | null
          fee?: number
          id?: string
          initiated_by?: string | null
          net?: number | null
          note?: string | null
          profile_id: string
          provider?: string
          provider_meta?: Json | null
          provider_ref?: string | null
          provider_status?: string | null
          status?: Database["public"]["Enums"]["transaction_status"]
          type: Database["public"]["Enums"]["transaction_type"]
          updated_at?: string
        }
        Update: {
          amount?: number
          booking_id?: string | null
          created_at?: string
          currency_code?: string
          escrow_release_due?: string | null
          escrow_released_at?: string | null
          fee?: number
          id?: string
          initiated_by?: string | null
          net?: number | null
          note?: string | null
          profile_id?: string
          provider?: string
          provider_meta?: Json | null
          provider_ref?: string | null
          provider_status?: string | null
          status?: Database["public"]["Enums"]["transaction_status"]
          type?: Database["public"]["Enums"]["transaction_type"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "transactions_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_initiated_by_fkey"
            columns: ["initiated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      apply_wallet_transaction: {
        Args: {
          p_amount: number
          p_booking_id: string
          p_fee: number
          p_note: string
          p_profile_id: string
          p_provider_ref: string
          p_type: Database["public"]["Enums"]["transaction_type"]
        }
        Returns: {
          amount: number
          booking_id: string | null
          created_at: string
          currency_code: string
          escrow_release_due: string | null
          escrow_released_at: string | null
          fee: number
          id: string
          initiated_by: string | null
          net: number | null
          note: string | null
          profile_id: string
          provider: string
          provider_meta: Json | null
          provider_ref: string | null
          provider_status: string | null
          status: Database["public"]["Enums"]["transaction_status"]
          type: Database["public"]["Enums"]["transaction_type"]
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "transactions"
          isOneToOne: true
          isSetofReturn: false
        }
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
      release_escrow: {
        Args: { p_booking_id: string; p_to_driver?: boolean }
        Returns: undefined
      }
    }
    Enums: {
      booking_category: "SHARED" | "CHARTER"
      booking_status:
        | "PENDING"
        | "CONFIRMED"
        | "DRIVER_ASSIGNED"
        | "IN_TRANSIT"
        | "COMPLETED"
        | "CANCELLED"
        | "DISPUTED"
      dispute_status:
        | "OPEN"
        | "UNDER_REVIEW"
        | "RESOLVED_USER"
        | "RESOLVED_DRIVER"
        | "CLOSED"
      kyc_status: "UNVERIFIED" | "PENDING" | "VERIFIED" | "REJECTED"
      loyalty_tier: "BRONZE" | "SILVER" | "GOLD" | "PLATINUM"
      ride_class: "BUS" | "CAR"
      transaction_status:
        | "PENDING"
        | "ESCROW"
        | "SETTLED"
        | "REFUNDED"
        | "FAILED"
      transaction_type:
        | "TOP_UP"
        | "BOOKING_HOLD"
        | "BOOKING_RELEASE"
        | "BOOKING_REFUND"
        | "LOYALTY_CREDIT"
        | "WITHDRAWAL"
        | "DISPUTE_HOLD"
      trip_type: "LINEAR" | "CURVY"
      user_role: "PASSENGER" | "DRIVER" | "ADMIN" | "SUPPORT"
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
      booking_category: ["SHARED", "CHARTER"],
      booking_status: [
        "PENDING",
        "CONFIRMED",
        "DRIVER_ASSIGNED",
        "IN_TRANSIT",
        "COMPLETED",
        "CANCELLED",
        "DISPUTED",
      ],
      dispute_status: [
        "OPEN",
        "UNDER_REVIEW",
        "RESOLVED_USER",
        "RESOLVED_DRIVER",
        "CLOSED",
      ],
      kyc_status: ["UNVERIFIED", "PENDING", "VERIFIED", "REJECTED"],
      loyalty_tier: ["BRONZE", "SILVER", "GOLD", "PLATINUM"],
      ride_class: ["BUS", "CAR"],
      transaction_status: [
        "PENDING",
        "ESCROW",
        "SETTLED",
        "REFUNDED",
        "FAILED",
      ],
      transaction_type: [
        "TOP_UP",
        "BOOKING_HOLD",
        "BOOKING_RELEASE",
        "BOOKING_REFUND",
        "LOYALTY_CREDIT",
        "WITHDRAWAL",
        "DISPUTE_HOLD",
      ],
      trip_type: ["LINEAR", "CURVY"],
      user_role: ["PASSENGER", "DRIVER", "ADMIN", "SUPPORT"],
    },
  },
} as const
