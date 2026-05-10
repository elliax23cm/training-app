import { useState, useRef, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import type { LoggedSet } from '@/types/database'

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
    const { data, error: err } = await supabase
      .from('workouts')
      .insert({ user_id: user.id, name })
      .select()
      .single()

    if (err || !data) { setError(err?.message ?? 'Kunde inte starta pass'); return }

    setActive({ id: data.id, name: data.name, startedAt: new Date(data.started_at), exercises: [] })
  }

  function addExercise(name: string) {
    setActive(prev => {
      if (!prev) return prev
      if (prev.exercises.find(e => e.name === name)) return prev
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
          const prev_set = ex.sets[ex.sets.length - 1]
          return {
            ...ex,
            sets: [...ex.sets, {
              setNumber: ex.sets.length + 1,
              weightKg: prev_set?.weightKg ?? null,
              reps: prev_set?.reps ?? null,
              rir: prev_set?.rir ?? null,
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
          const sets = ex.sets.map((s, i) => i === setIdx ? { ...s, ...patch } : s)
          return { ...ex, sets }
        }),
      }
    })
  }

  const saveSet = useCallback(async (exerciseName: string, setIdx: number) => {
    if (!active) return
    const ex = active.exercises.find(e => e.name === exerciseName)
    if (!ex) return
    const s = ex.sets[setIdx]
    if (!s) return
    setError(null)

    if (s.id) {
      // update existing
      const { error: err } = await supabase
        .from('logged_sets')
        .update({ weight_kg: s.weightKg, reps: s.reps, rir: s.rir })
        .eq('id', s.id)
      if (err) { setError(err.message); return }
    } else {
      // insert new
      const { data, error: err } = await supabase
        .from('logged_sets')
        .insert({
          workout_id: active.id,
          exercise_name: exerciseName,
          set_number: s.setNumber,
          weight_kg: s.weightKg,
          reps: s.reps,
          rir: s.rir,
        })
        .select()
        .single()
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
                i === setIdx ? { ...st, id: (data as LoggedSet).id, saved: true } : st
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
    if (s?.id) {
      await supabase.from('logged_sets').delete().eq('id', s.id)
    }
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
    const { error: err } = await supabase
      .from('workouts')
      .update({ finished_at: new Date().toISOString() })
      .eq('id', active.id)
    if (err) { setError(err.message); return null }
    const id = active.id
    setActive(null)
    return id
  }

  return { active, elapsed, startWorkout, addExercise, addSet, updateSet, saveSet, deleteSet, endWorkout, error }
}
