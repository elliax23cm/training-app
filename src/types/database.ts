export type Json = string | number | boolean | null | { [key: string]: Json } | Json[]

export interface Database {
  public: {
    Tables: {
      user_profiles: {
        Row: {
          user_id:              string
          experience_level:     string | null
          days_per_week:        number | null
          session_length:       number | null
          primary_goal:         string | null
          equipment:            string | null
          preferred_equipment:  string | null
          likes_cables:         string | null
          avoid_equipment:      string[] | null
          injuries:             string | null
          split_preference:     string | null
          completed_onboarding: boolean
          created_at:           string
          updated_at:           string
        }
        Insert: Omit<Database['public']['Tables']['user_profiles']['Row'], 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['user_profiles']['Insert']>
      }
      workouts: {
        Row: {
          id:          string
          user_id:     string
          name:        string
          started_at:  string
          finished_at: string | null
          notes:       string | null
          created_at:  string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          started_at?: string
          finished_at?: string | null
          notes?: string | null
        }
        Update: Partial<Database['public']['Tables']['workouts']['Insert']>
      }
      logged_sets: {
        Row: {
          id:            string
          workout_id:    string
          exercise_name: string
          set_number:    number
          weight_kg:     number | null
          reps:          number | null
          rir:           number | null
          created_at:    string
        }
        Insert: {
          id?: string
          workout_id: string
          exercise_name: string
          set_number: number
          weight_kg?: number | null
          reps?: number | null
          rir?: number | null
        }
        Update: Partial<Database['public']['Tables']['logged_sets']['Insert']>
      }
      mesocycles: {
        Row: {
          id:            string
          user_id:       string
          name:          string
          weeks:         number
          days_per_week: number
          split_type:    string
          is_active:     boolean
          created_at:    string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          weeks: number
          days_per_week: number
          split_type: string
          is_active?: boolean
        }
        Update: Partial<Database['public']['Tables']['mesocycles']['Insert']>
      }
      workout_templates: {
        Row: {
          id:           string
          mesocycle_id: string
          day_number:   number
          name:         string
          exercises:    Json
          created_at:   string
        }
        Insert: {
          id?: string
          mesocycle_id: string
          day_number: number
          name: string
          exercises: Json
        }
        Update: Partial<Database['public']['Tables']['workout_templates']['Insert']>
      }
    }
    Views:     Record<string, never>
    Functions: Record<string, never>
    Enums:     Record<string, never>
  }
}

export type Workout         = Database['public']['Tables']['workouts']['Row']
export type LoggedSet       = Database['public']['Tables']['logged_sets']['Row']
export type Mesocycle       = Database['public']['Tables']['mesocycles']['Row']
export type WorkoutTemplate = Database['public']['Tables']['workout_templates']['Row']
