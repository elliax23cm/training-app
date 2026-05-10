const PRs = [
  { exercise: 'Bänkpress', value: '100 kg', date: '3 dagar sedan', color: 'text-neon-pink', badge: 'badge-pink' },
  { exercise: 'Marklyft', value: '160 kg', date: '1 vecka sedan', color: 'text-neon-cyan', badge: 'badge-cyan' },
  { exercise: 'Knäböj', value: '130 kg', date: '2 veckor sedan', color: 'text-neon-purple', badge: 'badge-purple' },
  { exercise: 'Axelpress', value: '70 kg', date: '1 månad sedan', color: 'text-neon-green', badge: 'badge-green' },
]

const volumeWeeks = [40, 55, 48, 62, 70, 58, 75]
const max = Math.max(...volumeWeeks)

export default function Progress() {
  return (
    <div className="px-4 pt-14 pb-4 space-y-6">
      {/* Header */}
      <div>
        <p className="section-label">Din utveckling</p>
        <h1 className="font-display font-bold text-2xl text-white mt-1">Progress</h1>
      </div>

      {/* Volume chart (CSS bar chart) */}
      <div className="card p-4 space-y-4">
        <div className="flex items-center justify-between">
          <p className="section-label">Volym senaste 7 veckorna</p>
          <span className="badge-cyan">set totalt</span>
        </div>
        <div className="flex items-end gap-2 h-24">
          {volumeWeeks.map((v, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-1">
              <div
                className="w-full rounded-t-md transition-all duration-500"
                style={{
                  height: `${(v / max) * 100}%`,
                  background: i === volumeWeeks.length - 1
                    ? 'linear-gradient(180deg,#FF2D78,#BF5FFF)'
                    : 'rgba(255,255,255,0.08)',
                  boxShadow: i === volumeWeeks.length - 1 ? '0 0 12px rgba(255,45,120,0.5)' : 'none',
                }}
              />
              <span className="text-[9px] font-mono text-white/30">v{i + 1}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 gap-3">
        {[
          { label: 'Total volym', value: '12 450 kg', sub: 'denna månaden', color: 'text-neon-cyan' },
          { label: 'Styrkeökning', value: '+8%', sub: 'vs förra månaden', color: 'text-neon-green' },
        ].map(s => (
          <div key={s.label} className="card p-4 space-y-1">
            <p className="section-label">{s.label}</p>
            <p className={`font-display font-bold text-xl ${s.color}`}>{s.value}</p>
            <p className="text-white/30 text-[10px] font-mono">{s.sub}</p>
          </div>
        ))}
      </div>

      {/* PRs */}
      <div className="space-y-3">
        <p className="section-label">Personliga rekord</p>
        {PRs.map(pr => (
          <div key={pr.exercise} className="card p-4 flex items-center justify-between">
            <div>
              <p className="font-display font-semibold text-white">{pr.exercise}</p>
              <p className="text-white/40 text-xs font-mono mt-0.5">{pr.date}</p>
            </div>
            <div className="text-right">
              <p className={`font-mono font-bold text-lg ${pr.color}`}>{pr.value}</p>
              <span className={`${pr.badge} text-[9px]`}>PR</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
