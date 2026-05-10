import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = supabase as any

export interface WorkoutSummary {
  id: string
  name: string
  started_at: string
  finished_at: string | null
  totalSets: number
  exerciseCount: number
}

export interface LoggedSetRow {
  id: string
  session_id: string
  exercise_name: string
  set_number: number
  weight_kg: number | null
  reps: number | null
  rir: number | null
}

export function useHistory(limit = 10) {
  const { user } = useAuth()
  const [workouts, setWorkouts] = useState<WorkoutSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!user) { setLoading(false); return }
    let cancelled = false

    async function load() {
      setLoading(true)
      // sessions table: performed_at = started_at, notes = name
      const { data: sessions, error: sErr } = await db
        .from('sessions')
        .select('*')
        .eq('user_id', user!.id)
        .order('performed_at', { ascending: false })
        .limit(limit)

      if (sErr || !sessions) {
        if (!cancelled) { setError(sErr?.message ?? 'Fel'); setLoading(false) }
        return
      }

      const ids: string[] = sessions.map((s: { id: string }) => s.id)

      const { data: sets } = await db
        .from('logged_sets')
        .select('*')
        .in('session_id', ids)

      if (!cancelled) {
        const setsBySession = ((sets ?? []) as Array<{ session_id: string }>)
          .reduce<Record<string, typeof sets>>((acc, s) => {
            ;(acc[s.session_id] ??= []).push(s)
            return acc
          }, {})

        setWorkouts(sessions.map((s: { id: string; notes: string | null; performed_at: string | null }) => {
          const sessionSets: Array<{ exercise_name?: string }> = setsBySession[s.id] ?? []
          const exNames = [...new Set(sessionSets.map(x => x.exercise_name).filter(Boolean))]
          return {
            id: s.id,
            name: s.notes ?? 'Pass',
            started_at: s.performed_at ?? new Date().toISOString(),
            finished_at: null,
            totalSets: sessionSets.length,
            exerciseCount: exNames.length,
          } satisfies WorkoutSummary
        }))
        setLoading(false)
      }
    }

    load()
    return () => { cancelled = true }
  }, [user, limit])

  return { workouts, loading, error }
}

export function useWorkoutDetail(sessionId: string | null) {
  const [workout, setWorkout] = useState<WorkoutSummary | null>(null)
  const [sets, setSets]       = useState<LoggedSetRow[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!sessionId) return
    let cancelled = false
    setLoading(true)

    async function load() {
      const [{ data: s }, { data: rawSets }] = await Promise.all([
        db.from('sessions').select('*').eq('id', sessionId!).single(),
        db.from('logged_sets').select('*').eq('session_id', sessionId!).order('set_number'),
      ])
      if (!cancelled) {
        if (s) {
          setWorkout({
            id: s.id,
            name: s.notes ?? 'Pass',
            started_at: s.performed_at ?? new Date().toISOString(),
            finished_at: null,
            totalSets: (rawSets ?? []).length,
            exerciseCount: [...new Set((rawSets ?? []).map((x: { exercise_name?: string }) => x.exercise_name).filter(Boolean))].length,
          })
        }
        setSets(rawSets ?? [])
        setLoading(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [sessionId])

  const byExercise = sets.reduce<Record<string, LoggedSetRow[]>>((acc, s) => {
    const key = s.exercise_name ?? 'Okänd'
    ;(acc[key] ??= []).push(s)
    return acc
  }, {})

  return { workout, byExercise, loading }
}
