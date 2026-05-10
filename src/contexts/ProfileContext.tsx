import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from './AuthContext'
import type { OnboardingData, GeneratedProgram } from '@/types/profile'
import type { DbUserProfile } from '@/types/database'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = supabase as any

interface ProfileCtx {
  profile:        DbUserProfile | null
  loading:        boolean
  saveOnboarding: (data: OnboardingData, program: GeneratedProgram) => Promise<string | null>
  refreshProfile: () => Promise<void>
}

const ProfileContext = createContext<ProfileCtx | null>(null)

export function ProfileProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [profile, setProfile] = useState<DbUserProfile | null>(null)
  const [loading, setLoading] = useState(true)

  const refreshProfile = useCallback(async () => {
    if (!user) { setProfile(null); setLoading(false); return }
    const { data } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle()
    setProfile(data ?? null)
    setLoading(false)
  }, [user])

  useEffect(() => {
    setLoading(true)
    refreshProfile()
  }, [refreshProfile])

  async function saveOnboarding(data: OnboardingData, program: GeneratedProgram): Promise<string | null> {
    if (!user) return 'Ej inloggad'

    // 1. Upsert user_profiles — map our field names to DB column names
    const { error: pErr } = await supabase
      .from('user_profiles')
      .upsert({
        user_id:              user.id,
        experience_level:     data.experience_level,
        days_per_week:        data.days_per_week,
        session_length:       String(data.session_length ?? 60), // DB stores as text
        primary_goal:         data.primary_goal,
        equipment_access:     data.equipment,                    // DB column = equipment_access
        preferred_equipment:  data.preferred_equipment,
        likes_cables:         data.likes_cables,
        avoid_equipment:      data.avoid_equipment ?? [],
        injuries:             data.injuries ?? '',
        split_preference:     data.split_preference,
        completed_onboarding: true,
      })
    if (pErr) return pErr.message

    // 2. Inaktivera gamla mesocycles (status = 'inactive')
    await db.from('mesocycles').update({ status: 'inactive' }).eq('user_id', user.id)

    // 3. Skapa nytt mesocycle — cast as any since our extra cols may not exist in base schema
    const { data: mc, error: mErr } = await db
      .from('mesocycles')
      .insert({
        user_id:       user.id,
        name:          program.name,
        total_weeks:   program.weeks,
        days_per_week: program.days_per_week,  // may not be in base schema
        split_type:    program.split_type,     // may not be in base schema
        status:        'active',
        started_at:    new Date().toISOString(),
      })
      .select()
      .single()

    if (mErr || !mc) return mErr?.message ?? 'Fel vid skapande av mesocycle'

    // 4. Spara workout_templates (custom table via migration)
    const templates = program.days.map(d => ({
      mesocycle_id: mc.id as string,
      day_number:   d.day_number,
      name:         d.name,
      exercises:    d.exercises,
    }))
    const { error: tErr } = await db.from('workout_templates').insert(templates)
    if (tErr) return tErr.message

    await refreshProfile()
    return null
  }

  return (
    <ProfileContext.Provider value={{ profile, loading, saveOnboarding, refreshProfile }}>
      {children}
    </ProfileContext.Provider>
  )
}

export function useProfile() {
  const ctx = useContext(ProfileContext)
  if (!ctx) throw new Error('useProfile must be inside ProfileProvider')
  return ctx
}
