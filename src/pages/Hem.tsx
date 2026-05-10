import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { useHistory } from '@/hooks/useHistory'
import { useActiveMesocycle } from '@/hooks/useMesocycle'

function formatDate(iso: string) {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000)
  if (diff === 0) return 'Idag'
  if (diff === 1) return 'Igår'
  if (diff < 7)  return `${diff} dagar sedan`
  return new Date(iso).toLocaleDateString('sv-SE', { day: 'numeric', month: 'short' })
}

function formatDuration(start: string, end: string | null) {
  if (!end) return '—'
  const min = Math.round((new Date(end).getTime() - new Date(start).getTime()) / 60000)
  return min < 60 ? `${min} min` : `${Math.floor(min / 60)}h ${min % 60}m`
}

const ACCENT = [
  { border: 'border-neon-pink/30',   text: 'text-neon-pink'   },
  { border: 'border-neon-cyan/30',   text: 'text-neon-cyan'   },
  { border: 'border-neon-purple/30', text: 'text-neon-purple' },
  { border: 'border-neon-green/30',  text: 'text-neon-green'  },
]

export default function Hem() {
  const { user, signOut } = useAuth()
  const { workouts, loading: histLoading } = useHistory(5)
  const { meso, loading: mesoLoading }    = useActiveMesocycle()
  const navigate = useNavigate()

  const greeting = (() => {
    const h = new Date().getHours()
    if (h < 12) return 'God morgon'
    if (h < 18) return 'God eftermiddag'
    return 'God kväll'
  })()

  const thisWeek = workouts.filter(w =>
    (Date.now() - new Date(w.started_at).getTime()) / 86400000 <= 7
  ).length

  const totalSets = workouts.reduce((a, w) => a + w.totalSets, 0)

  // Nästa passdag baserat på tränade veckodagar
  const nextDay = (() => {
    if (!meso || meso.days.length === 0) return null
    const completedThisWeek = workouts.filter(w =>
      (Date.now() - new Date(w.started_at).getTime()) / 86400000 <= 7
    ).length
    return meso.days[completedThisWeek % meso.days.length]
  })()

  return (
    <div className="px-4 pt-14 pb-4 space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p className="section-label">{greeting}</p>
          <h1 className="heading-gradient text-3xl">Hej! 👋</h1>
          <p className="text-white/40 text-xs font-mono truncate max-w-[200px]">{user?.email}</p>
        </div>
        <button onClick={signOut} className="text-white/30 text-xs font-mono tap-highlight hover:text-white/60 mt-1">
          Logga ut
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Pass totalt',      value: String(workouts.length), color: 'text-neon-cyan'   },
          { label: 'Denna vecka',      value: String(thisWeek),        color: 'text-neon-pink'   },
          { label: 'Set loggade',      value: String(totalSets),       color: 'text-neon-purple' },
        ].map(s => (
          <div key={s.label} className="card p-4 text-center space-y-1">
            <p className={`font-display font-bold text-2xl ${s.color}`}>{s.value}</p>
            <p className="text-white/40 text-[10px] font-mono leading-tight">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Active program / next session */}
      {!mesoLoading && meso && (
        <div className="card p-4 space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <p className="section-label">Aktivt program</p>
              <p className="font-display font-semibold text-white mt-1">{meso.name}</p>
              <p className="text-white/40 text-xs font-mono">{meso.weeks} veckor · {meso.days_per_week} dagar/vecka</p>
            </div>
            <span className="badge-cyan">{meso.split_type}</span>
          </div>

          {nextDay && (
            <>
              <div className="h-px bg-border" />
              <div>
                <p className="section-label mb-2">Nästa pass → {nextDay.name}</p>
                <div className="space-y-1.5">
                  {(nextDay.exercises as any[]).slice(0, 4).map((ex: any) => (
                    <div key={ex.name} className="flex items-center justify-between">
                      <p className="text-white/70 text-sm font-display">{ex.name}</p>
                      <p className="text-white/40 text-xs font-mono">{ex.sets}×{ex.reps_range}</p>
                    </div>
                  ))}
                  {nextDay.exercises.length > 4 && (
                    <p className="text-white/30 text-xs font-mono">+{nextDay.exercises.length - 4} fler övningar…</p>
                  )}
                </div>
              </div>
              <button
                onClick={() => navigate('/trana')}
                className="btn-neon-pink w-full text-sm py-3"
              >
                Starta {nextDay.name} ⚡
              </button>
            </>
          )}
        </div>
      )}

      {!mesoLoading && !meso && (
        <button
          onClick={() => navigate('/trana')}
          className="btn-neon-pink w-full text-center"
        >
          Starta nytt pass ⚡
        </button>
      )}

      {/* Recent workouts */}
      <div className="space-y-3">
        <p className="section-label">Senaste passen</p>

        {histLoading && (
          <div className="space-y-2">
            {[1, 2, 3].map(i => <div key={i} className="card p-4 h-16 animate-pulse bg-surface-3" />)}
          </div>
        )}

        {!histLoading && workouts.length === 0 && (
          <div className="card p-6 text-center space-y-2">
            <p className="text-4xl">🏋️</p>
            <p className="text-white/50 text-sm font-mono">Inga pass än — dags att köra!</p>
          </div>
        )}

        {workouts.map((w, i) => {
          const c = ACCENT[i % ACCENT.length]
          return (
            <button
              key={w.id}
              onClick={() => navigate(`/pass/${w.id}`)}
              className={`card border-l-2 ${c.border} p-4 w-full flex items-center justify-between tap-highlight`}
            >
              <div className="text-left">
                <p className="font-display font-semibold text-white">{w.name}</p>
                <p className="text-white/40 text-xs font-mono mt-0.5">
                  {formatDate(w.started_at)} · {formatDuration(w.started_at, w.finished_at)}
                </p>
              </div>
              <div className="text-right">
                <p className={`font-mono font-bold ${c.text}`}>{w.totalSets}</p>
                <p className="text-white/30 text-[10px] font-mono">set</p>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
