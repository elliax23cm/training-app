import { useParams, useNavigate } from 'react-router-dom'
import { useWorkoutDetail } from '@/hooks/useHistory'

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString('sv-SE', {
    weekday: 'long', day: 'numeric', month: 'long',
    hour: '2-digit', minute: '2-digit',
  })
}

function formatDuration(start: string, end: string | null) {
  if (!end) return '—'
  const min = Math.round((new Date(end).getTime() - new Date(start).getTime()) / 60000)
  if (min < 60) return `${min} min`
  return `${Math.floor(min / 60)}h ${min % 60}m`
}

const accentColors = [
  { badge: 'badge-pink', num: 'text-neon-pink' },
  { badge: 'badge-cyan', num: 'text-neon-cyan' },
  { badge: 'badge-purple', num: 'text-neon-purple' },
  { badge: 'badge-green', num: 'text-neon-green' },
]

export default function WorkoutDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { workout, byExercise, loading } = useWorkoutDetail(id ?? null)

  if (loading) {
    return (
      <div className="px-4 pt-14 space-y-4 animate-pulse">
        <div className="h-8 bg-surface-3 rounded-xl w-1/2" />
        {[1, 2, 3].map(i => <div key={i} className="h-32 bg-surface-3 rounded-2xl" />)}
      </div>
    )
  }

  if (!workout) {
    return (
      <div className="px-4 pt-14 text-center space-y-4">
        <p className="text-white/40 font-mono">Passet hittades inte.</p>
        <button onClick={() => navigate(-1)} className="btn-ghost">← Tillbaka</button>
      </div>
    )
  }

  const exerciseNames = Object.keys(byExercise)
  const totalSets = Object.values(byExercise).reduce((a, s) => a + s.length, 0)
  const totalVolume = Object.values(byExercise).flat()
    .reduce((a, s) => a + (s.weight_kg ?? 0) * (s.reps ?? 0), 0)

  return (
    <div className="px-4 pt-14 pb-4 space-y-6 animate-fade-in">
      {/* Back */}
      <button onClick={() => navigate(-1)} className="text-white/40 text-sm font-mono tap-highlight hover:text-white/70 flex items-center gap-1">
        ← Tillbaka
      </button>

      {/* Header */}
      <div>
        <p className="section-label">{formatDateTime(workout.started_at)}</p>
        <h1 className="font-display font-bold text-2xl text-white mt-1">{workout.name}</h1>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Varaktighet', value: formatDuration(workout.started_at, workout.finished_at), color: 'text-neon-cyan' },
          { label: 'Övningar', value: String(exerciseNames.length), color: 'text-neon-pink' },
          { label: 'Set totalt', value: String(totalSets), color: 'text-neon-purple' },
        ].map(s => (
          <div key={s.label} className="card p-3 text-center space-y-1">
            <p className={`font-display font-bold text-xl ${s.color}`}>{s.value}</p>
            <p className="text-white/40 text-[10px] font-mono leading-tight">{s.label}</p>
          </div>
        ))}
      </div>

      {totalVolume > 0 && (
        <div className="card p-4 flex items-center justify-between">
          <p className="section-label">Total volym (kg × reps)</p>
          <p className="font-mono font-bold text-neon-green text-lg">
            {totalVolume.toLocaleString('sv-SE')} kg
          </p>
        </div>
      )}

      {/* Exercises */}
      <div className="space-y-4">
        <p className="section-label">Loggade set per övning</p>

        {exerciseNames.length === 0 && (
          <div className="card p-6 text-center">
            <p className="text-white/40 font-mono text-sm">Inga set loggades i detta pass.</p>
          </div>
        )}

        {exerciseNames.map((name, ei) => {
          const sets = byExercise[name]
          const c = accentColors[ei % accentColors.length]
          const bestSet = sets.reduce((best, s) => {
            const vol = (s.weight_kg ?? 0) * (s.reps ?? 0)
            const bestVol = (best.weight_kg ?? 0) * (best.reps ?? 0)
            return vol > bestVol ? s : best
          }, sets[0])

          return (
            <div key={name} className="card overflow-hidden">
              {/* Exercise header */}
              <div className="p-4 border-b border-border flex items-center justify-between">
                <div>
                  <p className="font-display font-semibold text-white">{name}</p>
                  {bestSet?.weight_kg && (
                    <p className="text-white/40 text-xs font-mono mt-0.5">
                      Bästa: {bestSet.weight_kg} kg × {bestSet.reps} reps
                    </p>
                  )}
                </div>
                <span className={c.badge}>{sets.length} set</span>
              </div>

              {/* Column headers */}
              <div className="grid grid-cols-4 gap-2 px-4 py-2 bg-surface-3">
                <span className="section-label">Set</span>
                <span className="section-label text-center">Kg</span>
                <span className="section-label text-center">Reps</span>
                <span className="section-label text-center">RIR</span>
              </div>

              {/* Set rows */}
              {sets.map((s, si) => (
                <div
                  key={s.id}
                  className={`grid grid-cols-4 gap-2 px-4 py-2.5 items-center border-t border-border/50
                    ${si % 2 === 0 ? '' : 'bg-surface-3/50'}`}
                >
                  <span className={`font-mono text-sm font-bold ${c.num}`}>{s.set_number}</span>
                  <span className="font-mono text-sm text-white text-center">{s.weight_kg ?? '—'}</span>
                  <span className="font-mono text-sm text-white text-center">{s.reps ?? '—'}</span>
                  <span className="font-mono text-sm text-white/50 text-center">{s.rir ?? '—'}</span>
                </div>
              ))}
            </div>
          )
        })}
      </div>
    </div>
  )
}
