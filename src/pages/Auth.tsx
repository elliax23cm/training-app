import { useState, type FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'

export default function Auth() {
  const { signIn, signUp } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [mode, setMode] = useState<'login' | 'signup'>(
    params.get('mode') === 'signup' ? 'signup' : 'login'
  )
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [error, setError]       = useState<string | null>(null)
  const [info, setInfo]         = useState<string | null>(null)
  const [loading, setLoading]   = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null); setInfo(null); setLoading(true)

    if (mode === 'login') {
      const err = await signIn(email, password)
      if (err) setError(err.message)
    } else {
      const err = await signUp(email, password)
      if (err) setError(err.message)
      else     setInfo('Kolla din e-post för bekräftelse-länk!')
    }
    setLoading(false)
  }

  return (
    <div className="min-h-dvh bg-surface flex flex-col items-center justify-center px-6">
      {/* Back */}
      <button
        onClick={() => navigate('/')}
        className="absolute top-6 left-5 text-white/40 font-mono text-sm tap-highlight hover:text-white/70"
      >
        ← Tillbaka
      </button>

      {/* Logo */}
      <div className="mb-10 text-center space-y-2">
        <div className="w-16 h-16 rounded-2xl bg-gradient-miami shadow-neon-pink mx-auto flex items-center justify-center text-3xl">
          💪
        </div>
        <h1 className="heading-gradient text-4xl">Training</h1>
        <p className="text-white/40 text-sm font-mono">Din personliga träningsapp</p>
      </div>

      <div className="card w-full max-w-sm p-6 space-y-5">
        {/* Toggle */}
        <div className="flex rounded-xl bg-surface-3 p-1 gap-1">
          {(['login', 'signup'] as const).map(m => (
            <button
              key={m}
              onClick={() => { setMode(m); setError(null); setInfo(null) }}
              className={`flex-1 py-2 rounded-lg text-sm font-mono font-medium transition-all duration-200
                ${mode === m ? 'bg-neon-cyan text-surface shadow-neon-cyan' : 'text-white/50'}`}
            >
              {m === 'login' ? 'Logga in' : 'Skapa konto'}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="section-label">E-post</label>
            <input
              type="email" autoComplete="email" required
              value={email} onChange={e => setEmail(e.target.value)}
              placeholder="du@exempel.se" className="input-field"
            />
          </div>
          <div className="space-y-1.5">
            <label className="section-label">Lösenord</label>
            <input
              type="password" required minLength={6}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              value={password} onChange={e => setPassword(e.target.value)}
              placeholder="Minst 6 tecken" className="input-field"
            />
          </div>

          {error && (
            <p className="text-red-400 text-sm font-mono bg-red-950/40 border border-red-900/40 rounded-xl px-4 py-2.5">
              {error}
            </p>
          )}
          {info && (
            <p className="text-neon-green text-sm font-mono bg-neon-green/10 border border-neon-green/30 rounded-xl px-4 py-2.5">
              {info}
            </p>
          )}

          <button type="submit" disabled={loading} className="btn-neon-pink w-full disabled:opacity-50">
            {loading ? '...' : mode === 'login' ? 'Logga in' : 'Skapa konto'}
          </button>
        </form>
      </div>
    </div>
  )
}
