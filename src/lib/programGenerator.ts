import { exerciseBank, type MuscleGroup, type EquipTag } from './exerciseBank'
import type { OnboardingData, GeneratedProgram, WorkoutDay, TemplateExercise } from '@/types/profile'

// ── Helpers ──────────────────────────────────────────────────────────────────

function setsFor(level: OnboardingData['experience_level'], compound: boolean): number {
  if (level === 'beginner')     return 3
  if (level === 'intermediate') return 4
  return compound ? 5 : 4
}

function repsRange(goal: OnboardingData['primary_goal'], compound: boolean): string {
  if (goal === 'strength')    return compound ? '3–6' : '6–8'
  if (goal === 'hypertrophy') return compound ? '6–10' : '10–15'
  return compound ? '5–8' : '8–12'
}

function rirTarget(goal: OnboardingData['primary_goal']): number {
  return goal === 'strength' ? 3 : 2
}

function exercisesPerSession(sessionLength: number): number {
  if (sessionLength <= 45) return 4
  if (sessionLength <= 60) return 5
  if (sessionLength <= 75) return 6
  return 7
}

// Build allowed equip tags from onboarding
function allowedEquip(profile: OnboardingData): Set<EquipTag> {
  const tags = new Set<EquipTag>()

  if (profile.equipment === 'home') {
    tags.add('bodyweight'); tags.add('dumbbell')
  } else if (profile.equipment === 'free_weights') {
    tags.add('bodyweight'); tags.add('dumbbell'); tags.add('barbell')
  } else {
    // full_gym
    tags.add('bodyweight'); tags.add('dumbbell'); tags.add('barbell')
    tags.add('cable'); tags.add('machine'); tags.add('smith')
  }

  // Remove avoided equipment
  const avoid = new Set(profile.avoid_equipment ?? [])
  if (avoid.has('smith'))   tags.delete('smith')
  if (avoid.has('machine')) tags.delete('machine')
  if (avoid.has('cable') || profile.likes_cables === 'no') tags.delete('cable')

  return tags
}

// Prefer certain equip tags based on preference
function prefScore(equip: EquipTag[], pref: OnboardingData['preferred_equipment'], likesCables: OnboardingData['likes_cables']): number {
  let bonus = 0
  if (pref === 'machines' && equip.includes('machine')) bonus += 2
  if (pref === 'free_weights' && (equip.includes('barbell') || equip.includes('dumbbell'))) bonus += 2
  if (likesCables === 'yes' && equip.includes('cable')) bonus += 1
  return bonus
}

// Filter and rank exercise bank for a given profile
function filteredBank(profile: OnboardingData) {
  const allowed = allowedEquip(profile)

  return exerciseBank
    .filter(ex => ex.equip.some(e => allowed.has(e)))
    .map(ex => ({
      ...ex,
      score: ex.priority + prefScore(ex.equip, profile.preferred_equipment, profile.likes_cables),
    }))
    .sort((a, b) => b.score - a.score)
}

// Pick top N exercises for given muscle groups (avoid repeating exercises across calls)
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
  // Pad with any remaining exercises if short
  if (result.length < count) {
    const extra = bank.filter(e => muscles.includes(e.muscle) && !used.has(e.name))
    extra.slice(0, count - result.length).forEach(e => { result.push(e); used.add(e.name) })
  }
  return result.slice(0, count)
}

function toTemplate(ex: ReturnType<typeof filteredBank>[0], profile: OnboardingData): TemplateExercise {
  const isCompound = ex.type === 'compound'
  return {
    name:       ex.name,
    sets:       setsFor(profile.experience_level, isCompound),
    reps_range: repsRange(profile.primary_goal, isCompound),
    rir_target: rirTarget(profile.primary_goal),
    muscle:     ex.muscle,
  }
}

// ── Split builders ───────────────────────────────────────────────────────────

function buildFullBody(bank: ReturnType<typeof filteredBank>, profile: OnboardingData, numDays: number): WorkoutDay[] {
  const exCount = exercisesPerSession(profile.session_length)
  const days: WorkoutDay[] = []

  // Alternate A/B/C selection
  const variants = [
    ['quads','chest','back','shoulders','hamstrings'],
    ['glutes','chest','back','biceps','triceps'],
    ['quads','hamstrings','shoulders','chest','back'],
  ]

  for (let d = 0; d < numDays; d++) {
    const muscles = variants[d % variants.length] as MuscleGroup[]
    const used = new Set<string>()
    const exercises = pick(bank, muscles, exCount, used).map(e => toTemplate(e, profile))
    days.push({ day_number: d + 1, name: `Helkropp ${String.fromCharCode(65 + d)}`, exercises })
  }
  return days
}

function buildUpperLower(bank: ReturnType<typeof filteredBank>, profile: OnboardingData): WorkoutDay[] {
  const exCount = exercisesPerSession(profile.session_length)
  const days: WorkoutDay[] = []

  const templates: { label: string; muscles: MuscleGroup[] }[] = [
    { label: 'Överkropp A', muscles: ['chest','back','shoulders','triceps'] },
    { label: 'Underkropp A', muscles: ['quads','hamstrings','glutes'] },
    { label: 'Överkropp B', muscles: ['back','chest','biceps','shoulders'] },
    { label: 'Underkropp B', muscles: ['hamstrings','glutes','quads'] },
  ]

  templates.forEach(({ label, muscles }, i) => {
    const used = new Set<string>()
    const exercises = pick(bank, muscles, exCount, used).map(e => toTemplate(e, profile))
    days.push({ day_number: i + 1, name: label, exercises })
  })
  return days
}

function buildPPL(bank: ReturnType<typeof filteredBank>, profile: OnboardingData, numDays: number): WorkoutDay[] {
  const exCount = exercisesPerSession(profile.session_length)
  const days: WorkoutDay[] = []

  const base: { label: string; muscles: MuscleGroup[] }[] = [
    { label: 'Push A',  muscles: ['chest','shoulders','triceps'] },
    { label: 'Pull A',  muscles: ['back','biceps'] },
    { label: 'Legs A',  muscles: ['quads','hamstrings','glutes'] },
    { label: 'Push B',  muscles: ['chest','shoulders','triceps'] },
    { label: 'Pull B',  muscles: ['back','biceps'] },
    { label: 'Legs B',  muscles: ['quads','hamstrings','glutes'] },
  ]

  for (let d = 0; d < numDays; d++) {
    const { label, muscles } = base[d % base.length]
    const used = new Set<string>()
    // Second rotation: boost priority of different exercises
    const rotated = d >= 3
      ? [...bank].sort((a, b) => (b.score - b.priority * 0.3) - (a.score - a.priority * 0.3))
      : bank
    const exercises = pick(rotated, muscles, exCount, used).map(e => toTemplate(e, profile))
    days.push({ day_number: d + 1, name: label, exercises })
  }
  return days
}

// ── Main generator ───────────────────────────────────────────────────────────

export function generateProgram(profile: OnboardingData): GeneratedProgram {
  const bank = filteredBank(profile)

  // Determine split
  let split = profile.split_preference
  if (split === 'auto') {
    if (profile.days_per_week <= 3)      split = 'full_body'
    else if (profile.days_per_week <= 4) split = 'upper_lower'
    else                                 split = 'ppl'
  }

  const weeks = profile.experience_level === 'beginner' ? 8
              : profile.experience_level === 'intermediate' ? 10
              : 12

  const splitLabels: Record<typeof split, string> = {
    full_body:    'Helkropp',
    upper_lower:  'Övre/Undre',
    ppl:          'Push Pull Legs',
    auto:         'Anpassat',
  }

  let days: WorkoutDay[]
  if (split === 'full_body') {
    days = buildFullBody(bank, profile, profile.days_per_week)
  } else if (split === 'upper_lower') {
    days = buildUpperLower(bank, profile)
  } else {
    days = buildPPL(bank, profile, profile.days_per_week)
  }

  return {
    name:          `${splitLabels[split]} – ${weeks} veckor`,
    split_type:    split,
    weeks,
    days_per_week: profile.days_per_week,
    days,
  }
}
