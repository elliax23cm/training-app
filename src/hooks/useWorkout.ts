import { useState, useRef, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'

// DB uses 'sessions' for workouts and 'logged_sets' with session_id + exercise_id.
// We use (supabase as any) for tables not yet in our DB type (workout_sessions view)
// and fall back to the sessions table for storage.

export interface SetEntry {
  id?: string
  setNumber: number
  weightKg: number | null
  reps: number | null
  rir: number | null
  saved: boolean
}

export interface ExerciseBlock {
  name: string
  sets: SetEntry[]
}

export interface ActiveWorkout {
  id: string
  name: string
  startedAt: Date
  exercises: ExerciseBlock[]
}

interface UseWorkout {
  active: ActiveWorkout | null
  elapsed: string
  startWorkout: (name: string) => Promise<void>
  addExercise: (name: string) => void
  addSet: (exerciseName: string) => void
  updateSet: (exerciseName: string, setIdx: number, patch: Partial<SetEntry>) => void
  saveSet: (exerciseName: string, setIdx: number) => Promise<void>
  deleteSet: (exerciseName: string, setIdx: number) => Promise<void>
  endWorkout: () => Promise<string | null>
  error: string | null
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = supabase as any

export function useWorkout(): UseWorkout {
  const { user } = useAuth()
  const [active, setActive] = useState<ActiveWorkout | null>(null)
  const [elapsed, setElapsed] = useState('00:00')
  const [error, setError] = useState<string | null>(null)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    if (!active) {
      if (intervalRef.current) clearInterval(intervalRef.current)
      setElapsed('00:00')
      return
    }
    intervalRef.current = setInterval(() => {
      const diff = Math.floor((Date.now() - active.startedAt.getTime()) / 1000)
      const m = String(Math.floor(diff / 60)).padStart(2, '0')
      const s = String(diff % 60).padStart(2, '0')
      setElapsed(`${m}:${s}`)
    }, 1000)
    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [active?.id])

  async function startWorkout(name: string) {
    if (!user) return
    setError(null)
    // Store as a session; name is stored in notes since sessions table has no name col
    const { data, error: err } = await db
      .from('sessions')
      .insert({ user_id: user.id, notes: name, performed_at: new Date().toISOString() })
      .select()
      .single()

    if (err || !data) { setError(err?.message ?? 'Kunde inte starta pass'); return }
    setActive({ id: data.id, name, startedAt: new Date(data.performed_at), exercises: [] })
  }

  function addExercise(name: string) {
    setActive(prev => {
      if (!prev || prev.exercises.find(e => e.name === name)) return prev
      return { ...prev, exercises: [...prev.exercises, { name, sets: [] }] }
    })
  }

  function addSet(exerciseName: string) {
    setActive(prev => {
      if (!prev) return prev
      return {
        ...prev,
        exercises: prev.exercises.map(ex => {
          if (ex.name !== exerciseName) return ex
          const last = ex.sets[ex.sets.length - 1]
          return {
            ...ex,
            sets: [...ex.sets, {
              setNumber: ex.sets.length + 1,
              weightKg: last?.weightKg ?? null,
              reps: last?.reps ?? null,
              rir: last?.rir ?? null,
              saved: false,
            }],
          }
        }),
      }
    })
  }

  function updateSet(exerciseName: string, setIdx: number, patch: Partial<SetEntry>) {
    setActive(prev => {
      if (!prev) return prev
      return {
        ...prev,
        exercises: prev.exercises.map(ex => {
          if (ex.name !== exerciseName) return ex
          return { ...ex, sets: ex.sets.map((s, i) => i === setIdx ? { ...s, ...patch } : s) }
        }),
      }
    })
  }

  const saveSet = useCallback(async (exerciseName: string, setIdx: number) => {
    if (!active) return
    const ex = active.exercises.find(e => e.name === exerciseName)
    const s = ex?.sets[setIdx]
    if (!s) return
    setError(null)

    // Store exercise_name in a custom column via any cast
    const payload = {
      session_id: active.id,
      exercise_name: exerciseName, // extra field via any cast
      exercise_id: '00000000-0000-0000-0000-000000000000', // placeholder UUID
      set_number: s.setNumber,
      weight_kg: s.weightKg,
      reps: s.reps,
      rir: s.rir,
      performed_at: new Date().toISOString(),
    }

    if (s.id) {
      const { error: err } = await db.from('logged_sets')
        .update({ weight_kg: s.weightKg, reps: s.reps, rir: s.rir })
        .eq('id', s.id)
      if (err) { setError(err.message); return }
    } else {
      const { data, error: err } = await db.from('logged_sets')
        .insert(payload).select().single()
      if (err || !data) { setError(err?.message ?? 'Fel'); return }
      setActive(prev => {
        if (!prev) return prev
        return {
          ...prev,
          exercises: prev.exercises.map(e => {
            if (e.name !== exerciseName) return e
            return {
              ...e,
              sets: e.sets.map((st, i) =>
                i === setIdx ? { ...st, id: data.id as string, saved: true } : st
              ),
            }
          }),
        }
      })
      return
    }
    updateSet(exerciseName, setIdx, { saved: true })
  }, [active])

  const deleteSet = useCallback(async (exerciseName: string, setIdx: number) => {
    if (!active) return
    const ex = active.exercises.find(e => e.name === exerciseName)
    const s = ex?.sets[setIdx]
    if (s?.id) await db.from('logged_sets').delete().eq('id', s.id)
    setActive(prev => {
      if (!prev) return prev
      return {
        ...prev,
        exercises: prev.exercises.map(e => {
          if (e.name !== exerciseName) return e
          const sets = e.sets.filter((_, i) => i !== setIdx)
            .map((st, i) => ({ ...st, setNumber: i + 1 }))
          return { ...e, sets }
        }),
      }
    })
  }, [active])

  async function endWorkout(): Promise<string | null> {
    if (!active) return null
    await db.from('sessions').update({ performed_at: new Date().toISOString() }).eq('id', active.id)
    const id = active.id
    setActive(null)
    return id
  }

  return { active, elapsed, startWorkout, addExercise, addSet, updateSet, saveSet, deleteSet, endWorkout, error }
}
