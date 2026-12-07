-- Fill the existing anatomy controls with exercise links from ANATOMY_MAPPING_REVIEW.md.
-- The existing primary group, exercise IDs, workout history, and session data stay untouched.
-- Match user-owned exercises by exact name only when that name is unique for the
-- owner. This also covers exercises moved to a new primary group. Missing, renamed,
-- or duplicate names are skipped; ambiguous movements in the review are skipped.
-- This is idempotent and preserves links the user has already added.

with group_alias(actual_name, group_key) as (values
  ('abs', 'Abs'), ('abdominals', 'Abs'), ('biceps', 'Biceps'), ('forearms', 'Forearms'), ('triceps', 'Triceps'), ('legs', 'Legs'), ('back', 'Back'), ('chest', 'Chest'), ('shoulders', 'Shoulders')
),
label_def(group_key, name, aliases) as (values
  ('Abs', 'Abs', array['abs', 'rectus abdominis']::text[]),
  ('Abs', 'Obliques', array['obliques', 'external obliques']::text[]),
  ('Biceps', 'Biceps long head', array['biceps long head', 'long head']::text[]),
  ('Biceps', 'Biceps short head', array['biceps short head', 'short head']::text[]),
  ('Biceps', 'Brachialis', array['brachialis']::text[]),
  ('Forearms', 'Forearm flexors', array['forearm flexors', 'flexors']::text[]),
  ('Forearms', 'Forearm extensors', array['forearm extensors', 'extensors']::text[]),
  ('Triceps', 'Triceps long head', array['triceps long head', 'long head']::text[]),
  ('Triceps', 'Triceps lateral head', array['triceps lateral head', 'lateral head']::text[]),
  ('Triceps', 'Triceps medial head', array['triceps medial head', 'medial head']::text[]),
  ('Legs', 'Quads', array['quads', 'quadriceps']::text[]),
  ('Legs', 'Adductors', array['adductors']::text[]),
  ('Legs', 'Hip flexors', array['hip flexors']::text[]),
  ('Legs', 'Tibialis anterior', array['tibialis anterior', 'shins']::text[]),
  ('Legs', 'Hamstrings', array['hamstrings']::text[]),
  ('Legs', 'Calves', array['calves']::text[]),
  ('Legs', 'Glutes', array['glutes']::text[]),
  ('Back', 'Lats', array['lats', 'latissimus dorsi']::text[]),
  ('Back', 'Traps', array['traps', 'trapezius']::text[]),
  ('Back', 'Spinal erectors', array['spinal erectors', 'erector spinae', 'lower back']::text[]),
  ('Chest', 'Upper chest', array['upper chest', 'clavicular pectoralis major']::text[]),
  ('Chest', 'Mid chest', array['mid chest', 'middle chest', 'sternocostal pectoralis major']::text[]),
  ('Chest', 'Lower chest', array['lower chest', 'abdominal part of pectoralis major']::text[]),
  ('Shoulders', 'Front delt', array['front delt', 'anterior deltoids', 'front delts']::text[]),
  ('Shoulders', 'Side delt', array['side delt', 'medial deltoids', 'side delts']::text[]),
  ('Shoulders', 'Rear delt', array['rear delt', 'posterior deltoids', 'rear delts']::text[])
)
insert into public.muscle_subdivisions (muscle_group_id, owner_id, name)
select g.id, g.owner_id, ld.name
from public.muscle_groups g
join group_alias ga on ga.actual_name = lower(g.name)
join label_def ld on ld.group_key = ga.group_key
where g.owner_id is not null
  and not exists (
    select 1 from public.muscle_subdivisions s
    where s.muscle_group_id = g.id and lower(s.name) = any(ld.aliases)
  );

with group_alias(actual_name, group_key) as (values
  ('abs', 'Abs'), ('abdominals', 'Abs'), ('biceps', 'Biceps'), ('forearms', 'Forearms'), ('triceps', 'Triceps'), ('legs', 'Legs'), ('back', 'Back'), ('chest', 'Chest'), ('shoulders', 'Shoulders')
),
label_def(group_key, name, aliases) as (values
  ('Abs', 'Abs', array['abs', 'rectus abdominis']::text[]),
  ('Abs', 'Obliques', array['obliques', 'external obliques']::text[]),
  ('Biceps', 'Biceps long head', array['biceps long head', 'long head']::text[]),
  ('Biceps', 'Biceps short head', array['biceps short head', 'short head']::text[]),
  ('Biceps', 'Brachialis', array['brachialis']::text[]),
  ('Forearms', 'Forearm flexors', array['forearm flexors', 'flexors']::text[]),
  ('Forearms', 'Forearm extensors', array['forearm extensors', 'extensors']::text[]),
  ('Triceps', 'Triceps long head', array['triceps long head', 'long head']::text[]),
  ('Triceps', 'Triceps lateral head', array['triceps lateral head', 'lateral head']::text[]),
  ('Triceps', 'Triceps medial head', array['triceps medial head', 'medial head']::text[]),
  ('Legs', 'Quads', array['quads', 'quadriceps']::text[]),
  ('Legs', 'Adductors', array['adductors']::text[]),
  ('Legs', 'Hip flexors', array['hip flexors']::text[]),
  ('Legs', 'Tibialis anterior', array['tibialis anterior', 'shins']::text[]),
  ('Legs', 'Hamstrings', array['hamstrings']::text[]),
  ('Legs', 'Calves', array['calves']::text[]),
  ('Legs', 'Glutes', array['glutes']::text[]),
  ('Back', 'Lats', array['lats', 'latissimus dorsi']::text[]),
  ('Back', 'Traps', array['traps', 'trapezius']::text[]),
  ('Back', 'Spinal erectors', array['spinal erectors', 'erector spinae', 'lower back']::text[]),
  ('Chest', 'Upper chest', array['upper chest', 'clavicular pectoralis major']::text[]),
  ('Chest', 'Mid chest', array['mid chest', 'middle chest', 'sternocostal pectoralis major']::text[]),
  ('Chest', 'Lower chest', array['lower chest', 'abdominal part of pectoralis major']::text[]),
  ('Shoulders', 'Front delt', array['front delt', 'anterior deltoids', 'front delts']::text[]),
  ('Shoulders', 'Side delt', array['side delt', 'medial deltoids', 'side delts']::text[]),
  ('Shoulders', 'Rear delt', array['rear delt', 'posterior deltoids', 'rear delts']::text[])
),
desired(primary_group, exercise_name, target_group, subdivision) as (values
  ('Abs', 'Ab Rope Crunch', 'Abs', 'Abs'),
  ('Abs', 'Hanging Knee Raises/Leg Raises', 'Abs', 'Abs'),
  ('Abs', 'Hanging Knee Raises/Leg Raises', 'Legs', 'Hip flexors'),
  ('Abs', 'Leg Raises', 'Abs', 'Abs'),
  ('Abs', 'Leg Raises', 'Legs', 'Hip flexors'),
  ('Abs', 'Lying Leg Raises', 'Abs', 'Abs'),
  ('Abs', 'Lying Leg Raises', 'Legs', 'Hip flexors'),
  ('Abs', 'Decline Sit-Ups', 'Abs', 'Abs'),
  ('Abs', 'Decline Sit-Ups', 'Legs', 'Hip flexors'),
  ('Abs', 'L-Sit', 'Abs', 'Abs'),
  ('Abs', 'L-Sit', 'Legs', 'Hip flexors'),
  ('Abs', 'Cable Woodchoppers', 'Abs', 'Obliques'),
  ('Biceps', 'Cable Curls (unilateral)', 'Biceps', 'Biceps long head'),
  ('Biceps', 'Cable Curls (unilateral)', 'Biceps', 'Biceps short head'),
  ('Biceps', 'Cable Curls (unilateral)', 'Biceps', 'Brachialis'),
  ('Biceps', 'Hammer Curls', 'Biceps', 'Brachialis'),
  ('Biceps', 'Hammer Curls', 'Biceps', 'Biceps long head'),
  ('Biceps', 'Hammer Curls', 'Biceps', 'Biceps short head'),
  ('Biceps', 'Preacher Curl (bilateral)', 'Biceps', 'Biceps long head'),
  ('Biceps', 'Preacher Curl (bilateral)', 'Biceps', 'Biceps short head'),
  ('Biceps', 'Preacher Curl (bilateral)', 'Biceps', 'Brachialis'),
  ('Biceps', 'Incline Curls', 'Biceps', 'Biceps long head'),
  ('Biceps', 'Incline Curls', 'Biceps', 'Biceps short head'),
  ('Biceps', 'Incline Curls', 'Biceps', 'Brachialis'),
  ('Biceps', 'Preacher Hammer Curls', 'Biceps', 'Brachialis'),
  ('Biceps', 'Preacher Hammer Curls', 'Biceps', 'Biceps long head'),
  ('Biceps', 'Preacher Hammer Curls', 'Biceps', 'Biceps short head'),
  ('Biceps', 'Bench Curls (unilateral)', 'Biceps', 'Biceps long head'),
  ('Biceps', 'Bench Curls (unilateral)', 'Biceps', 'Biceps short head'),
  ('Biceps', 'Bench Curls (unilateral)', 'Biceps', 'Brachialis'),
  ('Forearms', 'Wrist Curls', 'Forearms', 'Forearm flexors'),
  ('Forearms', 'Single-arm Reverse Wrist Curl', 'Forearms', 'Forearm extensors'),
  ('Forearms', 'Wrist Extensions', 'Forearms', 'Forearm extensors'),
  ('Triceps', 'Tricep Extensions (unilateral)', 'Triceps', 'Triceps long head'),
  ('Triceps', 'Tricep Extensions (unilateral)', 'Triceps', 'Triceps lateral head'),
  ('Triceps', 'Tricep Extensions (unilateral)', 'Triceps', 'Triceps medial head'),
  ('Triceps', 'Tricep Extensions', 'Triceps', 'Triceps long head'),
  ('Triceps', 'Tricep Extensions', 'Triceps', 'Triceps lateral head'),
  ('Triceps', 'Tricep Extensions', 'Triceps', 'Triceps medial head'),
  ('Triceps', 'Overhead Extensions', 'Triceps', 'Triceps long head'),
  ('Triceps', 'Overhead Extensions', 'Triceps', 'Triceps lateral head'),
  ('Triceps', 'Overhead Extensions', 'Triceps', 'Triceps medial head'),
  ('Triceps', 'Katana Extensions', 'Triceps', 'Triceps long head'),
  ('Triceps', 'Katana Extensions', 'Triceps', 'Triceps lateral head'),
  ('Triceps', 'Katana Extensions', 'Triceps', 'Triceps medial head'),
  ('Triceps', 'Cable Dual Tricep Pushdown', 'Triceps', 'Triceps long head'),
  ('Triceps', 'Cable Dual Tricep Pushdown', 'Triceps', 'Triceps lateral head'),
  ('Triceps', 'Cable Dual Tricep Pushdown', 'Triceps', 'Triceps medial head'),
  ('Legs', 'Single Leg RDLs', 'Legs', 'Hamstrings'),
  ('Legs', 'Single Leg RDLs', 'Legs', 'Glutes'),
  ('Legs', 'Single Leg RDLs', 'Back', 'Spinal erectors'),
  ('Legs', 'Hip Thrusts', 'Legs', 'Glutes'),
  ('Legs', 'Hip Thrusts', 'Legs', 'Hamstrings'),
  ('Legs', 'Back Extensions', 'Back', 'Spinal erectors'),
  ('Legs', 'Back Extensions', 'Legs', 'Glutes'),
  ('Legs', 'Back Extensions', 'Legs', 'Hamstrings'),
  ('Legs', 'Trap Bar Deadlifts', 'Legs', 'Quads'),
  ('Legs', 'Trap Bar Deadlifts', 'Legs', 'Glutes'),
  ('Legs', 'Trap Bar Deadlifts', 'Legs', 'Hamstrings'),
  ('Legs', 'Trap Bar Deadlifts', 'Back', 'Spinal erectors'),
  ('Legs', 'Calf Raises (machine)', 'Legs', 'Calves'),
  ('Legs', 'Barbell Squats', 'Legs', 'Quads'),
  ('Legs', 'Barbell Squats', 'Legs', 'Glutes'),
  ('Legs', 'Barbell Squats', 'Legs', 'Adductors'),
  ('Legs', 'RDLs', 'Legs', 'Hamstrings'),
  ('Legs', 'RDLs', 'Legs', 'Glutes'),
  ('Legs', 'RDLs', 'Back', 'Spinal erectors'),
  ('Legs', 'Leg Press', 'Legs', 'Quads'),
  ('Legs', 'Leg Press', 'Legs', 'Glutes'),
  ('Legs', 'Leg Press', 'Legs', 'Adductors'),
  ('Legs', 'Seated Hamstring Curls', 'Legs', 'Hamstrings'),
  ('Legs', 'Single Leg Calf Raises', 'Legs', 'Calves'),
  ('Legs', 'ATG Split Squats', 'Legs', 'Quads'),
  ('Legs', 'ATG Split Squats', 'Legs', 'Glutes'),
  ('Legs', 'ATG Split Squats', 'Legs', 'Adductors'),
  ('Legs', 'Hack Squats', 'Legs', 'Quads'),
  ('Legs', 'Hack Squats', 'Legs', 'Glutes'),
  ('Legs', 'Seated Calf Raises', 'Legs', 'Calves'),
  ('Legs', 'Leg Extensions (unilateral)', 'Legs', 'Quads'),
  ('Legs', 'Leg Extensions (bilateral)', 'Legs', 'Quads'),
  ('Back', 'Assisted Pull-Ups', 'Back', 'Lats'),
  ('Back', 'Assisted Pull-Ups', 'Back', 'Traps'),
  ('Back', 'Assisted Pull-Ups', 'Biceps', 'Biceps long head'),
  ('Back', 'Assisted Pull-Ups', 'Biceps', 'Biceps short head'),
  ('Back', 'Lat Pulldowns', 'Back', 'Lats'),
  ('Back', 'Lat Pulldowns', 'Back', 'Traps'),
  ('Back', 'Lat Pulldowns', 'Biceps', 'Biceps long head'),
  ('Back', 'Lat Pulldowns', 'Biceps', 'Biceps short head'),
  ('Back', 'Pull-Ups', 'Back', 'Lats'),
  ('Back', 'Pull-Ups', 'Back', 'Traps'),
  ('Back', 'Pull-Ups', 'Biceps', 'Biceps long head'),
  ('Back', 'Pull-Ups', 'Biceps', 'Biceps short head'),
  ('Back', 'Neutral-Grip Pull-Ups', 'Back', 'Lats'),
  ('Back', 'Neutral-Grip Pull-Ups', 'Back', 'Traps'),
  ('Back', 'Neutral-Grip Pull-Ups', 'Biceps', 'Biceps long head'),
  ('Back', 'Neutral-Grip Pull-Ups', 'Biceps', 'Biceps short head'),
  ('Back', 'Cable Rows (neutral grip)', 'Back', 'Lats'),
  ('Back', 'Cable Rows (neutral grip)', 'Back', 'Traps'),
  ('Back', 'Cable Rows (neutral grip)', 'Biceps', 'Biceps long head'),
  ('Back', 'Cable Rows (neutral grip)', 'Biceps', 'Biceps short head'),
  ('Back', 'Cable Rows (wide grip)', 'Back', 'Lats'),
  ('Back', 'Cable Rows (wide grip)', 'Back', 'Traps'),
  ('Back', 'Cable Rows (wide grip)', 'Shoulders', 'Rear delt'),
  ('Back', 'Dumbbell Shrugs', 'Back', 'Traps'),
  ('Back', 'Modified Lat Prayer/Pullover', 'Back', 'Lats'),
  ('Back', 'Cross-body Lat-Pull Around', 'Back', 'Lats'),
  ('Back', 'Lumbar Cable Row (unilateral)', 'Back', 'Lats'),
  ('Back', 'Lumbar Cable Row (unilateral)', 'Back', 'Traps'),
  ('Back', 'Low Row Machine', 'Back', 'Lats'),
  ('Back', 'Low Row Machine', 'Back', 'Traps'),
  ('Back', 'Low Row Machine', 'Biceps', 'Biceps long head'),
  ('Back', 'Low Row Machine', 'Biceps', 'Biceps short head'),
  ('Back', 'Cable Lat-Pulldown (unilateral)', 'Back', 'Lats'),
  ('Back', 'Cable Lat-Pulldown (unilateral)', 'Biceps', 'Biceps long head'),
  ('Back', 'Cable Lat-Pulldown (unilateral)', 'Biceps', 'Biceps short head'),
  ('Back', 'Neutral-grip Pulldowns', 'Back', 'Lats'),
  ('Back', 'Neutral-grip Pulldowns', 'Biceps', 'Biceps long head'),
  ('Back', 'Neutral-grip Pulldowns', 'Biceps', 'Biceps short head'),
  ('Back', 'Low Row Machine (unilateral)', 'Back', 'Lats'),
  ('Back', 'Low Row Machine (unilateral)', 'Back', 'Traps'),
  ('Back', 'Low Row Machine (unilateral)', 'Biceps', 'Biceps long head'),
  ('Back', 'Low Row Machine (unilateral)', 'Biceps', 'Biceps short head'),
  ('Back', 'Orbital Row', 'Back', 'Lats'),
  ('Back', 'Orbital Row', 'Back', 'Traps'),
  ('Back', 'Orbital Row', 'Biceps', 'Biceps long head'),
  ('Back', 'Orbital Row', 'Biceps', 'Biceps short head'),
  ('Back', 'Unilateral Pulldown', 'Back', 'Lats'),
  ('Back', 'Unilateral Pulldown', 'Biceps', 'Biceps long head'),
  ('Back', 'Unilateral Pulldown', 'Biceps', 'Biceps short head'),
  ('Chest', 'Dips', 'Chest', 'Lower chest'),
  ('Chest', 'Dips', 'Triceps', 'Triceps long head'),
  ('Chest', 'Dips', 'Triceps', 'Triceps lateral head'),
  ('Chest', 'Dips', 'Triceps', 'Triceps medial head'),
  ('Chest', 'Pec Deck Flys', 'Chest', 'Mid chest'),
  ('Chest', 'Dumbbell Chest Press', 'Chest', 'Mid chest'),
  ('Chest', 'Dumbbell Chest Press', 'Shoulders', 'Front delt'),
  ('Chest', 'Dumbbell Chest Press', 'Triceps', 'Triceps long head'),
  ('Chest', 'Dumbbell Chest Press', 'Triceps', 'Triceps lateral head'),
  ('Chest', 'Dumbbell Chest Press', 'Triceps', 'Triceps medial head'),
  ('Chest', 'Machine Chest Press', 'Chest', 'Mid chest'),
  ('Chest', 'Machine Chest Press', 'Shoulders', 'Front delt'),
  ('Chest', 'Machine Chest Press', 'Triceps', 'Triceps long head'),
  ('Chest', 'Machine Chest Press', 'Triceps', 'Triceps lateral head'),
  ('Chest', 'Machine Chest Press', 'Triceps', 'Triceps medial head'),
  ('Chest', 'Incline Dumbbell Chest Press', 'Chest', 'Upper chest'),
  ('Chest', 'Incline Dumbbell Chest Press', 'Shoulders', 'Front delt'),
  ('Chest', 'Incline Dumbbell Chest Press', 'Triceps', 'Triceps long head'),
  ('Chest', 'Incline Dumbbell Chest Press', 'Triceps', 'Triceps lateral head'),
  ('Chest', 'Incline Dumbbell Chest Press', 'Triceps', 'Triceps medial head'),
  ('Shoulders', 'Dumbbell Lateral Raises', 'Shoulders', 'Side delt'),
  ('Shoulders', 'Cable Front Raises', 'Shoulders', 'Front delt'),
  ('Shoulders', 'Cable Lateral Raises', 'Shoulders', 'Side delt'),
  ('Shoulders', 'Machine Shoulder Press', 'Shoulders', 'Front delt'),
  ('Shoulders', 'Machine Shoulder Press', 'Shoulders', 'Side delt'),
  ('Shoulders', 'Machine Shoulder Press', 'Triceps', 'Triceps long head'),
  ('Shoulders', 'Machine Shoulder Press', 'Triceps', 'Triceps lateral head'),
  ('Shoulders', 'Machine Shoulder Press', 'Triceps', 'Triceps medial head'),
  ('Shoulders', 'Face Pulls', 'Shoulders', 'Rear delt'),
  ('Shoulders', 'Face Pulls', 'Back', 'Traps'),
  ('Shoulders', 'Dumbbell Shoulder Press', 'Shoulders', 'Front delt'),
  ('Shoulders', 'Dumbbell Shoulder Press', 'Shoulders', 'Side delt'),
  ('Shoulders', 'Dumbbell Shoulder Press', 'Triceps', 'Triceps long head'),
  ('Shoulders', 'Dumbbell Shoulder Press', 'Triceps', 'Triceps lateral head'),
  ('Shoulders', 'Dumbbell Shoulder Press', 'Triceps', 'Triceps medial head'),
  ('Shoulders', 'Reverse Deck Flys', 'Shoulders', 'Rear delt'),
  ('Shoulders', 'Reverse Deck Flys', 'Back', 'Traps'),
  ('Shoulders', 'Lateral Raises Machine', 'Shoulders', 'Side delt'),
  ('Shoulders', 'Reverse Cable Fly', 'Shoulders', 'Rear delt'),
  ('Shoulders', 'Reverse Cable Fly', 'Back', 'Traps')
)
insert into public.exercise_muscle_targets (exercise_id, muscle_group_id, muscle_subdivision_id, owner_id)
select distinct e.id, tg.id, chosen.id, e.owner_id
from desired d
join group_alias source_alias on source_alias.group_key = d.primary_group
join public.muscle_groups source_group
  on lower(source_group.name) = source_alias.actual_name
  and source_group.owner_id is not null
join public.exercises e
  on e.owner_id = source_group.owner_id
  and lower(e.name) = lower(d.exercise_name)
  and not exists (
    select 1 from public.exercises duplicate
    where duplicate.owner_id = e.owner_id
      and duplicate.id <> e.id
      and lower(duplicate.name) = lower(e.name)
  )
join group_alias target_alias on target_alias.group_key = d.target_group
join public.muscle_groups tg
  on lower(tg.name) = target_alias.actual_name
  and tg.owner_id = e.owner_id
join label_def ld
  on ld.group_key = d.target_group and ld.name = d.subdivision
join lateral (
  select s.id
  from public.muscle_subdivisions s
  where s.muscle_group_id = tg.id and lower(s.name) = any(ld.aliases)
  order by (lower(s.name) = lower(ld.name)) desc, s.created_at
  limit 1
) chosen on true
on conflict do nothing;
