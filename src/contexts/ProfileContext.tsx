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
import type { UserProfile, OnboardingData } from '@/types/profile'
import type { GeneratedProgram } from '@/types/profile'

interface ProfileCtx {
  profile:       UserProfile | null
  loading:       boolean
  saveOnboarding: (data: OnboardingData, program: GeneratedProgram) => Promise<string | null>
  refreshProfile: () => Promise<void>
}

const ProfileContext = createContext<ProfileCtx | null>(null)

export function ProfileProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)

  const refreshProfile = useCallback(async () => {
    if (!user) { setProfile(null); setLoading(false); return }
    const { data } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle()
    setProfile((data as UserProfile | null) ?? null)
    setLoading(false)
  }, [user])

  useEffect(() => {
    setLoading(true)
    refreshProfile()
  }, [refreshProfile])

  async function saveOnboarding(data: OnboardingData, program: GeneratedProgram): Promise<string | null> {
    if (!user) return 'Ej inloggad'

    // 1. Upsert profile
    const { error: pErr } = await supabase
      .from('user_profiles')
      .upsert({
        user_id: user.id,
        ...data,
        completed_onboarding: true,
      })
    if (pErr) return pErr.message

    // 2. Inaktivera gamla mesocycles
    await supabase.from('mesocycles').update({ is_active: false }).eq('user_id', user.id)

    // 3. Skapa nytt mesocycle
    const { data: mc, error: mErr } = await supabase
      .from('mesocycles')
      .insert({
        user_id:       user.id,
        name:          program.name,
        weeks:         program.weeks,
        days_per_week: program.days_per_week,
        split_type:    program.split_type,
        is_active:     true,
      })
      .select()
      .single()
    if (mErr || !mc) return mErr?.message ?? 'Fel vid skapande av program'

    // 4. Spara workout_templates
    const templates = program.days.map(d => ({
      mesocycle_id: mc.id,
      day_number:   d.day_number,
      name:         d.name,
      exercises:    d.exercises as unknown as import('@/types/database').Json,
    }))
    const { error: tErr } = await supabase.from('workout_templates').insert(templates)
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
