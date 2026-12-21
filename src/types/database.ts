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
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      daily_checkins: {
        Row: {
          checkin_date: string
          energy: number | null
          id: string
          mood: number | null
          move_minutes: number
          notes: string | null
          reading_pages: number
          sleep_hours: number
          updated_at: string
          user_id: string
          water_glasses: number
        }
        ComputedFields: never
        Insert: {
          checkin_date: string
          energy?: number | null
          id?: string
          mood?: number | null
          move_minutes?: number
          notes?: string | null
          reading_pages?: number
          sleep_hours?: number
          updated_at?: string
          user_id: string
          water_glasses?: number
        }
        Update: {
          checkin_date?: string
          energy?: number | null
          id?: string
          mood?: number | null
          move_minutes?: number
          notes?: string | null
          reading_pages?: number
          sleep_hours?: number
          updated_at?: string
          user_id?: string
          water_glasses?: number
        }
        Relationships: []
      }
      events: {
        Row: {
          category: string
          created_at: string
          description: string | null
          ends_at: string
          id: string
          location: string | null
          priority: string
          recurrence_rule: string
          reminder_minutes: number | null
          starts_at: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          description?: string | null
          ends_at: string
          id?: string
          location?: string | null
          priority?: string
          recurrence_rule?: string
          reminder_minutes?: number | null
          starts_at: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          category?: string
          created_at?: string
          description?: string | null
          ends_at?: string
          id?: string
          location?: string | null
          priority?: string
          recurrence_rule?: string
          reminder_minutes?: number | null
          starts_at?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      goals: {
        Row: {
          category: string
          created_at: string
          id: string
          node_order: number
          parent_id: string | null
          progress: number
          status: string
          target_date: string | null
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          id?: string
          node_order?: number
          parent_id?: string | null
          progress?: number
          status?: string
          target_date?: string | null
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          category?: string
          created_at?: string
          id?: string
          node_order?: number
          parent_id?: string | null
          progress?: number
          status?: string
          target_date?: string | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "goals_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "goals"
            referencedColumns: ["id"]
          },
        ]
      }
      habits: {
        Row: {
          active: boolean
          category: string
          completed_dates: NonNullable<Json>
          created_at: string
          id: string
          streak: number
          target_per_week: number
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          category?: string
          completed_dates?: NonNullable<Json>
          created_at?: string
          id?: string
          streak?: number
          target_per_week?: number
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          active?: boolean
          category?: string
          completed_dates?: NonNullable<Json>
          created_at?: string
          id?: string
          streak?: number
          target_per_week?: number
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      module_entries: {
        Row: {
          created_at: string
          entry_date: string
          id: string
          meta: NonNullable<Json>
          metric_unit: string | null
          metric_value: number | null
          module_slug: string
          status: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          entry_date?: string
          id?: string
          meta?: NonNullable<Json>
          metric_unit?: string | null
          metric_value?: number | null
          module_slug: string
          status?: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          entry_date?: string
          id?: string
          meta?: NonNullable<Json>
          metric_unit?: string | null
          metric_value?: number | null
          module_slug?: string
          status?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      modules: {
        Row: {
          category: string
          config: NonNullable<Json>
          created_at: string
          enabled: boolean
          id: string
          position: number
          slug: string
          title_en: string
          title_fa: string
          updated_at: string
          user_id: string
          widget_size: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          config?: NonNullable<Json>
          created_at?: string
          enabled?: boolean
          id?: string
          position?: number
          slug: string
          title_en: string
          title_fa: string
          updated_at?: string
          user_id: string
          widget_size?: string
        }
        Update: {
          category?: string
          config?: NonNullable<Json>
          created_at?: string
          enabled?: boolean
          id?: string
          position?: number
          slug?: string
          title_en?: string
          title_fa?: string
          updated_at?: string
          user_id?: string
          widget_size?: string
        }
        Relationships: []
      }
      notification_settings: {
        Row: {
          daily_agenda_time: string
          default_reminder_minutes: number
          in_app_enabled: boolean
          push_enabled: boolean
          quiet_hours_end: string | null
          quiet_hours_start: string | null
          updated_at: string
          user_id: string
          weekly_planning_reminder: boolean
        }
        ComputedFields: never
        Insert: {
          daily_agenda_time?: string
          default_reminder_minutes?: number
          in_app_enabled?: boolean
          push_enabled?: boolean
          quiet_hours_end?: string | null
          quiet_hours_start?: string | null
          updated_at?: string
          user_id: string
          weekly_planning_reminder?: boolean
        }
        Update: {
          daily_agenda_time?: string
          default_reminder_minutes?: number
          in_app_enabled?: boolean
          push_enabled?: boolean
          quiet_hours_end?: string | null
          quiet_hours_start?: string | null
          updated_at?: string
          user_id?: string
          weekly_planning_reminder?: boolean
        }
        Relationships: []
      }
      notifications: {
        Row: {
          attempt_count: number
          body: string
          category: string
          created_at: string
          deep_link: string
          delivered_at: string | null
          delivery_status: string
          id: string
          is_read: boolean
          scheduled_for: string | null
          source_key: string | null
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attempt_count?: number
          body: string
          category?: string
          created_at?: string
          deep_link?: string
          delivered_at?: string | null
          delivery_status?: string
          id?: string
          is_read?: boolean
          scheduled_for?: string | null
          source_key?: string | null
          title: string
          user_id: string
        }
        Update: {
          attempt_count?: number
          body?: string
          category?: string
          created_at?: string
          deep_link?: string
          delivered_at?: string | null
          delivery_status?: string
          id?: string
          is_read?: boolean
          scheduled_for?: string | null
          source_key?: string | null
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          full_name: string | null
          id: string
          motto: string | null
          timezone: string
          updated_at: string
          word_of_year: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id: string
          motto?: string | null
          timezone?: string
          updated_at?: string
          word_of_year?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          motto?: string | null
          timezone?: string
          updated_at?: string
          word_of_year?: string
        }
        Relationships: []
      }
      push_subscriptions: {
        Row: {
          active: boolean
          auth_secret: string
          created_at: string
          device_label: string | null
          endpoint: string
          id: string
          last_seen_at: string
          p256dh: string
          platform: string | null
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          auth_secret: string
          created_at?: string
          device_label?: string | null
          endpoint: string
          id?: string
          last_seen_at?: string
          p256dh: string
          platform?: string | null
          user_agent?: string | null
          user_id: string
        }
        Update: {
          active?: boolean
          auth_secret?: string
          created_at?: string
          device_label?: string | null
          endpoint?: string
          id?: string
          last_seen_at?: string
          p256dh?: string
          platform?: string | null
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      tasks: {
        Row: {
          bucket: string
          completed: boolean
          completed_at: string | null
          created_at: string
          due_at: string | null
          id: string
          module_slug: string
          notes: string | null
          priority: string
          reminder_minutes: number | null
          scheduled_date: string | null
          source: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          bucket?: string
          completed?: boolean
          completed_at?: string | null
          created_at?: string
          due_at?: string | null
          id?: string
          module_slug?: string
          notes?: string | null
          priority?: string
          reminder_minutes?: number | null
          scheduled_date?: string | null
          source?: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          bucket?: string
          completed?: boolean
          completed_at?: string | null
          created_at?: string
          due_at?: string | null
          id?: string
          module_slug?: string
          notes?: string | null
          priority?: string
          reminder_minutes?: number | null
          scheduled_date?: string | null
          source?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_preferences: {
        Row: {
          calendar_system: string
          language: string
          move_goal_minutes: number
          sleep_goal_hours: number
          theme: string
          timezone: string
          updated_at: string
          user_id: string
          water_goal: number
        }
        ComputedFields: never
        Insert: {
          calendar_system?: string
          language?: string
          move_goal_minutes?: number
          sleep_goal_hours?: number
          theme?: string
          timezone?: string
          updated_at?: string
          user_id: string
          water_goal?: number
        }
        Update: {
          calendar_system?: string
          language?: string
          move_goal_minutes?: number
          sleep_goal_hours?: number
          theme?: string
          timezone?: string
          updated_at?: string
          user_id?: string
          water_goal?: number
        }
        Relationships: []
      }
      weekly_schedules: {
        Row: {
          category: string
          created_at: string
          day_index: number
          duration_hours: number
          event_id: string | null
          id: string
          is_recurring: boolean
          start_hour: number
          title: string
          updated_at: string
          user_id: string
          week_start: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          day_index: number
          duration_hours?: number
          event_id?: string | null
          id?: string
          is_recurring?: boolean
          start_hour: number
          title: string
          updated_at?: string
          user_id: string
          week_start: string
        }
        Update: {
          category?: string
          created_at?: string
          day_index?: number
          duration_hours?: number
          event_id?: string | null
          id?: string
          is_recurring?: boolean
          start_hour?: number
          title?: string
          updated_at?: string
          user_id?: string
          week_start?: string
        }
        Relationships: [
          {
            foreignKeyName: "weekly_schedules_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      enqueue_due_reminders: {
        Args: Record<PropertyKey, never>
        Returns: number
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
  public: {
    Enums: {},
  },
} as const
