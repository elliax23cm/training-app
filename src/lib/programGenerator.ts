import { exerciseBank, type MuscleGroup, type EquipTag } from './exerciseBank'
import type { OnboardingData, GeneratedProgram, WorkoutDay, TemplateExercise } from '@/types/profile'

// ── Safe profile with defaults ────────────────────────────────────────────────
// OnboardingData fields can technically be null (| null from UserProfile).
// We normalise all values to safe defaults here before using them.

interface SafeProfile {
  experience_level:    'beginner' | 'intermediate' | 'advanced'
  days_per_week:       number
  session_length:      number
  primary_goal:        'hypertrophy' | 'strength' | 'both'
  equipment:           'full_gym' | 'home' | 'free_weights'
  preferred_equipment: 'machines' | 'free_weights' | 'mixed'
  likes_cables:        'yes' | 'no' | 'doesnt_matter'
  avoid_equipment:     string[]
  split_preference:    'ppl' | 'upper_lower' | 'full_body' | 'auto'
}

function normalise(raw: OnboardingData): SafeProfile {
  return {
    experience_level:    raw.experience_level    ?? 'intermediate',
    days_per_week:       raw.days_per_week        ?? 4,
    session_length:      typeof raw.session_length === 'string'
                           ? parseInt(raw.session_length as unknown as string, 10) || 60
                           : (raw.session_length ?? 60),
    primary_goal:        raw.primary_goal         ?? 'both',
    equipment:           raw.equipment            ?? 'full_gym',
    preferred_equipment: raw.preferred_equipment  ?? 'mixed',
    likes_cables:        raw.likes_cables         ?? 'doesnt_matter',
    avoid_equipment:     raw.avoid_equipment      ?? [],
    split_preference:    raw.split_preference     ?? 'auto',
  }
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function setsFor(level: SafeProfile['experience_level'], compound: boolean): number {
  if (level === 'beginner')     return 3
  if (level === 'intermediate') return 4
  return compound ? 5 : 4
}

function repsRange(goal: SafeProfile['primary_goal'], compound: boolean): string {
  if (goal === 'strength')    return compound ? '3–6' : '6–8'
  if (goal === 'hypertrophy') return compound ? '6–10' : '10–15'
  return compound ? '5–8' : '8–12'
}

function rirTarget(goal: SafeProfile['primary_goal']): number {
  return goal === 'strength' ? 3 : 2
}

function exercisesPerSession(sessionLength: number): number {
  if (sessionLength <= 45) return 4
  if (sessionLength <= 60) return 5
  if (sessionLength <= 75) return 6
  return 7
}

function allowedEquip(p: SafeProfile): Set<EquipTag> {
  const tags = new Set<EquipTag>()
  if (p.equipment === 'home') {
    tags.add('bodyweight'); tags.add('dumbbell')
  } else if (p.equipment === 'free_weights') {
    tags.add('bodyweight'); tags.add('dumbbell'); tags.add('barbell')
  } else {
    tags.add('bodyweight'); tags.add('dumbbell'); tags.add('barbell')
    tags.add('cable'); tags.add('machine'); tags.add('smith')
  }
  const avoid = new Set(p.avoid_equipment)
  if (avoid.has('smith'))   tags.delete('smith')
  if (avoid.has('machine')) tags.delete('machine')
  if (avoid.has('cable') || p.likes_cables === 'no') tags.delete('cable')
  return tags
}

function prefScore(equip: EquipTag[], pref: SafeProfile['preferred_equipment'], likesCables: SafeProfile['likes_cables']): number {
  let bonus = 0
  if (pref === 'machines'    && equip.includes('machine'))  bonus += 2
  if (pref === 'free_weights' && (equip.includes('barbell') || equip.includes('dumbbell'))) bonus += 2
  if (likesCables === 'yes'  && equip.includes('cable'))   bonus += 1
  return bonus
}

function filteredBank(p: SafeProfile) {
  const allowed = allowedEquip(p)
  return exerciseBank
    .filter(ex => ex.equip.some(e => allowed.has(e)))
    .map(ex => ({ ...ex, score: ex.priority + prefScore(ex.equip, p.preferred_equipment, p.likes_cables) }))
    .sort((a, b) => b.score - a.score)
}

function pick(
  bank: ReturnType<typeof filteredBank>,
  muscles: MuscleGroup[],
  count: number,
  used: Set<string>,
): typeof bank {
  const result: typeof bank = []
  for (const muscle of muscles) {
    const candidates = bank.filter(e => e.muscle === muscle && !used.has(e.name))
    const needed = Math.max(1, Math.round(count / muscles.length))
    candidates.slice(0, needed).forEach(e => {
      if (!used.has(e.name)) { result.push(e); used.add(e.name) }
    })
  }
  if (result.length < count) {
    bank.filter(e => muscles.includes(e.muscle) && !used.has(e.name))
      .slice(0, count - result.length)
      .forEach(e => { result.push(e); used.add(e.name) })
  }
  return result.slice(0, count)
}

function toTemplate(ex: ReturnType<typeof filteredBank>[0], p: SafeProfile): TemplateExercise {
  const isCompound = ex.type === 'compound'
  return {
    name:       ex.name,
    sets:       setsFor(p.experience_level, isCompound),
    reps_range: repsRange(p.primary_goal, isCompound),
    rir_target: rirTarget(p.primary_goal),
    muscle:     ex.muscle,
  }
}

// ── Split builders ─────────────────────────────────────────────────────────────

function buildFullBody(bank: ReturnType<typeof filteredBank>, p: SafeProfile): WorkoutDay[] {
  const exCount = exercisesPerSession(p.session_length)
  const variants: MuscleGroup[][] = [
    ['quads', 'chest', 'back', 'shoulders', 'hamstrings'],
    ['glutes', 'chest', 'back', 'biceps', 'triceps'],
    ['quads', 'hamstrings', 'shoulders', 'chest', 'back'],
  ]
  return Array.from({ length: p.days_per_week }, (_, d) => {
    const used = new Set<string>()
    return {
      day_number: d + 1,
      name: `Helkropp ${String.fromCharCode(65 + d)}`,
      exercises: pick(bank, variants[d % variants.length], exCount, used).map(e => toTemplate(e, p)),
    }
  })
}

function buildUpperLower(bank: ReturnType<typeof filteredBank>, p: SafeProfile): WorkoutDay[] {
  const exCount = exercisesPerSession(p.session_length)
  const templates: { label: string; muscles: MuscleGroup[] }[] = [
    { label: 'Överkropp A', muscles: ['chest', 'back', 'shoulders', 'triceps'] },
    { label: 'Underkropp A', muscles: ['quads', 'hamstrings', 'glutes'] },
    { label: 'Överkropp B', muscles: ['back', 'chest', 'biceps', 'shoulders'] },
    { label: 'Underkropp B', muscles: ['hamstrings', 'glutes', 'quads'] },
  ]
  return templates.map(({ label, muscles }, i) => {
    const used = new Set<string>()
    return { day_number: i + 1, name: label, exercises: pick(bank, muscles, exCount, used).map(e => toTemplate(e, p)) }
  })
}

function buildPPL(bank: ReturnType<typeof filteredBank>, p: SafeProfile): WorkoutDay[] {
  const exCount = exercisesPerSession(p.session_length)
  const base: { label: string; muscles: MuscleGroup[] }[] = [
    { label: 'Push A', muscles: ['chest', 'shoulders', 'triceps'] },
    { label: 'Pull A', muscles: ['back', 'biceps'] },
    { label: 'Legs A', muscles: ['quads', 'hamstrings', 'glutes'] },
    { label: 'Push B', muscles: ['chest', 'shoulders', 'triceps'] },
    { label: 'Pull B', muscles: ['back', 'biceps'] },
    { label: 'Legs B', muscles: ['quads', 'hamstrings', 'glutes'] },
  ]
  return Array.from({ length: p.days_per_week }, (_, d) => {
    const { label, muscles } = base[d % base.length]
    const used = new Set<string>()
    const rotated = d >= 3 ? [...bank].reverse() : bank
    return { day_number: d + 1, name: label, exercises: pick(rotated, muscles, exCount, used).map(e => toTemplate(e, p)) }
  })
}

// ── Main export ────────────────────────────────────────────────────────────────

export function generateProgram(rawProfile: OnboardingData): GeneratedProgram {
  const p    = normalise(rawProfile)
  const bank = filteredBank(p)

  let split = p.split_preference
  if (split === 'auto') {
    if (p.days_per_week <= 3)      split = 'full_body'
    else if (p.days_per_week <= 4) split = 'upper_lower'
    else                           split = 'ppl'
  }

  const splitLabels: Record<string, string> = {
    full_body:   'Helkropp',
    upper_lower: 'Övre/Undre',
    ppl:         'Push Pull Legs',
    auto:        'Anpassat',
  }

  const weeks = p.experience_level === 'beginner' ? 8
              : p.experience_level === 'intermediate' ? 10
              : 12

  let days: WorkoutDay[]
  if (split === 'full_body')       days = buildFullBody(bank, p)
  else if (split === 'upper_lower') days = buildUpperLower(bank, p)
  else                              days = buildPPL(bank, p)

  return {
    name:          `${splitLabels[split] ?? 'Program'} – ${weeks} veckor`,
    split_type:    split,
    weeks,
    days_per_week: p.days_per_week,
    days,
  }
}
