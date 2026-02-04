-- Modify chronology_events for manual ordering
alter table public.chronology_events
add column order_index double precision not null default 0;

-- Drop calendar columns (optional, but requested to "remove" them)
-- We can keep them nullable just in case of data loss, but for this feature they are obsolete.
alter table public.chronology_events
drop column year,
drop column month,
drop column day;

-- Rename display_date to be more prominent? No, keep it.
-- Ensure display_date is effectively the "time" label.
alter table public.chronology_events
alter column display_date set default '';
