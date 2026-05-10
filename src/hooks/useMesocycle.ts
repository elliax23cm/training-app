import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import type { TemplateExercise } from '@/types/profile'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = supabase as any

export interface WorkoutDayWithExercises {
  id: string
  mesocycle_id: string
  day_number: number
  name: string
  exercises: TemplateExercise[]
  created_at: string
}

export interface MesocycleWithDays {
  id: string
  user_id: string
  name: string
  weeks: number
  days_per_week: number
  split_type: string
  is_active: boolean
  created_at: string
  days: WorkoutDayWithExercises[]
}

export function useActiveMesocycle() {
  const { user } = useAuth()
  const [meso, setMeso]       = useState<MesocycleWithDays | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) { setLoading(false); return }
    let cancelled = false

    async function load() {
      // Query mesocycles – use any cast since our extra columns (split_type, days_per_week etc.)
      // may live in the mesocycles table via our migration or via JSON metadata in name
      const { data: mc } = await db
        .from('mesocycles')
        .select('*')
        .eq('user_id', user!.id)
        .eq('status', 'active')
        .order('started_at', { ascending: false })
        .limit(1)
        .maybeSingle()

      if (!mc || cancelled) { setLoading(false); return }

      // workout_templates is our custom table added via migration
      const { data: days } = await db
        .from('workout_templates')
        .select('*')
        .eq('mesocycle_id', mc.id)
        .order('day_number')

      if (!cancelled) {
        setMeso({
          id:            mc.id,
          user_id:       mc.user_id,
          name:          mc.name,
          weeks:         mc.total_weeks ?? mc.weeks ?? 8,
          days_per_week: mc.days_per_week ?? 4,
          split_type:    mc.split_type ?? mc.status ?? '',
          is_active:     mc.status === 'active',
          created_at:    mc.started_at ?? new Date().toISOString(),
          days: (days ?? []).map((d: {
            id: string; mesocycle_id: string; day_number: number
            name: string; exercises: unknown; created_at: string
          }) => ({
            id:           d.id,
            mesocycle_id: d.mesocycle_id,
            day_number:   d.day_number,
            name:         d.name,
            exercises:    (d.exercises as TemplateExercise[]) ?? [],
            created_at:   d.created_at,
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
