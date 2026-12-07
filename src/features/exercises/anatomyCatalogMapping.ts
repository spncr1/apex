// Local preview of the reviewed anatomy links until the database migration is applied.
// Keep this list in sync with 202612070001_anatomy_exercise_mapping.sql.
import type {
  MuscleGroupRow,
  MuscleSubdivisionRow,
} from '../../types/database';

const groupNames: Record<string, string> = {
  abs: 'Abs',
  abdominals: 'Abs',
  biceps: 'Biceps',
  forearms: 'Forearms',
  triceps: 'Triceps',
  legs: 'Legs',
  back: 'Back',
  chest: 'Chest',
  shoulders: 'Shoulders',
};

const labels: Record<string, Record<string, readonly string[]>> = {
  Abs: {
    Abs: ['Rectus Abdominis'],
    Obliques: ['External Obliques'],
  },
  Biceps: {
    'Biceps long head': ['Long head'],
    'Biceps short head': ['Short head'],
    Brachialis: [],
  },
  Forearms: {
    'Forearm flexors': ['Flexors'],
    'Forearm extensors': ['Extensors'],
  },
  Triceps: {
    'Triceps long head': ['Long head'],
    'Triceps lateral head': ['Lateral head'],
    'Triceps medial head': ['Medial head'],
  },
  Legs: {
    Quads: ['Quadriceps'],
    Adductors: [],
    'Hip flexors': [],
    'Tibialis anterior': ['Shins'],
    Hamstrings: [],
    Calves: [],
    Glutes: [],
  },
  Back: {
    Lats: ['Latissimus dorsi'],
    Traps: ['Trapezius'],
    'Spinal erectors': ['Erector spinae', 'Lower back'],
  },
  Chest: {
    'Upper chest': ['Clavicular Pectoralis Major'],
    'Mid chest': ['Middle chest', 'Sternocostal Pectoralis Major'],
    'Lower chest': ['Abdominal part of pectoralis major'],
  },
  Shoulders: {
    'Front delt': ['Anterior deltoids', 'Front delts'],
    'Side delt': ['Medial deltoids', 'Side delts'],
    'Rear delt': ['Posterior deltoids', 'Rear delts'],
  },
};

const exerciseTargets: Record<string, readonly (readonly [string, string])[]> =
  {
    'ab rope crunch': [['Abs', 'Abs']],
    'hanging knee raises/leg raises': [
      ['Abs', 'Abs'],
      ['Legs', 'Hip flexors'],
    ],
    'leg raises': [
      ['Abs', 'Abs'],
      ['Legs', 'Hip flexors'],
    ],
    'lying leg raises': [
      ['Abs', 'Abs'],
      ['Legs', 'Hip flexors'],
    ],
    'decline sit-ups': [
      ['Abs', 'Abs'],
      ['Legs', 'Hip flexors'],
    ],
    'l-sit': [
      ['Abs', 'Abs'],
      ['Legs', 'Hip flexors'],
    ],
    'cable woodchoppers': [['Abs', 'Obliques']],
    'cable curls (unilateral)': [
      ['Biceps', 'Biceps long head'],
      ['Biceps', 'Biceps short head'],
      ['Biceps', 'Brachialis'],
    ],
    'hammer curls': [
      ['Biceps', 'Brachialis'],
      ['Biceps', 'Biceps long head'],
      ['Biceps', 'Biceps short head'],
    ],
    'preacher curl (bilateral)': [
      ['Biceps', 'Biceps long head'],
      ['Biceps', 'Biceps short head'],
      ['Biceps', 'Brachialis'],
    ],
    'incline curls': [
      ['Biceps', 'Biceps long head'],
      ['Biceps', 'Biceps short head'],
      ['Biceps', 'Brachialis'],
    ],
    'preacher hammer curls': [
      ['Biceps', 'Brachialis'],
      ['Biceps', 'Biceps long head'],
      ['Biceps', 'Biceps short head'],
    ],
    'bench curls (unilateral)': [
      ['Biceps', 'Biceps long head'],
      ['Biceps', 'Biceps short head'],
      ['Biceps', 'Brachialis'],
    ],
    'wrist curls': [['Forearms', 'Forearm flexors']],
    'single-arm reverse wrist curl': [['Forearms', 'Forearm extensors']],
    'wrist extensions': [['Forearms', 'Forearm extensors']],
    'tricep extensions (unilateral)': [
      ['Triceps', 'Triceps long head'],
      ['Triceps', 'Triceps lateral head'],
      ['Triceps', 'Triceps medial head'],
    ],
    'tricep extensions': [
      ['Triceps', 'Triceps long head'],
      ['Triceps', 'Triceps lateral head'],
      ['Triceps', 'Triceps medial head'],
    ],
    'overhead extensions': [
      ['Triceps', 'Triceps long head'],
      ['Triceps', 'Triceps lateral head'],
      ['Triceps', 'Triceps medial head'],
    ],
    'katana extensions': [
      ['Triceps', 'Triceps long head'],
      ['Triceps', 'Triceps lateral head'],
      ['Triceps', 'Triceps medial head'],
    ],
    'cable dual tricep pushdown': [
      ['Triceps', 'Triceps long head'],
      ['Triceps', 'Triceps lateral head'],
      ['Triceps', 'Triceps medial head'],
    ],
    'single leg rdls': [
      ['Legs', 'Hamstrings'],
      ['Legs', 'Glutes'],
      ['Back', 'Spinal erectors'],
    ],
    'hip thrusts': [
      ['Legs', 'Glutes'],
      ['Legs', 'Hamstrings'],
    ],
    'back extensions': [
      ['Back', 'Spinal erectors'],
      ['Legs', 'Glutes'],
      ['Legs', 'Hamstrings'],
    ],
    'trap bar deadlifts': [
      ['Legs', 'Quads'],
      ['Legs', 'Glutes'],
      ['Legs', 'Hamstrings'],
      ['Back', 'Spinal erectors'],
    ],
    'calf raises (machine)': [['Legs', 'Calves']],
    'barbell squats': [
      ['Legs', 'Quads'],
      ['Legs', 'Glutes'],
      ['Legs', 'Adductors'],
    ],
    rdls: [
      ['Legs', 'Hamstrings'],
      ['Legs', 'Glutes'],
      ['Back', 'Spinal erectors'],
    ],
    'leg press': [
      ['Legs', 'Quads'],
      ['Legs', 'Glutes'],
      ['Legs', 'Adductors'],
    ],
    'seated hamstring curls': [['Legs', 'Hamstrings']],
    'single leg calf raises': [['Legs', 'Calves']],
    'atg split squats': [
      ['Legs', 'Quads'],
      ['Legs', 'Glutes'],
      ['Legs', 'Adductors'],
    ],
    'hack squats': [
      ['Legs', 'Quads'],
      ['Legs', 'Glutes'],
    ],
    'seated calf raises': [['Legs', 'Calves']],
    'leg extensions (unilateral)': [['Legs', 'Quads']],
    'leg extensions (bilateral)': [['Legs', 'Quads']],
    'assisted pull-ups': [
      ['Back', 'Lats'],
      ['Back', 'Traps'],
      ['Biceps', 'Biceps long head'],
      ['Biceps', 'Biceps short head'],
    ],
    'lat pulldowns': [
      ['Back', 'Lats'],
      ['Back', 'Traps'],
      ['Biceps', 'Biceps long head'],
      ['Biceps', 'Biceps short head'],
    ],
    'pull-ups': [
      ['Back', 'Lats'],
      ['Back', 'Traps'],
      ['Biceps', 'Biceps long head'],
      ['Biceps', 'Biceps short head'],
    ],
    'neutral-grip pull-ups': [
      ['Back', 'Lats'],
      ['Back', 'Traps'],
      ['Biceps', 'Biceps long head'],
      ['Biceps', 'Biceps short head'],
    ],
    'cable rows (neutral grip)': [
      ['Back', 'Lats'],
      ['Back', 'Traps'],
      ['Biceps', 'Biceps long head'],
      ['Biceps', 'Biceps short head'],
    ],
    'cable rows (wide grip)': [
      ['Back', 'Lats'],
      ['Back', 'Traps'],
      ['Shoulders', 'Rear delt'],
    ],
    'dumbbell shrugs': [['Back', 'Traps']],
    'modified lat prayer/pullover': [['Back', 'Lats']],
    'cross-body lat-pull around': [['Back', 'Lats']],
    'lumbar cable row (unilateral)': [
      ['Back', 'Lats'],
      ['Back', 'Traps'],
    ],
    'low row machine': [
      ['Back', 'Lats'],
      ['Back', 'Traps'],
      ['Biceps', 'Biceps long head'],
      ['Biceps', 'Biceps short head'],
    ],
    'cable lat-pulldown (unilateral)': [
      ['Back', 'Lats'],
      ['Biceps', 'Biceps long head'],
      ['Biceps', 'Biceps short head'],
    ],
    'neutral-grip pulldowns': [
      ['Back', 'Lats'],
      ['Biceps', 'Biceps long head'],
      ['Biceps', 'Biceps short head'],
    ],
    'low row machine (unilateral)': [
      ['Back', 'Lats'],
      ['Back', 'Traps'],
      ['Biceps', 'Biceps long head'],
      ['Biceps', 'Biceps short head'],
    ],
    'orbital row': [
      ['Back', 'Lats'],
      ['Back', 'Traps'],
      ['Biceps', 'Biceps long head'],
      ['Biceps', 'Biceps short head'],
    ],
    'unilateral pulldown': [
      ['Back', 'Lats'],
      ['Biceps', 'Biceps long head'],
      ['Biceps', 'Biceps short head'],
    ],
    dips: [
      ['Chest', 'Lower chest'],
      ['Triceps', 'Triceps long head'],
      ['Triceps', 'Triceps lateral head'],
      ['Triceps', 'Triceps medial head'],
    ],
    'pec deck flys': [['Chest', 'Mid chest']],
    'dumbbell chest press': [
      ['Chest', 'Mid chest'],
      ['Shoulders', 'Front delt'],
      ['Triceps', 'Triceps long head'],
      ['Triceps', 'Triceps lateral head'],
      ['Triceps', 'Triceps medial head'],
    ],
    'machine chest press': [
      ['Chest', 'Mid chest'],
      ['Shoulders', 'Front delt'],
      ['Triceps', 'Triceps long head'],
      ['Triceps', 'Triceps lateral head'],
      ['Triceps', 'Triceps medial head'],
    ],
    'incline dumbbell chest press': [
      ['Chest', 'Upper chest'],
      ['Shoulders', 'Front delt'],
      ['Triceps', 'Triceps long head'],
      ['Triceps', 'Triceps lateral head'],
      ['Triceps', 'Triceps medial head'],
    ],
    'dumbbell lateral raises': [['Shoulders', 'Side delt']],
    'cable front raises': [['Shoulders', 'Front delt']],
    'cable lateral raises': [['Shoulders', 'Side delt']],
    'machine shoulder press': [
      ['Shoulders', 'Front delt'],
      ['Shoulders', 'Side delt'],
      ['Triceps', 'Triceps long head'],
      ['Triceps', 'Triceps lateral head'],
      ['Triceps', 'Triceps medial head'],
    ],
    'face pulls': [
      ['Shoulders', 'Rear delt'],
      ['Back', 'Traps'],
    ],
    'dumbbell shoulder press': [
      ['Shoulders', 'Front delt'],
      ['Shoulders', 'Side delt'],
      ['Triceps', 'Triceps long head'],
      ['Triceps', 'Triceps lateral head'],
      ['Triceps', 'Triceps medial head'],
    ],
    'reverse deck flys': [
      ['Shoulders', 'Rear delt'],
      ['Back', 'Traps'],
    ],
    'lateral raises machine': [['Shoulders', 'Side delt']],
    'reverse cable fly': [
      ['Shoulders', 'Rear delt'],
      ['Back', 'Traps'],
    ],
  };

export function anatomyGroupName(name: string): string | null {
  return groupNames[name.trim().toLowerCase()] ?? null;
}

export function anatomyTargetsFor(
  name: string,
): readonly (readonly [string, string])[] {
  return exerciseTargets[name.trim().toLowerCase()] ?? [];
}

export function anatomyRegionName(
  groupName: string,
  name: string,
): string | null {
  const group = anatomyGroupName(groupName);
  if (!group) return null;
  const normalized = name.trim().toLowerCase();
  for (const [region, aliases] of Object.entries(labels[group])) {
    if (
      region.toLowerCase() === normalized ||
      aliases.some((alias) => alias.toLowerCase() === normalized)
    ) {
      return region;
    }
  }
  return null;
}

export function anatomyVisibleSubdivisions(
  group: MuscleGroupRow,
  saved: MuscleSubdivisionRow[],
): MuscleSubdivisionRow[] {
  const groupName = anatomyGroupName(group.name);
  if (!groupName) return saved;
  const visible = [...saved];
  for (const name of Object.keys(labels[groupName])) {
    if (saved.some((item) => anatomyRegionName(group.name, item.name) === name))
      continue;
    visible.push({
      id: `preview:${group.id}:${name}`,
      muscle_group_id: group.id,
      owner_id: group.owner_id,
      name,
      created_at: group.created_at,
    });
  }
  return visible.sort((a, b) => a.name.localeCompare(b.name));
}
