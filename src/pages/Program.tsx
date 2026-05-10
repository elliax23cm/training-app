import { useNavigate } from 'react-router-dom'
import { useActiveMesocycle } from '@/hooks/useMesocycle'

const DAY_COLORS = [
  { border: 'border-neon-pink/30',   badge: 'badge-pink',   text: 'text-neon-pink'   },
  { border: 'border-neon-cyan/30',   badge: 'badge-cyan',   text: 'text-neon-cyan'   },
  { border: 'border-neon-purple/30', badge: 'badge-purple', text: 'text-neon-purple' },
  { border: 'border-neon-green/30',  badge: 'badge-green',  text: 'text-neon-green'  },
]

export default function Program() {
  const { meso, loading } = useActiveMesocycle()
  const navigate = useNavigate()

  if (loading) {
    return (
      <div className="px-4 pt-14 space-y-4 animate-pulse">
        <div className="h-8 bg-surface-3 rounded-xl w-1/2" />
        {[1, 2, 3].map(i => <div key={i} className="h-24 bg-surface-3 rounded-2xl" />)}
      </div>
    )
  }

  if (!meso) {
    return (
      <div className="px-4 pt-14 pb-4 text-center space-y-4">
        <p className="text-6xl mt-10">📋</p>
        <p className="font-display font-semibold text-white text-xl">Inget aktivt program</p>
        <p className="text-white/40 text-sm font-mono">Slutför onboarding för att generera ett program.</p>
      </div>
    )
  }

  return (
    <div className="px-4 pt-14 pb-4 space-y-6">
      {/* Header */}
      <div>
        <p className="section-label">Aktivt program</p>
        <h1 className="font-display font-bold text-2xl text-white mt-1">{meso.name}</h1>
        <div className="flex gap-2 mt-2 flex-wrap">
          <span className="badge-cyan">{meso.split_type}</span>
          <span className="badge-purple">{meso.weeks} veckor</span>
          <span className="badge-pink">{meso.days_per_week} dagar/vecka</span>
        </div>
      </div>

      {/* Days */}
      <div className="space-y-4">
        <p className="section-label">Träningsdagar</p>
        {meso.days.map((day, i) => {
          const c = DAY_COLORS[i % DAY_COLORS.length]
          return (
            <div key={day.id} className={`card border-l-2 ${c.border} overflow-hidden`}>
              {/* Day header */}
              <div className="p-4 flex items-center justify-between border-b border-border">
                <div>
                  <p className="font-display font-bold text-white">{day.name}</p>
                  <p className="text-white/40 text-xs font-mono mt-0.5">Dag {day.day_number}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={c.badge}>{day.exercises.length} övn.</span>
                  <button
                    onClick={() => navigate('/trana')}
                    className={`text-xs font-mono tap-highlight ${c.text}`}
                  >
                    Träna →
                  </button>
                </div>
              </div>

              {/* Exercise list */}
              <div className="divide-y divide-border/50">
                {day.exercises.map((ex, ei) => (
                  <div key={ei} className="px-4 py-2.5 flex items-center justify-between">
                    <div>
                      <p className="font-display font-medium text-white text-sm">{ex.name}</p>
                      <p className="text-white/30 text-[10px] font-mono capitalize">{ex.muscle}</p>
                    </div>
                    <div className="text-right">
                      <p className={`font-mono text-sm font-bold ${c.text}`}>{ex.sets}×{ex.reps_range}</p>
                      <p className="text-white/30 text-[10px] font-mono">RIR {ex.rir_target}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
