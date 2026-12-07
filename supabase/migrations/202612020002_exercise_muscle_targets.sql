-- An exercise keeps its existing primary classification in public.exercises.
-- These optional links describe other muscle regions the same exercise trains.
-- No exercise IDs, session records, or existing classifications are changed.
create table public.exercise_muscle_targets (
  id uuid primary key default gen_random_uuid(),
  exercise_id uuid not null references public.exercises (id) on delete cascade,
  muscle_group_id uuid not null references public.muscle_groups (id),
  muscle_subdivision_id uuid references public.muscle_subdivisions (id) on delete cascade,
  owner_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create unique index exercise_muscle_targets_group_key
  on public.exercise_muscle_targets (exercise_id, muscle_group_id)
  where muscle_subdivision_id is null;
create unique index exercise_muscle_targets_subdivision_key
  on public.exercise_muscle_targets (exercise_id, muscle_subdivision_id)
  where muscle_subdivision_id is not null;
create index exercise_muscle_targets_group_lookup
  on public.exercise_muscle_targets (muscle_group_id, muscle_subdivision_id);

alter table public.exercise_muscle_targets enable row level security;
grant select, insert, update, delete on public.exercise_muscle_targets to authenticated;

create policy exercise_muscle_targets_read
  on public.exercise_muscle_targets for select to authenticated
  using (
    owner_id = (select auth.uid())
    and exists (
      select 1 from public.exercises e
      where e.id = exercise_id and e.owner_id = (select auth.uid())
    )
  );
create policy exercise_muscle_targets_add
  on public.exercise_muscle_targets for insert to authenticated
  with check (
    owner_id = (select auth.uid())
    and exists (
      select 1 from public.exercises e
      where e.id = exercise_id and e.owner_id = (select auth.uid())
    )
    and exists (
      select 1 from public.muscle_groups g
      where g.id = muscle_group_id
        and (g.owner_id is null or g.owner_id = (select auth.uid()))
    )
    and (muscle_subdivision_id is null or exists (
      select 1 from public.muscle_subdivisions s
      where s.id = muscle_subdivision_id
        and s.muscle_group_id = muscle_group_id
        and (s.owner_id is null or s.owner_id = (select auth.uid()))
    ))
  );
create policy exercise_muscle_targets_remove
  on public.exercise_muscle_targets for delete to authenticated
  using (owner_id = (select auth.uid()));
