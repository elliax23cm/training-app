export type ExperienceLevel   = 'beginner' | 'intermediate' | 'advanced'
export type PrimaryGoal       = 'hypertrophy' | 'strength' | 'both'
export type EquipmentAccess   = 'full_gym' | 'home' | 'free_weights'
export type PreferredEquipment = 'machines' | 'free_weights' | 'mixed'
export type CablePreference   = 'yes' | 'no' | 'doesnt_matter'
export type SplitPreference   = 'ppl' | 'upper_lower' | 'full_body' | 'auto'
export type AvoidEquipment    = 'smith' | 'machine' | 'cable' | 'none'

export interface UserProfile {
  user_id:              string
  experience_level:     ExperienceLevel | null
  days_per_week:        number | null
  session_length:       number | null
  primary_goal:         PrimaryGoal | null
  equipment:            EquipmentAccess | null
  preferred_equipment:  PreferredEquipment | null
  likes_cables:         CablePreference | null
  avoid_equipment:      AvoidEquipment[] | null
  injuries:             string | null
  split_preference:     SplitPreference | null
  completed_onboarding: boolean
  created_at:           string
  updated_at:           string
}

export type OnboardingData = Required<Omit<UserProfile,
  'user_id' | 'completed_onboarding' | 'created_at' | 'updated_at'
>>

// Generated program types
export interface TemplateExercise {
  name:       string
  sets:       number
  reps_range: string
  rir_target: number
  muscle:     string
}

export interface WorkoutDay {
  day_number: number
  name:       string
  exercises:  TemplateExercise[]
}

export interface GeneratedProgram {
  name:          string
  split_type:    SplitPreference
  weeks:         number
  days_per_week: number
  days:          WorkoutDay[]
}
