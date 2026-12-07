-- Add selectable regions supported by the refined anatomy artwork.
-- Existing exercise assignments and history remain unchanged.
insert into public.muscle_subdivisions (muscle_group_id, owner_id, name)
select g.id, g.owner_id, region.name
from public.muscle_groups g
join (values
  ('Biceps', 'Biceps long head'),
  ('Biceps', 'Biceps short head'),
  ('Biceps', 'Brachialis'),
  ('Chest', 'Upper chest'),
  ('Chest', 'Mid chest'),
  ('Chest', 'Lower chest'),
  ('Back', 'Spinal erectors'),
  ('Lower back', 'Spinal erectors')
) as region(group_name, name) on lower(g.name) = lower(region.group_name)
where not exists (
  select 1 from public.muscle_subdivisions existing
  where existing.muscle_group_id = g.id
    and lower(existing.name) in (
      case region.name
        when 'Upper chest' then 'clavicular pectoralis major'
        when 'Mid chest' then 'sternocostal pectoralis major'
        when 'Spinal erectors' then 'erector spinae'
        else lower(region.name)
      end,
      lower(region.name),
      case when region.name = 'Spinal erectors' then 'lower back' else lower(region.name) end
    )
);
