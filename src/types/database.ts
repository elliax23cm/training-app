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
      workouts: {
        Row: {
          id: string
          user_id: string
          name: string
          started_at: string
          finished_at: string | null
          notes: string | null
          created_at: string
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
          id: string
          workout_id: string
          exercise_name: string
          set_number: number
          weight_kg: number | null
          reps: number | null
          rir: number | null
          created_at: string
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
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
  }
}

export type Workout    = Database['public']['Tables']['workouts']['Row']
export type LoggedSet  = Database['public']['Tables']['logged_sets']['Row']
export type Profile    = Database['public']['Tables']['profiles']['Row']
