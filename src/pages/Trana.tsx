import { useState } from 'react'

const quickWorkouts = [
  { name: 'Överkropp A', exercises: 6, est: '50 min', color: 'border-neon-pink/30 text-neon-pink' },
  { name: 'Ben & Höft', exercises: 7, est: '60 min', color: 'border-neon-cyan/30 text-neon-cyan' },
  { name: 'Överkropp B', exercises: 5, est: '45 min', color: 'border-neon-purple/30 text-neon-purple' },
  { name: 'Helkropp', exercises: 8, est: '70 min', color: 'border-neon-green/30 text-neon-green' },
]

export default function Trana() {
  const [active, setActive] = useState(false)
  const [elapsed, _setElapsed] = useState('00:00')

  if (active) {
    return (
      <div className="px-4 pt-14 pb-4 space-y-6 animate-slide-up">
        {/* Timer */}
        <div className="card p-6 text-center space-y-2">
          <p className="section-label">Pågående pass</p>
          <p className="font-mono font-bold text-5xl text-neon-cyan shadow-neon-cyan">
            {elapsed}
          </p>
          <p className="text-white/40 text-sm">Överkropp A</p>
        </div>

        {/* Placeholder exercise list */}
        <div className="space-y-3">
          {['Bänkpress', 'Axelpress', 'Tricepspress', 'Rodd', 'Pull-ups'].map((ex, i) => (
            <div key={ex} className="card p-4 flex items-center gap-4">
              <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-mono font-bold
                ${i === 0 ? 'bg-neon-pink/20 text-neon-pink' : 'bg-surface-4 text-white/30'}`}>
                {i + 1}
              </span>
              <div className="flex-1">
                <p className="font-display font-semibold text-white">{ex}</p>
                <p className="text-white/40 text-xs font-mono">4 × 8–10</p>
              </div>
              <button className="badge-cyan py-1 px-3 text-xs">Logga</button>
            </div>
          ))}
        </div>

        <button
          onClick={() => setActive(false)}
          className="btn-ghost w-full text-red-400 border-red-900/40"
        >
          Avsluta pass
        </button>
      </div>
    )
  }

  return (
    <div className="px-4 pt-14 pb-4 space-y-6">
      {/* Header */}
      <div>
        <p className="section-label">Dags att</p>
        <h1 className="heading-gradient text-3xl">Träna</h1>
      </div>

      {/* Start empty workout */}
      <button
        onClick={() => setActive(true)}
        className="btn-neon-pink w-full text-lg py-4 flex items-center justify-center gap-2"
      >
        <span className="text-2xl">⚡</span> Starta tomt pass
      </button>

      {/* From program */}
      <div className="space-y-3">
        <p className="section-label">Från program</p>
        {quickWorkouts.map(w => (
          <button
            key={w.name}
            onClick={() => setActive(true)}
            className={`card border-l-2 ${w.color} p-4 w-full flex items-center justify-between tap-highlight`}
          >
            <div className="text-left">
              <p className="font-display font-semibold text-white">{w.name}</p>
              <p className="text-white/40 text-xs font-mono mt-0.5">
                {w.exercises} övningar · ca {w.est}
              </p>
            </div>
            <span className={`text-sm font-mono ${w.color.split(' ')[1]}`}>→</span>
          </button>
        ))}
      </div>
    </div>
  )
}
