const programs = [
  {
    id: '1',
    name: 'Push / Pull / Legs',
    weeks: 8,
    daysPerWeek: 6,
    isActive: true,
    color: 'shadow-neon-pink border-neon-pink/20',
    accent: 'text-neon-pink',
    badge: 'badge-pink',
    progress: 45,
  },
  {
    id: '2',
    name: 'Styrka 5×5',
    weeks: 12,
    daysPerWeek: 3,
    isActive: false,
    color: 'border-neon-cyan/20',
    accent: 'text-neon-cyan',
    badge: 'badge-cyan',
    progress: 0,
  },
  {
    id: '3',
    name: 'Hypertrofi Bas',
    weeks: 6,
    daysPerWeek: 4,
    isActive: false,
    color: 'border-neon-purple/20',
    accent: 'text-neon-purple',
    badge: 'badge-purple',
    progress: 0,
  },
]

export default function Program() {
  return (
    <div className="px-4 pt-14 pb-4 space-y-6">
      {/* Header */}
      <div className="flex items-end justify-between">
        <div>
          <p className="section-label">Mina program</p>
          <h1 className="font-display font-bold text-2xl text-white mt-1">Program</h1>
        </div>
        <button className="btn-ghost text-sm py-2 px-4">+ Nytt</button>
      </div>

      {/* Active program */}
      {programs.filter(p => p.isActive).map(p => (
        <div key={p.id} className={`card border ${p.color} p-5 space-y-4`}>
          <div className="flex items-start justify-between">
            <div>
              <span className={p.badge}>Aktiv</span>
              <h2 className="font-display font-bold text-xl text-white mt-2">{p.name}</h2>
            </div>
            <span className={`font-mono text-sm ${p.accent}`}>{p.weeks}v</span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-surface-3 rounded-xl p-3 text-center">
              <p className={`font-display font-bold text-lg ${p.accent}`}>{p.daysPerWeek}</p>
              <p className="text-white/40 text-[10px] font-mono">dagar/vecka</p>
            </div>
            <div className="bg-surface-3 rounded-xl p-3 text-center">
              <p className={`font-display font-bold text-lg ${p.accent}`}>{p.progress}%</p>
              <p className="text-white/40 text-[10px] font-mono">klart</p>
            </div>
          </div>
          <div className="space-y-1.5">
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${p.progress}%` }} />
            </div>
          </div>
          <button className="btn-neon-pink w-full text-sm py-2.5">Fortsätt program →</button>
        </div>
      ))}

      {/* Other programs */}
      <div className="space-y-3">
        <p className="section-label">Övriga program</p>
        {programs.filter(p => !p.isActive).map(p => (
          <div key={p.id} className={`card border ${p.color} p-4 flex items-center justify-between tap-highlight`}>
            <div>
              <h3 className="font-display font-semibold text-white">{p.name}</h3>
              <p className="text-white/40 text-xs font-mono mt-0.5">{p.weeks}v · {p.daysPerWeek}d/v</p>
            </div>
            <span className={`font-mono text-xs ${p.accent}`}>Starta →</span>
          </div>
        ))}
      </div>
    </div>
  )
}
