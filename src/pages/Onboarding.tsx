import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useProfile } from '@/contexts/ProfileContext'
import { generateProgram } from '@/lib/programGenerator'
import type {
  OnboardingData,
  ExperienceLevel,
  PrimaryGoal,
  EquipmentAccess,
  PreferredEquipment,
  CablePreference,
  SplitPreference,
  AvoidEquipment,
} from '@/types/profile'

// ── Step definitions ──────────────────────────────────────────────────────────

type OptionItem = { value: string; label: string; sub?: string; emoji?: string }

interface StepDef {
  key:        keyof OnboardingData
  title:      string
  subtitle?:  string
  type:       'single' | 'multi' | 'text'
  options?:   OptionItem[]
  optional?:  boolean
  placeholder?: string
}

const STEPS: StepDef[] = [
  {
    key: 'experience_level', type: 'single',
    title: 'Hur länge har du tränat?',
    subtitle: 'Baserat på detta anpassar vi volym och intensitet.',
    options: [
      { value: 'beginner',     label: 'Nybörjare',    sub: 'Under 1 år',  emoji: '🌱' },
      { value: 'intermediate', label: 'Intermediär',  sub: '1–3 år',      emoji: '💪' },
      { value: 'advanced',     label: 'Avancerad',    sub: 'Mer än 3 år', emoji: '🔥' },
    ],
  },
  {
    key: 'days_per_week', type: 'single',
    title: 'Hur många dagar per vecka kan du träna?',
    subtitle: 'Vi väljer en split som passar ditt schema.',
    options: [
      { value: '3', label: '3 dagar', sub: 'Perfekt för Helkropp',      emoji: '📅' },
      { value: '4', label: '4 dagar', sub: 'Övre/Undre split',           emoji: '📅' },
      { value: '5', label: '5 dagar', sub: 'Push Pull Legs',             emoji: '📅' },
      { value: '6', label: '6 dagar', sub: 'PPL med A/B-rotation',       emoji: '📅' },
    ],
  },
  {
    key: 'session_length', type: 'single',
    title: 'Hur lång tid har du per pass?',
    subtitle: 'Styr antalet övningar per session.',
    options: [
      { value: '45', label: '45 min',  sub: 'Kort och effektivt',  emoji: '⚡' },
      { value: '60', label: '60 min',  sub: 'Lagom',               emoji: '⏱' },
      { value: '75', label: '75 min',  sub: 'Ordentlig session',   emoji: '💯' },
      { value: '90', label: '90+ min', sub: 'Maximalt fokus',      emoji: '🏆' },
    ],
  },
  {
    key: 'primary_goal', type: 'single',
    title: 'Vad är ditt primära mål?',
    subtitle: 'Påverkar rep-intervall och intensitet.',
    options: [
      { value: 'hypertrophy', label: 'Muskelmassa', sub: 'Bygga volym och storlek',   emoji: '🔱' },
      { value: 'strength',    label: 'Styrka',       sub: 'Lyfta tyngre vikter',       emoji: '🏋️' },
      { value: 'both',        label: 'Båda',         sub: 'Balans av styrka & massa',  emoji: '⚖️' },
    ],
  },
  {
    key: 'equipment', type: 'single',
    title: 'Vilken utrustning har du tillgång till?',
    subtitle: 'Vi väljer övningar du faktiskt kan göra.',
    options: [
      { value: 'full_gym',     label: 'Fullt gym',          sub: 'Maskiner, kablar, fria vikter', emoji: '🏟' },
      { value: 'free_weights', label: 'Enbart fria vikter', sub: 'Skivstång & hantlar',           emoji: '🏋️' },
      { value: 'home',         label: 'Hemmagymnastik',     sub: 'Kroppsvikt & hantlar',          emoji: '🏠' },
    ],
  },
  {
    key: 'preferred_equipment', type: 'single',
    title: 'Föredrar du maskiner eller fria vikter?',
    subtitle: 'Vi prioriterar dina favoritredskap.',
    options: [
      { value: 'machines',    label: 'Maskiner',     sub: 'Guidade rörelser',   emoji: '🤖' },
      { value: 'free_weights',label: 'Fria vikter',  sub: 'Skivstång & hantlar',emoji: '⚖️' },
      { value: 'mixed',       label: 'Blandat',      sub: 'Variation är bäst',  emoji: '🔄' },
    ],
  },
  {
    key: 'likes_cables', type: 'single',
    title: 'Gillar du kabelövningar?',
    subtitle: 'Kablar ger konstant spänning genom hela rörelsen.',
    options: [
      { value: 'yes',           label: 'Ja',               sub: 'Inkludera kabelövningar',  emoji: '✅' },
      { value: 'no',            label: 'Nej',              sub: 'Undvik kabelövningar',      emoji: '❌' },
      { value: 'doesnt_matter', label: 'Spelar ingen roll',sub: 'Programmet väljer fritt',  emoji: '🤷' },
    ],
  },
  {
    key: 'avoid_equipment', type: 'multi',
    title: 'Finns det utrustning du vill undvika?',
    subtitle: 'Välj allt som gäller — eller ingenting.',
    options: [
      { value: 'smith',   label: 'Smith-maskin', sub: 'Guidad skivstång',  emoji: '🔲' },
      { value: 'machine', label: 'Maskiner',     sub: 'Alla gymmaskin',    emoji: '🤖' },
      { value: 'cable',   label: 'Kablar',       sub: 'Kabelstationer',    emoji: '〰️' },
      { value: 'none',    label: 'Ingenting',    sub: 'Allt är okej',      emoji: '👍' },
    ],
  },
  {
    key: 'injuries', type: 'text',
    title: 'Har du skador att ta hänsyn till?',
    subtitle: 'Valfritt. Beskriver du dina besvär kan vi notera det.',
    optional: true,
    placeholder: 'T.ex. höger knä, ländryggen, rotatorkuffen…',
  },
  {
    key: 'split_preference', type: 'single',
    title: 'Föredrar du en specifik split?',
    subtitle: 'Eller låt appen välja åt dig baserat på dina svar.',
    options: [
      { value: 'ppl',         label: 'Push Pull Legs',  sub: '3-dagars rotation',        emoji: '🔄' },
      { value: 'upper_lower', label: 'Övre / Undre',    sub: '2+2 dagar',                 emoji: '⬆️⬇️' },
      { value: 'full_body',   label: 'Helkropp',        sub: 'Varje session: allt',       emoji: '🌐' },
      { value: 'auto',        label: 'Bygg åt mig',     sub: 'Optimal för mina svar',    emoji: '🤖' },
    ],
  },
]

// ── Defaults ──────────────────────────────────────────────────────────────────
const EMPTY: OnboardingData = {
  experience_level:    'intermediate',
  days_per_week:       4,
  session_length:      60,
  primary_goal:        'both',
  equipment:           'full_gym',
  preferred_equipment: 'mixed',
  likes_cables:        'doesnt_matter',
  avoid_equipment:     [],
  injuries:            '',
  split_preference:    'auto',
}

// ── Component ─────────────────────────────────────────────────────────────────
export default function Onboarding() {
  const { saveOnboarding } = useProfile()
  const navigate = useNavigate()
  const [step, setStep]   = useState(0)
  const [data, setData]   = useState<OnboardingData>(EMPTY)
  const [saving, setSaving] = useState(false)
  const [error, setError]   = useState<string | null>(null)

  const current = STEPS[step]
  const progress = ((step + 1) / STEPS.length) * 100
  const isLast = step === STEPS.length - 1

  function getValue(key: keyof OnboardingData) {
    return data[key]
  }

  function setSingle(key: keyof OnboardingData, raw: string) {
    setData(prev => ({
      ...prev,
      [key]: key === 'days_per_week' || key === 'session_length'
        ? Number(raw)
        : raw,
    }))
  }

  function toggleMulti(key: keyof OnboardingData, val: string) {
    setData(prev => {
      const arr = (prev[key] as string[]) ?? []
      // If selecting 'none', clear all others
      if (val === 'none') return { ...prev, [key]: ['none'] }
      const without = arr.filter(v => v !== val && v !== 'none')
      return {
        ...prev,
        [key]: arr.includes(val) ? without : [...without, val],
      }
    })
  }

  function multiSelected(key: keyof OnboardingData, val: string) {
    return ((data[key] as string[]) ?? []).includes(val)
  }

  function canAdvance(): boolean {
    if (current.optional) return true
    const val = getValue(current.key)
    if (current.type === 'multi') return ((val as string[]) ?? []).length > 0
    if (current.type === 'text')  return true
    return val !== undefined && val !== null && val !== ''
  }

  async function advance() {
    if (!canAdvance()) return
    if (!isLast) { setStep(s => s + 1); return }

    // Final step — generate and save
    setSaving(true)
    setError(null)
    try {
      const program = generateProgram(data)
      const err = await saveOnboarding(data, program)
      if (err) { setError(err); setSaving(false); return }
      navigate('/', { replace: true })
    } catch (e) {
      setError(String(e))
      setSaving(false)
    }
  }

  return (
    <div className="min-h-dvh bg-surface flex flex-col">
      {/* Progress bar */}
      <div className="fixed top-0 inset-x-0 z-50">
        <div className="h-1 bg-surface-3">
          <div
            className="h-full transition-all duration-500 ease-out"
            style={{
              width: `${progress}%`,
              background: 'linear-gradient(90deg,#FF2D78,#BF5FFF,#00F5FF)',
            }}
          />
        </div>
      </div>

      {/* Header */}
      <div className="px-5 pt-8 pb-2 flex items-center gap-4">
        {step > 0 && (
          <button
            onClick={() => setStep(s => s - 1)}
            className="w-9 h-9 rounded-xl bg-surface-3 border border-border flex items-center justify-center text-white/60 tap-highlight"
          >
            ←
          </button>
        )}
        <div className="flex-1">
          <p className="section-label">{step + 1} / {STEPS.length}</p>
        </div>
      </div>

      {/* Question */}
      <div className="flex-1 px-5 pt-4 pb-6 flex flex-col">
        <div className="space-y-1.5 mb-7 animate-slide-up" key={step}>
          <h1 className="font-display font-bold text-2xl text-white leading-tight">
            {current.title}
          </h1>
          {current.subtitle && (
            <p className="text-white/45 text-sm leading-relaxed">{current.subtitle}</p>
          )}
        </div>

        {/* Single-select */}
        {current.type === 'single' && (
          <div className="space-y-2.5 animate-slide-up" key={`opts-${step}`}>
            {current.options!.map(opt => {
              const selected = String(getValue(current.key)) === opt.value
              return (
                <button
                  key={opt.value}
                  onClick={() => setSingle(current.key, opt.value)}
                  className={`w-full flex items-center gap-4 p-4 rounded-2xl border transition-all duration-150 text-left tap-highlight
                    ${selected
                      ? 'border-neon-cyan bg-neon-cyan/10 shadow-neon-cyan'
                      : 'border-border bg-surface-2 hover:border-white/20'}`}
                >
                  {opt.emoji && <span className="text-2xl w-8 text-center flex-none">{opt.emoji}</span>}
                  <div className="flex-1">
                    <p className={`font-display font-semibold text-base ${selected ? 'text-white' : 'text-white/80'}`}>
                      {opt.label}
                    </p>
                    {opt.sub && (
                      <p className={`text-xs font-mono mt-0.5 ${selected ? 'text-neon-cyan' : 'text-white/35'}`}>
                        {opt.sub}
                      </p>
                    )}
                  </div>
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-none transition-all
                    ${selected ? 'border-neon-cyan bg-neon-cyan' : 'border-white/20'}`}>
                    {selected && <span className="text-surface text-[10px] font-bold">✓</span>}
                  </div>
                </button>
              )
            })}
          </div>
        )}

        {/* Multi-select */}
        {current.type === 'multi' && (
          <div className="space-y-2.5 animate-slide-up" key={`multi-${step}`}>
            {current.options!.map(opt => {
              const selected = multiSelected(current.key, opt.value)
              return (
                <button
                  key={opt.value}
                  onClick={() => toggleMulti(current.key, opt.value)}
                  className={`w-full flex items-center gap-4 p-4 rounded-2xl border transition-all duration-150 text-left tap-highlight
                    ${selected
                      ? 'border-neon-purple bg-neon-purple/10 shadow-neon-purple'
                      : 'border-border bg-surface-2 hover:border-white/20'}`}
                >
                  {opt.emoji && <span className="text-2xl w-8 text-center flex-none">{opt.emoji}</span>}
                  <div className="flex-1">
                    <p className={`font-display font-semibold text-base ${selected ? 'text-white' : 'text-white/80'}`}>
                      {opt.label}
                    </p>
                    {opt.sub && (
                      <p className={`text-xs font-mono mt-0.5 ${selected ? 'text-neon-purple' : 'text-white/35'}`}>
                        {opt.sub}
                      </p>
                    )}
                  </div>
                  <div className={`w-5 h-5 rounded-lg border-2 flex items-center justify-center flex-none transition-all
                    ${selected ? 'border-neon-purple bg-neon-purple' : 'border-white/20'}`}>
                    {selected && <span className="text-white text-[10px] font-bold">✓</span>}
                  </div>
                </button>
              )
            })}
          </div>
        )}

        {/* Text input */}
        {current.type === 'text' && (
          <div className="animate-slide-up" key={`text-${step}`}>
            <textarea
              rows={4}
              placeholder={current.placeholder}
              value={(data[current.key] as string) ?? ''}
              onChange={e => setData(prev => ({ ...prev, [current.key]: e.target.value }))}
              className="input-field resize-none text-base"
            />
            {current.optional && (
              <p className="text-white/30 text-xs font-mono mt-2">Valfritt — du kan hoppa över</p>
            )}
          </div>
        )}

        {error && (
          <p className="text-red-400 text-sm font-mono bg-red-950/40 border border-red-900/40 rounded-xl px-4 py-3 mt-4">
            {error}
          </p>
        )}

        {/* Spacer */}
        <div className="flex-1" />

        {/* Navigation */}
        <div className="pt-6 space-y-3">
          {isLast ? (
            <button
              onClick={advance}
              disabled={saving}
              className="btn-neon-pink w-full text-base py-4 flex items-center justify-center gap-2"
            >
              {saving ? (
                <><span className="animate-spin">⚙️</span> Genererar program…</>
              ) : (
                <><span>🚀</span> Generera mitt program</>
              )}
            </button>
          ) : (
            <button
              onClick={advance}
              className={`w-full py-4 rounded-xl font-display font-semibold text-base transition-all duration-150
                ${canAdvance()
                  ? 'bg-gradient-miami text-white shadow-neon-pink active:scale-95'
                  : 'bg-surface-3 text-white/30 border border-border cursor-not-allowed'}`}
            >
              Nästa →
            </button>
          )}

          {current.optional && !isLast && (
            <button
              onClick={() => setStep(s => s + 1)}
              className="w-full text-white/30 text-sm font-mono text-center tap-highlight hover:text-white/50 py-2"
            >
              Hoppa över
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
