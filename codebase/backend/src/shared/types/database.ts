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
    PostgrestVersion: "14.18"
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
      activity_events: {
        Row: {
          created_at: string
          id: string
          ref_id: string
          ref_type: string
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          ref_id: string
          ref_type: string
          type: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          ref_id?: string
          ref_type?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      audit_logs: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          id: string
          metadata: NonNullable<Json>
          target_id: string | null
          target_type: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          id?: string
          metadata?: NonNullable<Json>
          target_id?: string | null
          target_type: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          id?: string
          metadata?: NonNullable<Json>
          target_id?: string | null
          target_type?: string
        }
        Relationships: []
      }
      availability_slots: {
        Row: {
          created_at: string
          ends_at: string
          id: string
          professional_id: string
          starts_at: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          ends_at: string
          id?: string
          professional_id: string
          starts_at: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          ends_at?: string
          id?: string
          professional_id?: string
          starts_at?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "availability_slots_professional_id_fkey"
            columns: ["professional_id"]
            isOneToOne: false
            referencedRelation: "professional_profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      booking_requests: {
        Row: {
          consumer_id: string
          created_at: string
          decided_at: string | null
          id: string
          message: string | null
          professional_id: string
          slot_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          consumer_id: string
          created_at?: string
          decided_at?: string | null
          id?: string
          message?: string | null
          professional_id: string
          slot_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          consumer_id?: string
          created_at?: string
          decided_at?: string | null
          id?: string
          message?: string | null
          professional_id?: string
          slot_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "booking_requests_professional_id_fkey"
            columns: ["professional_id"]
            isOneToOne: false
            referencedRelation: "professional_profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "booking_requests_slot_id_professional_id_fkey"
            columns: ["slot_id", "professional_id"]
            isOneToOne: false
            referencedRelation: "availability_slots"
            referencedColumns: ["id", "professional_id"]
          },
        ]
      }
      checkins: {
        Row: {
          created_at: string
          feeling: string | null
          id: string
          intensity: number | null
          note: string | null
          tags: string[]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          feeling?: string | null
          id?: string
          intensity?: number | null
          note?: string | null
          tags?: string[]
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          feeling?: string | null
          id?: string
          intensity?: number | null
          note?: string | null
          tags?: string[]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      consent_records: {
        Row: {
          created_at: string
          granted: boolean
          id: string
          key: string
          user_id: string
          version: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          granted: boolean
          id?: string
          key: string
          user_id: string
          version: number
        }
        Update: {
          created_at?: string
          granted?: boolean
          id?: string
          key?: string
          user_id?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "consent_records_key_version_fkey"
            columns: ["key", "version"]
            isOneToOne: false
            referencedRelation: "consent_versions"
            referencedColumns: ["key", "version"]
          },
        ]
      }
      consent_versions: {
        Row: {
          created_at: string
          document_path: string
          id: string
          key: string
          published_at: string
          required: boolean
          summary: string
          title: string
          updated_at: string
          version: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          document_path: string
          id?: string
          key: string
          published_at?: string
          required: boolean
          summary: string
          title: string
          updated_at?: string
          version: number
        }
        Update: {
          created_at?: string
          document_path?: string
          id?: string
          key?: string
          published_at?: string
          required?: boolean
          summary?: string
          title?: string
          updated_at?: string
          version?: number
        }
        Relationships: []
      }
      credential_reviews: {
        Row: {
          created_at: string
          decision: string
          id: string
          internal_notes: string | null
          professional_id: string
          reviewer_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          decision: string
          id?: string
          internal_notes?: string | null
          professional_id: string
          reviewer_id?: string | null
        }
        Update: {
          created_at?: string
          decision?: string
          id?: string
          internal_notes?: string | null
          professional_id?: string
          reviewer_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "credential_reviews_professional_id_fkey"
            columns: ["professional_id"]
            isOneToOne: false
            referencedRelation: "professional_profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      exercise_completions: {
        Row: {
          completed_at: string
          created_at: string
          exercise_id: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string
          created_at?: string
          exercise_id: string
          id?: string
          user_id: string
        }
        Update: {
          completed_at?: string
          created_at?: string
          exercise_id?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "exercise_completions_exercise_id_fkey"
            columns: ["exercise_id"]
            isOneToOne: false
            referencedRelation: "exercises"
            referencedColumns: ["id"]
          },
        ]
      }
      exercises: {
        Row: {
          created_at: string
          deleted_at: string | null
          duration_minutes: number
          id: string
          is_demo: boolean
          published_at: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          slug: string
          status: string
          steps: NonNullable<Json>
          summary: string
          title: string
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          deleted_at?: string | null
          duration_minutes?: number
          id?: string
          is_demo?: boolean
          published_at?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          slug: string
          status?: string
          steps?: NonNullable<Json>
          summary?: string
          title: string
          type: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          deleted_at?: string | null
          duration_minutes?: number
          id?: string
          is_demo?: boolean
          published_at?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          slug?: string
          status?: string
          steps?: NonNullable<Json>
          summary?: string
          title?: string
          type?: string
          updated_at?: string
        }
        Relationships: []
      }
      lesson_exercises: {
        Row: {
          created_at: string
          exercise_id: string
          lesson_id: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          exercise_id: string
          lesson_id: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          exercise_id?: string
          lesson_id?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "lesson_exercises_exercise_id_fkey"
            columns: ["exercise_id"]
            isOneToOne: false
            referencedRelation: "exercises"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lesson_exercises_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      lesson_progress: {
        Row: {
          completed_at: string | null
          created_at: string
          lesson_id: string
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          lesson_id: string
          status: string
          updated_at?: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          lesson_id?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lesson_progress_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      lessons: {
        Row: {
          body_md: string
          created_at: string
          deleted_at: string | null
          id: string
          is_demo: boolean
          published_at: string | null
          reading_minutes: number
          reviewed_at: string | null
          reviewed_by: string | null
          slug: string
          status: string
          summary: string
          title: string
          topic_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body_md?: string
          created_at?: string
          deleted_at?: string | null
          id?: string
          is_demo?: boolean
          published_at?: string | null
          reading_minutes?: number
          reviewed_at?: string | null
          reviewed_by?: string | null
          slug: string
          status?: string
          summary?: string
          title: string
          topic_id: string
          updated_at?: string
        }
        Update: {
          body_md?: string
          created_at?: string
          deleted_at?: string | null
          id?: string
          is_demo?: boolean
          published_at?: string | null
          reading_minutes?: number
          reviewed_at?: string | null
          reviewed_by?: string | null
          slug?: string
          status?: string
          summary?: string
          title?: string
          topic_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "lessons_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "topics"
            referencedColumns: ["id"]
          },
        ]
      }
      private_entries: {
        Row: {
          content: NonNullable<Json>
          created_at: string
          exercise_id: string | null
          id: string
          kind: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content: NonNullable<Json>
          created_at?: string
          exercise_id?: string | null
          id?: string
          kind: string
          updated_at?: string
          user_id: string
        }
        Update: {
          content?: NonNullable<Json>
          created_at?: string
          exercise_id?: string | null
          id?: string
          kind?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "private_entries_exercise_id_fkey"
            columns: ["exercise_id"]
            isOneToOne: false
            referencedRelation: "exercises"
            referencedColumns: ["id"]
          },
        ]
      }
      professional_profiles: {
        Row: {
          approach: string | null
          bio: string | null
          cancellation_policy: string | null
          city: string | null
          created_at: string
          display_name: string
          fee_pkr: number | null
          gender: string
          is_demo: boolean
          languages: string[]
          professional_type: string
          session_formats: string[]
          session_minutes: number
          specialties: string[]
          title: string | null
          updated_at: string
          user_id: string
          verification_status: string
          verified_at: string | null
          verified_by: string | null
        }
        ComputedFields: never
        Insert: {
          approach?: string | null
          bio?: string | null
          cancellation_policy?: string | null
          city?: string | null
          created_at?: string
          display_name: string
          fee_pkr?: number | null
          gender?: string
          is_demo?: boolean
          languages?: string[]
          professional_type: string
          session_formats?: string[]
          session_minutes?: number
          specialties?: string[]
          title?: string | null
          updated_at?: string
          user_id: string
          verification_status?: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Update: {
          approach?: string | null
          bio?: string | null
          cancellation_policy?: string | null
          city?: string | null
          created_at?: string
          display_name?: string
          fee_pkr?: number | null
          gender?: string
          is_demo?: boolean
          languages?: string[]
          professional_type?: string
          session_formats?: string[]
          session_minutes?: number
          specialties?: string[]
          title?: string | null
          updated_at?: string
          user_id?: string
          verification_status?: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          deletion_requested_at: string | null
          display_name: string | null
          id: string
          onboarding_completed_at: string | null
          onboarding_intents: string[]
          save_private_entries: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          deletion_requested_at?: string | null
          display_name?: string | null
          id: string
          onboarding_completed_at?: string | null
          onboarding_intents?: string[]
          save_private_entries?: boolean
          updated_at?: string
        }
        Update: {
          created_at?: string
          deletion_requested_at?: string | null
          display_name?: string | null
          id?: string
          onboarding_completed_at?: string | null
          onboarding_intents?: string[]
          save_private_entries?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      topics: {
        Row: {
          created_at: string
          description: string
          id: string
          name: string
          slug: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string
          id?: string
          name: string
          slug: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          name?: string
          slug?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          granted_by: string | null
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          granted_by?: string | null
          role: string
          user_id: string
        }
        Update: {
          created_at?: string
          granted_by?: string | null
          role?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: { Args: { role: string }; Returns: boolean }
      request_booking: {
        Args: { message: string; slot_id: string }
        Returns: {
          consumer_id: string
          created_at: string
          decided_at: string | null
          id: string
          message: string | null
          professional_id: string
          slot_id: string
          status: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "booking_requests"
          isOneToOne: true
          isSetofReturn: false
        }
      }
    }
    Enums: {
      [_ in never]: never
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
    Enums: {},
  },
} as const
