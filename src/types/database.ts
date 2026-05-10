export type Json = string | number | boolean | null | { [key: string]: Json } | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          username: string | null
          full_name: string | null
          avatar_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['profiles']['Row'], 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['profiles']['Insert']>
      }
      exercises: {
        Row: {
          id: string
          name: string
          category: ExerciseCategory
          muscle_groups: string[]
          description: string | null
          instructions: string | null
          image_url: string | null
          created_by: string | null
          is_public: boolean
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['exercises']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['exercises']['Insert']>
      }
      programs: {
        Row: {
          id: string
          user_id: string
          name: string
          description: string | null
          weeks: number
          days_per_week: number
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['programs']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['programs']['Insert']>
      }
      workouts: {
        Row: {
          id: string
          user_id: string
          program_id: string | null
          name: string
          started_at: string
          finished_at: string | null
          notes: string | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['workouts']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['workouts']['Insert']>
      }
      workout_sets: {
        Row: {
          id: string
          workout_id: string
          exercise_id: string
          set_number: number
          reps: number | null
          weight_kg: number | null
          duration_seconds: number | null
          rpe: number | null
          completed: boolean
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['workout_sets']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['workout_sets']['Insert']>
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: {
      exercise_category: ExerciseCategory
    }
  }
}

export type ExerciseCategory =
  | 'styrka'
  | 'kondition'
  | 'rörlighet'
  | 'kropp'
  | 'olympic'
  | 'övrigt'

// Convenience row types
export type Profile     = Database['public']['Tables']['profiles']['Row']
export type Exercise    = Database['public']['Tables']['exercises']['Row']
export type Program     = Database['public']['Tables']['programs']['Row']
export type Workout     = Database['public']['Tables']['workouts']['Row']
export type WorkoutSet  = Database['public']['Tables']['workout_sets']['Row']
