import { useState } from 'react'

type Category = 'Alla' | 'Styrka' | 'Kondition' | 'Rörlighet' | 'Kropp'

const categories: Category[] = ['Alla', 'Styrka', 'Kondition', 'Rörlighet', 'Kropp']

const exercises = [
  { name: 'Bänkpress', category: 'Styrka', muscles: ['Bröst', 'Triceps', 'Axlar'], badge: 'badge-pink' },
  { name: 'Marklyft', category: 'Styrka', muscles: ['Rygg', 'Hamstrings', 'Glutes'], badge: 'badge-pink' },
  { name: 'Knäböj', category: 'Styrka', muscles: ['Quads', 'Glutes', 'Core'], badge: 'badge-pink' },
  { name: 'Pull-ups', category: 'Kropp', muscles: ['Rygg', 'Biceps'], badge: 'badge-purple' },
  { name: 'Dips', category: 'Kropp', muscles: ['Triceps', 'Bröst'], badge: 'badge-purple' },
  { name: 'Rodd maskin', category: 'Styrka', muscles: ['Rygg', 'Biceps'], badge: 'badge-pink' },
  { name: 'Löpband', category: 'Kondition', muscles: ['Kondition'], badge: 'badge-cyan' },
  { name: 'Cykel', category: 'Kondition', muscles: ['Kondition', 'Ben'], badge: 'badge-cyan' },
  { name: 'Hip Flexor Stretch', category: 'Rörlighet', muscles: ['Höft'], badge: 'badge-green' },
  { name: 'Axelpress', category: 'Styrka', muscles: ['Axlar', 'Triceps'], badge: 'badge-pink' },
]

export default function Ovningar() {
  const [query, setQuery] = useState('')
  const [cat, setCat] = useState<Category>('Alla')

  const filtered = exercises.filter(e => {
    const matchCat = cat === 'Alla' || e.category === cat
    const matchQ = e.name.toLowerCase().includes(query.toLowerCase())
    return matchCat && matchQ
  })

  return (
    <div className="px-4 pt-14 pb-4 space-y-5">
      {/* Header */}
      <div className="flex items-end justify-between">
        <div>
          <p className="section-label">Bibliotek</p>
          <h1 className="font-display font-bold text-2xl text-white mt-1">Övningar</h1>
        </div>
        <button className="btn-ghost text-sm py-2 px-4">+ Lägg till</button>
      </div>

      {/* Search */}
      <input
        type="search"
        placeholder="Sök övning…"
        value={query}
        onChange={e => setQuery(e.target.value)}
        className="input-field"
      />

      {/* Category pills */}
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 scrollbar-none">
        {categories.map(c => (
          <button
            key={c}
            onClick={() => setCat(c)}
            className={`flex-none rounded-full px-4 py-1.5 text-xs font-mono font-medium transition-all duration-150
              ${cat === c
                ? 'bg-neon-cyan text-surface shadow-neon-cyan'
                : 'bg-surface-3 text-white/50 border border-border'}`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Exercise list */}
      <div className="space-y-2">
        {filtered.length === 0 && (
          <p className="text-white/30 text-sm text-center py-8 font-mono">Inga övningar hittades</p>
        )}
        {filtered.map(ex => (
          <div key={ex.name} className="card p-4 flex items-center gap-4 tap-highlight">
            <div className="w-10 h-10 rounded-xl bg-surface-3 border border-border flex items-center justify-center flex-none">
              <span className="text-lg">🏋️</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-display font-semibold text-white truncate">{ex.name}</p>
              <div className="flex flex-wrap gap-1 mt-1">
                {ex.muscles.map(m => (
                  <span key={m} className="text-[9px] font-mono text-white/40 bg-surface-4 px-1.5 py-0.5 rounded">
                    {m}
                  </span>
                ))}
              </div>
            </div>
            <span className={`${ex.badge} flex-none`}>{ex.category}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
