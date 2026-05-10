import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import type { Mesocycle, WorkoutTemplate } from '@/types/database'
import type { TemplateExercise } from '@/types/profile'

export interface MesocycleWithDays extends Mesocycle {
  days: (WorkoutTemplate & { exercises: TemplateExercise[] })[]
}

export function useActiveMesocycle() {
  const { user } = useAuth()
  const [meso, setMeso]     = useState<MesocycleWithDays | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) { setLoading(false); return }
    let cancelled = false

    async function load() {
      const { data: mc } = await supabase
        .from('mesocycles')
        .select('*')
        .eq('user_id', user!.id)
        .eq('is_active', true)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle()

      if (!mc || cancelled) { setLoading(false); return }

      const { data: days } = await supabase
        .from('workout_templates')
        .select('*')
        .eq('mesocycle_id', mc.id)
        .order('day_number')

      if (!cancelled) {
        setMeso({
          ...mc,
          days: (days ?? []).map(d => ({
            ...d,
            exercises: d.exercises as unknown as TemplateExercise[],
          })),
        })
        setLoading(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [user])

  return { meso, loading }
}
