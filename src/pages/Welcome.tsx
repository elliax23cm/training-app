import { useNavigate } from 'react-router-dom'

const NEON_ORBS = [
  { color: 'rgba(255,45,120,0.25)',  size: 320, x: '-10%', y: '-5%',  blur: 80 },
  { color: 'rgba(0,245,255,0.18)',   size: 280, x: '60%',  y: '30%',  blur: 80 },
  { color: 'rgba(191,95,255,0.2)',   size: 260, x: '20%',  y: '65%',  blur: 70 },
]

const FEATURES = [
  { icon: '⚡', label: 'Smarta program', sub: 'Anpassade efter dina mål' },
  { icon: '📊', label: 'Loggning i realtid', sub: 'Kg · Reps · RIR per set' },
  { icon: '🏆', label: 'Följ din progress', sub: 'PR-spårning & volymgraf' },
]

export default function Welcome() {
  const navigate = useNavigate()

  return (
    <div className="relative min-h-dvh bg-surface overflow-hidden flex flex-col">
      {/* Ambient neon orbs */}
      {NEON_ORBS.map((orb, i) => (
        <div
          key={i}
          className="absolute rounded-full pointer-events-none"
          style={{
            width:  orb.size,
            height: orb.size,
            left:   orb.x,
            top:    orb.y,
            background: orb.color,
            filter: `blur(${orb.blur}px)`,
            transform: 'translate(-50%, -50%)',
          }}
        />
      ))}

      {/* Grid overlay */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,1) 1px,transparent 1px), linear-gradient(90deg,rgba(255,255,255,1) 1px,transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center flex-1 px-6 pt-16 pb-10">

        {/* Hero */}
        <div className="flex flex-col items-center text-center space-y-5 mb-12">
          {/* Logo badge */}
          <div className="relative">
            <div className="absolute inset-0 rounded-3xl bg-gradient-miami blur-xl opacity-60 scale-110" />
            <div className="relative w-20 h-20 rounded-3xl bg-gradient-miami flex items-center justify-center text-4xl shadow-neon-pink">
              💪
            </div>
          </div>

          <div className="space-y-2">
            <h1
              className="font-display font-bold text-5xl tracking-tight"
              style={{
                background: 'linear-gradient(135deg,#FF2D78 0%,#BF5FFF 50%,#00F5FF 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              Training
            </h1>
            <p className="text-white/60 text-lg font-light leading-snug max-w-[220px]">
              Träna smartare.<br />Bli starkare.
            </p>
          </div>

          {/* Divider */}
          <div className="h-px w-20 bg-gradient-miami opacity-40" />
        </div>

        {/* Feature pills */}
        <div className="w-full space-y-3 mb-12 max-w-sm">
          {FEATURES.map(f => (
            <div key={f.label} className="card flex items-center gap-4 px-4 py-3.5">
              <span className="text-2xl w-10 text-center">{f.icon}</span>
              <div>
                <p className="font-display font-semibold text-white text-sm">{f.label}</p>
                <p className="text-white/40 text-xs font-mono">{f.sub}</p>
              </div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="w-full max-w-sm space-y-3 mt-auto">
          <button
            onClick={() => navigate('/auth?mode=signup')}
            className="btn-neon-pink w-full text-base py-4"
          >
            Skapa konto
          </button>
          <button
            onClick={() => navigate('/auth?mode=login')}
            className="btn-ghost w-full text-base py-4"
          >
            Logga in
          </button>
        </div>

        <p className="text-white/20 text-[11px] font-mono mt-6 text-center">
          Gratis · Ingen prenumeration
        </p>
      </div>
    </div>
  )
}
