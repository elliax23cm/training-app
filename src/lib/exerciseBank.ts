export type MuscleGroup = 'chest' | 'back' | 'shoulders' | 'biceps' | 'triceps' | 'quads' | 'hamstrings' | 'glutes' | 'core'
export type EquipTag    = 'barbell' | 'dumbbell' | 'cable' | 'machine' | 'bodyweight' | 'smith'

export interface Exercise {
  name:      string
  muscle:    MuscleGroup
  secondary?: MuscleGroup[]
  equip:     EquipTag[]
  type:      'compound' | 'isolation'
  priority:  number // higher = prefer first
}

export const exerciseBank: Exercise[] = [
  // ── Chest ───────────────────────────────────────────────
  { name: 'Bänkpress',              muscle: 'chest',     secondary: ['triceps','shoulders'], equip: ['barbell'],           type: 'compound',  priority: 10 },
  { name: 'Incline bänkpress',      muscle: 'chest',     secondary: ['triceps','shoulders'], equip: ['barbell'],           type: 'compound',  priority: 9  },
  { name: 'Hantelpress platt',      muscle: 'chest',     secondary: ['triceps','shoulders'], equip: ['dumbbell'],          type: 'compound',  priority: 9  },
  { name: 'Hantelpress incline',    muscle: 'chest',     secondary: ['triceps'],             equip: ['dumbbell'],          type: 'compound',  priority: 8  },
  { name: 'Dips',                   muscle: 'chest',     secondary: ['triceps','shoulders'], equip: ['bodyweight'],        type: 'compound',  priority: 8  },
  { name: 'Push-ups',               muscle: 'chest',     secondary: ['triceps'],             equip: ['bodyweight'],        type: 'compound',  priority: 6  },
  { name: 'Kabelcrossover',         muscle: 'chest',     equip: ['cable'],                   type: 'isolation', priority: 7  },
  { name: 'Butterfly maskin',       muscle: 'chest',     equip: ['machine'],                 type: 'isolation', priority: 7  },
  { name: 'Hantelflyes',            muscle: 'chest',     equip: ['dumbbell'],                type: 'isolation', priority: 6  },
  { name: 'Smithbänkpress',         muscle: 'chest',     secondary: ['triceps'],             equip: ['smith'],             type: 'compound',  priority: 5  },

  // ── Back ────────────────────────────────────────────────
  { name: 'Marklyft',               muscle: 'back',      secondary: ['hamstrings','glutes'], equip: ['barbell'],           type: 'compound',  priority: 10 },
  { name: 'Pull-ups',               muscle: 'back',      secondary: ['biceps'],              equip: ['bodyweight'],        type: 'compound',  priority: 10 },
  { name: 'Skivstångsrodd',         muscle: 'back',      secondary: ['biceps'],              equip: ['barbell'],           type: 'compound',  priority: 9  },
  { name: 'Hantelrodd',             muscle: 'back',      secondary: ['biceps'],              equip: ['dumbbell'],          type: 'compound',  priority: 9  },
  { name: 'Latsdrag',               muscle: 'back',      secondary: ['biceps'],              equip: ['cable','machine'],   type: 'compound',  priority: 8  },
  { name: 'Sittande rodd kabel',    muscle: 'back',      secondary: ['biceps'],              equip: ['cable'],             type: 'compound',  priority: 8  },
  { name: 'Rodd maskin',            muscle: 'back',      secondary: ['biceps'],              equip: ['machine'],           type: 'compound',  priority: 8  },
  { name: 'Facepull',               muscle: 'back',      secondary: ['shoulders'],           equip: ['cable'],             type: 'isolation', priority: 7  },
  { name: 'Straight arm pushdown',  muscle: 'back',      equip: ['cable'],                   type: 'isolation', priority: 6  },
  { name: 'Chin-ups',               muscle: 'back',      secondary: ['biceps'],              equip: ['bodyweight'],        type: 'compound',  priority: 9  },

  // ── Shoulders ───────────────────────────────────────────
  { name: 'Militärpress',           muscle: 'shoulders', secondary: ['triceps'],             equip: ['barbell'],           type: 'compound',  priority: 10 },
  { name: 'Hantelaxelpress',        muscle: 'shoulders', secondary: ['triceps'],             equip: ['dumbbell'],          type: 'compound',  priority: 9  },
  { name: 'Arnold press',           muscle: 'shoulders', equip: ['dumbbell'],                type: 'compound',  priority: 8  },
  { name: 'Maskin axelpress',       muscle: 'shoulders', equip: ['machine'],                 type: 'compound',  priority: 8  },
  { name: 'Hantel sidlyftar',       muscle: 'shoulders', equip: ['dumbbell'],                type: 'isolation', priority: 8  },
  { name: 'Kabel sidlyftar',        muscle: 'shoulders', equip: ['cable'],                   type: 'isolation', priority: 8  },
  { name: 'Maskin sidlyftar',       muscle: 'shoulders', equip: ['machine'],                 type: 'isolation', priority: 7  },
  { name: 'Hantel frontlyftar',     muscle: 'shoulders', equip: ['dumbbell'],                type: 'isolation', priority: 5  },

  // ── Biceps ──────────────────────────────────────────────
  { name: 'Skivstångscurl',         muscle: 'biceps',    equip: ['barbell'],                 type: 'isolation', priority: 9  },
  { name: 'Hantelcurl',             muscle: 'biceps',    equip: ['dumbbell'],                type: 'isolation', priority: 9  },
  { name: 'Hammer curl',            muscle: 'biceps',    equip: ['dumbbell'],                type: 'isolation', priority: 8  },
  { name: 'Kabelcurl',              muscle: 'biceps',    equip: ['cable'],                   type: 'isolation', priority: 8  },
  { name: 'Koncentrationscurl',     muscle: 'biceps',    equip: ['dumbbell'],                type: 'isolation', priority: 7  },
  { name: 'Maskinbicepscurl',       muscle: 'biceps',    equip: ['machine'],                 type: 'isolation', priority: 7  },
  { name: 'Incline hantelcurl',     muscle: 'biceps',    equip: ['dumbbell'],                type: 'isolation', priority: 7  },

  // ── Triceps ─────────────────────────────────────────────
  { name: 'Trizeps pushdown kabel', muscle: 'triceps',   equip: ['cable'],                   type: 'isolation', priority: 9  },
  { name: 'Skull crusher',          muscle: 'triceps',   equip: ['barbell'],                 type: 'isolation', priority: 9  },
  { name: 'Closegrip bänkpress',    muscle: 'triceps',   secondary: ['chest'],               equip: ['barbell'],           type: 'compound',  priority: 8  },
  { name: 'Overhead extension kabel',muscle: 'triceps',  equip: ['cable'],                   type: 'isolation', priority: 8  },
  { name: 'Hantel overhead ext.',   muscle: 'triceps',   equip: ['dumbbell'],                type: 'isolation', priority: 7  },
  { name: 'Triceps kickback',       muscle: 'triceps',   equip: ['dumbbell'],                type: 'isolation', priority: 6  },

  // ── Quads ───────────────────────────────────────────────
  { name: 'Knäböj',                 muscle: 'quads',     secondary: ['glutes','hamstrings'], equip: ['barbell'],           type: 'compound',  priority: 10 },
  { name: 'Benpress',               muscle: 'quads',     secondary: ['glutes'],              equip: ['machine'],           type: 'compound',  priority: 9  },
  { name: 'Hack squat',             muscle: 'quads',     secondary: ['glutes'],              equip: ['machine'],           type: 'compound',  priority: 9  },
  { name: 'Smithknäböj',            muscle: 'quads',     secondary: ['glutes'],              equip: ['smith'],             type: 'compound',  priority: 7  },
  { name: 'Bulgariansk split squat',muscle: 'quads',     secondary: ['glutes'],              equip: ['barbell','dumbbell'],type: 'compound',  priority: 8  },
  { name: 'Utfallssteg',            muscle: 'quads',     secondary: ['glutes'],              equip: ['barbell','dumbbell','bodyweight'], type: 'compound', priority: 7 },
  { name: 'Benextension maskin',    muscle: 'quads',     equip: ['machine'],                 type: 'isolation', priority: 8  },
  { name: 'Goblet squat',           muscle: 'quads',     secondary: ['glutes'],              equip: ['dumbbell'],          type: 'compound',  priority: 7  },

  // ── Hamstrings ──────────────────────────────────────────
  { name: 'Rumänsk marklyft',       muscle: 'hamstrings',secondary: ['glutes'],              equip: ['barbell'],           type: 'compound',  priority: 10 },
  { name: 'Stiff leg deadlift',     muscle: 'hamstrings',secondary: ['glutes'],              equip: ['barbell'],           type: 'compound',  priority: 9  },
  { name: 'Benböj maskin (liggande)',muscle:'hamstrings', equip: ['machine'],                 type: 'isolation', priority: 9  },
  { name: 'Benböj maskin (sittande)',muscle:'hamstrings', equip: ['machine'],                 type: 'isolation', priority: 8  },
  { name: 'Nordic curl',            muscle: 'hamstrings',equip: ['bodyweight'],              type: 'isolation', priority: 7  },
  { name: 'Kabelbenböj',            muscle: 'hamstrings',equip: ['cable'],                   type: 'isolation', priority: 7  },
  { name: 'Hantel RDL',             muscle: 'hamstrings',secondary: ['glutes'],              equip: ['dumbbell'],          type: 'compound',  priority: 8  },

  // ── Glutes ──────────────────────────────────────────────
  { name: 'Hip thrust',             muscle: 'glutes',    secondary: ['hamstrings'],          equip: ['barbell'],           type: 'compound',  priority: 10 },
  { name: 'Kabelkickback',          muscle: 'glutes',    equip: ['cable'],                   type: 'isolation', priority: 8  },
  { name: 'Glute bridge',           muscle: 'glutes',    equip: ['bodyweight','barbell'],    type: 'compound',  priority: 7  },
  { name: 'Abduktormaskin',         muscle: 'glutes',    equip: ['machine'],                 type: 'isolation', priority: 6  },

  // ── Core ────────────────────────────────────────────────
  { name: 'Planka',                 muscle: 'core',      equip: ['bodyweight'],              type: 'isolation', priority: 7  },
  { name: 'Kabelcrunches',          muscle: 'core',      equip: ['cable'],                   type: 'isolation', priority: 8  },
  { name: 'Sit-ups',                muscle: 'core',      equip: ['bodyweight'],              type: 'isolation', priority: 6  },
]
