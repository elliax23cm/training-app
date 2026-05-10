export default function Hem() {
  const greeting = (() => {
    const h = new Date().getHours()
    if (h < 12) return 'God morgon'
    if (h < 18) return 'God eftermiddag'
    return 'God kväll'
  })()

  const stats = [
    { label: 'Träningspass', value: '24', color: 'text-neon-cyan' },
    { label: 'Den här veckan', value: '3', color: 'text-neon-pink' },
    { label: 'Streak', value: '7d', color: 'text-neon-purple' },
  ]

  const recent = [
    { name: 'Överkropp A', date: 'Igår', sets: 18, color: 'border-neon-pink/30' },
    { name: 'Ben & Höft', date: 'Måndag', sets: 22, color: 'border-neon-cyan/30' },
    { name: 'Överkropp B', date: 'Lördag', sets: 16, color: 'border-neon-purple/30' },
  ]

  return (
    <div className="px-4 pt-14 pb-4 space-y-6">
      {/* Header */}
      <div className="space-y-1">
        <p className="section-label">{greeting}</p>
        <h1 className="heading-gradient text-3xl">Hej, Elliot 👋</h1>
        <p className="text-white/50 text-sm">Redo att krossa träningen idag?</p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-3">
        {stats.map(s => (
          <div key={s.label} className="card p-4 text-center space-y-1">
            <p className={`font-display font-bold text-2xl ${s.color}`}>{s.value}</p>
            <p className="text-white/40 text-[11px] font-mono leading-tight">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Progress week */}
      <div className="card p-4 space-y-3">
        <div className="flex items-center justify-between">
          <p className="section-label">Den här veckan</p>
          <span className="badge-cyan">3 / 4</span>
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: '75%' }} />
        </div>
        <p className="text-white/40 text-xs">1 pass kvar för att nå veckans mål</p>
      </div>

      {/* Recent workouts */}
      <div className="space-y-3">
        <p className="section-label">Senaste passen</p>
        {recent.map(w => (
          <div key={w.name} className={`card border-l-2 ${w.color} p-4 flex items-center justify-between tap-highlight`}>
            <div>
              <p className="font-display font-semibold text-white">{w.name}</p>
              <p className="text-white/40 text-xs font-mono mt-0.5">{w.date}</p>
            </div>
            <div className="text-right">
              <p className="font-mono font-medium text-white/70">{w.sets}</p>
              <p className="text-white/30 text-[10px] font-mono">set</p>
            </div>
          </div>
        ))}
      </div>

      {/* Quick start */}
      <button className="btn-neon-pink w-full text-center">
        Starta snabbpass ⚡
      </button>
    </div>
  )
}
