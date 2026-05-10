import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import type { Workout, LoggedSet } from '@/types/database'

export interface WorkoutWithSets extends Workout {
  sets: LoggedSet[]
  totalSets: number
  exerciseCount: number
}

export function useHistory(limit = 10) {
  const { user } = useAuth()
  const [workouts, setWorkouts] = useState<WorkoutWithSets[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!user) return
    let cancelled = false

    async function load() {
      setLoading(true)
      const { data: ws, error: wErr } = await supabase
        .from('workouts')
        .select('*')
        .eq('user_id', user!.id)
        .not('finished_at', 'is', null)
        .order('started_at', { ascending: false })
        .limit(limit)

      if (wErr || !ws) { if (!cancelled) setError(wErr?.message ?? 'Fel'); setLoading(false); return }

      const ids = ws.map(w => w.id)
      const { data: sets } = await supabase
        .from('logged_sets')
        .select('*')
        .in('workout_id', ids)
        .order('set_number', { ascending: true })

      if (!cancelled) {
        const setsByWorkout = (sets ?? []).reduce<Record<string, LoggedSet[]>>((acc, s) => {
          ;(acc[s.workout_id] ??= []).push(s)
          return acc
        }, {})

        setWorkouts(ws.map(w => {
          const s = setsByWorkout[w.id] ?? []
          const exNames = [...new Set(s.map(x => x.exercise_name))]
          return { ...w, sets: s, totalSets: s.length, exerciseCount: exNames.length }
        }))
        setLoading(false)
      }
    }

    load()
    return () => { cancelled = true }
  }, [user, limit])

  return { workouts, loading, error }
}

export function useWorkoutDetail(workoutId: string | null) {
  const [workout, setWorkout] = useState<Workout | null>(null)
  const [sets, setSets] = useState<LoggedSet[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!workoutId) return
    let cancelled = false
    setLoading(true)

    async function load() {
      const [{ data: w }, { data: s }] = await Promise.all([
        supabase.from('workouts').select('*').eq('id', workoutId!).single(),
        supabase.from('logged_sets').select('*').eq('workout_id', workoutId!).order('exercise_name').order('set_number'),
      ])
      if (!cancelled) {
        setWorkout(w ?? null)
        setSets(s ?? [])
        setLoading(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [workoutId])

  // Group by exercise name
  const byExercise = sets.reduce<Record<string, LoggedSet[]>>((acc, s) => {
    ;(acc[s.exercise_name] ??= []).push(s)
    return acc
  }, {})

  return { workout, byExercise, loading }
}
