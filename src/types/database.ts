export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      exercise_feedback: {
        Row: {
          created_at: string | null
          exercise_id: string
          id: string
          mesocycle_id: string
          performance: number | null
          pump: number | null
          soreness: number | null
          user_id: string
          week_number: number
        }
        Insert: {
          created_at?: string | null
          exercise_id: string
          id?: string
          mesocycle_id: string
          performance?: number | null
          pump?: number | null
          soreness?: number | null
          user_id: string
          week_number: number
        }
        Update: {
          created_at?: string | null
          exercise_id?: string
          id?: string
          mesocycle_id?: string
          performance?: number | null
          pump?: number | null
          soreness?: number | null
          user_id?: string
          week_number?: number
        }
        Relationships: []
      }
      exercises: {
        Row: {
          created_at: string | null
          created_by: string | null
          equipment: string
          id: string
          is_custom: boolean | null
          muscle_group: string
          name: string
          secondary_muscles: string[] | null
        }
        Insert: {
          created_at?: string | null
          created_by?: string | null
          equipment: string
          id?: string
          is_custom?: boolean | null
          muscle_group: string
          name: string
          secondary_muscles?: string[] | null
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          equipment?: string
          id?: string
          is_custom?: boolean | null
          muscle_group?: string
          name?: string
          secondary_muscles?: string[] | null
        }
        Relationships: []
      }
      logged_sets: {
        Row: {
          exercise_id: string
          id: string
          performed_at: string | null
          reps: number | null
          rir: number | null
          session_id: string
          set_number: number
          weight_kg: number | null
        }
        Insert: {
          exercise_id: string
          id?: string
          performed_at?: string | null
          reps?: number | null
          rir?: number | null
          session_id: string
          set_number: number
          weight_kg?: number | null
        }
        Update: {
          exercise_id?: string
          id?: string
          performed_at?: string | null
          reps?: number | null
          rir?: number | null
          session_id?: string
          set_number?: number
          weight_kg?: number | null
        }
        Relationships: []
      }
      mesocycles: {
        Row: {
          current_week: number | null
          ended_at: string | null
          id: string
          name: string
          program_id: string | null
          started_at: string | null
          status: string | null
          total_weeks: number | null
          user_id: string
        }
        Insert: {
          current_week?: number | null
          ended_at?: string | null
          id?: string
          name: string
          program_id?: string | null
          started_at?: string | null
          status?: string | null
          total_weeks?: number | null
          user_id: string
        }
        Update: {
          current_week?: number | null
          ended_at?: string | null
          id?: string
          name?: string
          program_id?: string | null
          started_at?: string | null
          status?: string | null
          total_weeks?: number | null
          user_id?: string
        }
        Relationships: []
      }
      program_day_exercises: {
        Row: {
          exercise_id: string
          id: string
          order_index: number
          program_day_id: string
          target_rep_max: number | null
          target_rep_min: number | null
          target_rir: number | null
          target_sets: number | null
        }
        Insert: {
          exercise_id: string
          id?: string
          order_index: number
          program_day_id: string
          target_rep_max?: number | null
          target_rep_min?: number | null
          target_rir?: number | null
          target_sets?: number | null
        }
        Update: {
          exercise_id?: string
          id?: string
          order_index?: number
          program_day_id?: string
          target_rep_max?: number | null
          target_rep_min?: number | null
          target_rir?: number | null
          target_sets?: number | null
        }
        Relationships: []
      }
      program_days: {
        Row: {
          day_number: number
          id: string
          name: string
          program_id: string
        }
        Insert: {
          day_number: number
          id?: string
          name: string
          program_id: string
        }
        Update: {
          day_number?: number
          id?: string
          name?: string
          program_id?: string
        }
        Relationships: []
      }
      programs: {
        Row: {
          created_at: string | null
          created_by: string | null
          days_per_week: number
          description: string | null
          id: string
          is_template: boolean | null
          name: string
          split_type: string
        }
        Insert: {
          created_at?: string | null
          created_by?: string | null
          days_per_week: number
          description?: string | null
          id?: string
          is_template?: boolean | null
          name: string
          split_type: string
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          days_per_week?: number
          description?: string | null
          id?: string
          is_template?: boolean | null
          name?: string
          split_type?: string
        }
        Relationships: []
      }
      sessions: {
        Row: {
          id: string
          mesocycle_id: string | null
          notes: string | null
          performed_at: string | null
          program_day_id: string | null
          user_id: string
          week_number: number | null
        }
        Insert: {
          id?: string
          mesocycle_id?: string | null
          notes?: string | null
          performed_at?: string | null
          program_day_id?: string | null
          user_id: string
          week_number?: number | null
        }
        Update: {
          id?: string
          mesocycle_id?: string | null
          notes?: string | null
          performed_at?: string | null
          program_day_id?: string | null
          user_id?: string
          week_number?: number | null
        }
        Relationships: []
      }
      user_profiles: {
        Row: {
          avoid_equipment: string[] | null
          completed_onboarding: boolean | null
          created_at: string | null
          days_per_week: number | null
          equipment_access: string | null
          experience_level: string | null
          id: string
          injuries: string | null
          likes_cables: string | null
          preferred_equipment: string | null
          primary_goal: string | null
          session_length: string | null
          split_preference: string | null
          user_id: string
        }
        Insert: {
          avoid_equipment?: string[] | null
          completed_onboarding?: boolean | null
          created_at?: string | null
          days_per_week?: number | null
          equipment_access?: string | null
          experience_level?: string | null
          id?: string
          injuries?: string | null
          likes_cables?: string | null
          preferred_equipment?: string | null
          primary_goal?: string | null
          session_length?: string | null
          split_preference?: string | null
          user_id: string
        }
        Update: {
          avoid_equipment?: string[] | null
          completed_onboarding?: boolean | null
          created_at?: string | null
          days_per_week?: number | null
          equipment_access?: string | null
          experience_level?: string | null
          id?: string
          injuries?: string | null
          likes_cables?: string | null
          preferred_equipment?: string | null
          primary_goal?: string | null
          session_length?: string | null
          split_preference?: string | null
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

// Convenience row types
export type DbSession        = Database['public']['Tables']['sessions']['Row']
export type DbLoggedSet      = Database['public']['Tables']['logged_sets']['Row']
export type DbMesocycle      = Database['public']['Tables']['mesocycles']['Row']
export type DbUserProfile    = Database['public']['Tables']['user_profiles']['Row']
export type DbExercise       = Database['public']['Tables']['exercises']['Row']
export type DbProgramDay     = Database['public']['Tables']['program_days']['Row']
