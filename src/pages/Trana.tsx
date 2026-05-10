import { useState } from 'react'
import { useWorkout } from '@/hooks/useWorkout'

const EXERCISE_LIBRARY = [
  'Bänkpress', 'Axelpress', 'Incline bänkpress', 'Dips',
  'Marklyft', 'Knäböj', 'Benpress', 'Rumänsk marklyft',
  'Pull-ups', 'Latsdrag', 'Rodd maskin', 'Sittande rodd',
  'Bicep curl', 'Hammer curl', 'Triceps pushdown', 'Skull crusher',
  'Löpband', 'Cykel', 'Rodd ergometer',
]

const QUICK_WORKOUTS = [
  { name: 'Överkropp A', exercises: ['Bänkpress', 'Axelpress', 'Pull-ups', 'Rodd maskin', 'Bicep curl', 'Triceps pushdown'] },
  { name: 'Ben & Höft', exercises: ['Knäböj', 'Benpress', 'Rumänsk marklyft', 'Marklyft'] },
  { name: 'Överkropp B', exercises: ['Incline bänkpress', 'Latsdrag', 'Sittande rodd', 'Dips', 'Hammer curl'] },
]

export default function Trana() {
  const { active, elapsed, startWorkout, addExercise, addSet, updateSet, saveSet, deleteSet, endWorkout, error } = useWorkout()
  const [showExPicker, setShowExPicker] = useState(false)
  const [exSearch, setExSearch] = useState('')
  const [expandedEx, setExpandedEx] = useState<string | null>(null)
  const [ending, setEnding] = useState(false)

  async function handleEnd() {
    setEnding(true)
    await endWorkout()
    setEnding(false)
  }

  async function handleQuickStart(template: typeof QUICK_WORKOUTS[0]) {
    await startWorkout(template.name)
    // exercises added after workout is created; need a small delay for state to settle
    // Instead we handle this by passing exercises via a callback pattern in the hook
    setTimeout(() => {
      template.exercises.forEach(ex => addExercise(ex))
    }, 50)
  }

  if (!active) {
    return (
      <div className="px-4 pt-14 pb-4 space-y-6">
        <div>
          <p className="section-label">Dags att</p>
          <h1 className="heading-gradient text-3xl">Träna</h1>
        </div>

        {error && (
          <p className="text-red-400 text-sm font-mono bg-red-950/40 border border-red-900/40 rounded-xl px-4 py-3">{error}</p>
        )}

        <button
          onClick={() => startWorkout('Eget pass')}
          className="btn-neon-pink w-full text-lg py-4 flex items-center justify-center gap-2"
        >
          <span className="text-2xl">⚡</span> Starta tomt pass
        </button>

        <div className="space-y-3">
          <p className="section-label">Starta från mall</p>
          {QUICK_WORKOUTS.map(w => (
            <button
              key={w.name}
              onClick={() => handleQuickStart(w)}
              className="card border-l-2 border-neon-cyan/30 p-4 w-full flex items-center justify-between tap-highlight"
            >
              <div className="text-left">
                <p className="font-display font-semibold text-white">{w.name}</p>
                <p className="text-white/40 text-xs font-mono mt-0.5">{w.exercises.length} övningar</p>
              </div>
              <span className="text-neon-cyan text-sm font-mono">→</span>
            </button>
          ))}
        </div>
      </div>
    )
  }

  const filteredLib = EXERCISE_LIBRARY.filter(e =>
    e.toLowerCase().includes(exSearch.toLowerCase()) &&
    !active.exercises.find(ex => ex.name === e)
  )

  return (
    <div className="px-4 pt-14 pb-4 space-y-4 animate-slide-up">
      {/* Timer header */}
      <div className="card p-4 flex items-center justify-between">
        <div>
          <p className="section-label">{active.name}</p>
          <p className="font-mono font-bold text-3xl text-neon-cyan" style={{ textShadow: '0 0 16px rgba(0,245,255,0.6)' }}>
            {elapsed}
          </p>
        </div>
        <button
          onClick={handleEnd}
          disabled={ending}
          className="btn-ghost text-sm py-2 px-4 text-red-400 border-red-900/40 disabled:opacity-50"
        >
          {ending ? '...' : 'Avsluta'}
        </button>
      </div>

      {error && (
        <p className="text-red-400 text-sm font-mono bg-red-950/40 border border-red-900/40 rounded-xl px-4 py-2">{error}</p>
      )}

      {/* Exercise blocks */}
      {active.exercises.map(ex => (
        <div key={ex.name} className="card overflow-hidden">
          {/* Exercise header */}
          <button
            onClick={() => setExpandedEx(expandedEx === ex.name ? null : ex.name)}
            className="w-full flex items-center justify-between p-4 tap-highlight"
          >
            <div className="text-left">
              <p className="font-display font-semibold text-white">{ex.name}</p>
              <p className="text-white/40 text-xs font-mono">{ex.sets.length} set · {ex.sets.filter(s => s.saved).length} loggade</p>
            </div>
            <span className={`text-white/40 transition-transform duration-200 ${expandedEx === ex.name ? 'rotate-180' : ''}`}>▾</span>
          </button>

          {expandedEx === ex.name && (
            <div className="border-t border-border">
              {/* Column headers */}
              <div className="grid grid-cols-[2rem_1fr_1fr_1fr_2.5rem] gap-2 px-4 py-2 bg-surface-3">
                <span className="section-label">Set</span>
                <span className="section-label text-center">Kg</span>
                <span className="section-label text-center">Reps</span>
                <span className="section-label text-center">RIR</span>
                <span />
              </div>

              {/* Set rows */}
              {ex.sets.map((s, idx) => (
                <SetRow
                  key={idx}
                  set={s}
                  idx={idx}
                  exerciseName={ex.name}
                  onUpdate={(patch) => updateSet(ex.name, idx, patch)}
                  onSave={() => saveSet(ex.name, idx)}
                  onDelete={() => deleteSet(ex.name, idx)}
                />
              ))}

              {/* Add set */}
              <div className="px-4 pb-4 pt-2">
                <button
                  onClick={() => addSet(ex.name)}
                  className="w-full py-2 rounded-xl border border-dashed border-neon-cyan/30 text-neon-cyan text-sm font-mono tap-highlight hover:border-neon-cyan/60 transition-colors"
                >
                  + Lägg till set
                </button>
              </div>
            </div>
          )}
        </div>
      ))}

      {/* Add exercise */}
      <button
        onClick={() => { setShowExPicker(true); setExSearch('') }}
        className="btn-ghost w-full text-sm"
      >
        + Lägg till övning
      </button>

      {/* Exercise picker modal */}
      {showExPicker && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-surface/90 backdrop-blur-md"
          onClick={e => { if (e.target === e.currentTarget) setShowExPicker(false) }}
        >
          <div className="flex-1 flex flex-col max-h-full overflow-hidden mt-16 mx-4 mb-4">
            <div className="card flex-1 flex flex-col overflow-hidden">
              <div className="p-4 border-b border-border flex items-center justify-between">
                <p className="font-display font-semibold text-white">Välj övning</p>
                <button onClick={() => setShowExPicker(false)} className="text-white/40 text-xl leading-none">✕</button>
              </div>
              <div className="p-3 border-b border-border">
                <input
                  autoFocus
                  type="search"
                  placeholder="Sök…"
                  value={exSearch}
                  onChange={e => setExSearch(e.target.value)}
                  className="input-field py-2"
                />
              </div>
              <div className="flex-1 overflow-y-auto divide-y divide-border">
                {filteredLib.map(name => (
                  <button
                    key={name}
                    onClick={() => { addExercise(name); setExpandedEx(name); setShowExPicker(false) }}
                    className="w-full text-left px-4 py-3.5 font-display font-medium text-white tap-highlight hover:bg-surface-3 transition-colors"
                  >
                    {name}
                  </button>
                ))}
                {filteredLib.length === 0 && (
                  <p className="text-white/30 text-sm text-center py-8 font-mono">Ingen matchning</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ── SetRow ─────────────────────────────────────────────────────────────────
interface SetRowProps {
  set: { setNumber: number; weightKg: number | null; reps: number | null; rir: number | null; saved: boolean }
  idx: number
  exerciseName: string
  onUpdate: (patch: { weightKg?: number | null; reps?: number | null; rir?: number | null; saved?: boolean }) => void
  onSave: () => void
  onDelete: () => void
}

function SetRow({ set, onUpdate, onSave, onDelete }: SetRowProps) {
  const [saving, setSaving] = useState(false)

  async function handleSave() {
    setSaving(true)
    await onSave()
    setSaving(false)
  }

  return (
    <div className={`grid grid-cols-[2rem_1fr_1fr_1fr_2.5rem] gap-2 px-4 py-2 items-center transition-colors
      ${set.saved ? 'bg-neon-cyan/5' : ''}`}>
      {/* Set number */}
      <span className={`font-mono text-sm font-bold text-center ${set.saved ? 'text-neon-cyan' : 'text-white/40'}`}>
        {set.setNumber}
      </span>

      {/* Kg */}
      <input
        type="number"
        inputMode="decimal"
        placeholder="—"
        value={set.weightKg ?? ''}
        onChange={e => onUpdate({ weightKg: e.target.value ? Number(e.target.value) : null, saved: false })}
        className="bg-surface-3 rounded-lg px-2 py-1.5 text-center text-sm font-mono text-white border border-border focus:border-neon-cyan/50 outline-none w-full"
      />

      {/* Reps */}
      <input
        type="number"
        inputMode="numeric"
        placeholder="—"
        value={set.reps ?? ''}
        onChange={e => onUpdate({ reps: e.target.value ? Number(e.target.value) : null, saved: false })}
        className="bg-surface-3 rounded-lg px-2 py-1.5 text-center text-sm font-mono text-white border border-border focus:border-neon-cyan/50 outline-none w-full"
      />

      {/* RIR */}
      <input
        type="number"
        inputMode="numeric"
        placeholder="—"
        min={0}
        max={5}
        value={set.rir ?? ''}
        onChange={e => onUpdate({ rir: e.target.value ? Number(e.target.value) : null, saved: false })}
        className="bg-surface-3 rounded-lg px-2 py-1.5 text-center text-sm font-mono text-white border border-border focus:border-neon-cyan/50 outline-none w-full"
      />

      {/* Actions */}
      <div className="flex items-center justify-end gap-1">
        {!set.saved ? (
          <button
            onClick={handleSave}
            disabled={saving}
            className="w-8 h-8 rounded-lg bg-neon-cyan/20 border border-neon-cyan/40 text-neon-cyan text-xs font-mono flex items-center justify-center tap-highlight disabled:opacity-40"
            title="Spara set"
          >
            {saving ? '…' : '✓'}
          </button>
        ) : (
          <button
            onClick={onDelete}
            className="w-8 h-8 rounded-lg bg-surface-3 border border-border text-white/30 text-xs flex items-center justify-center tap-highlight hover:text-red-400 hover:border-red-900/40 transition-colors"
            title="Ta bort"
          >
            ✕
          </button>
        )}
      </div>
    </div>
  )
}
