-- Create chronology_events table
create table if not exists public.chronology_events (
  id uuid not null default gen_random_uuid(),
  work_id uuid not null references public.works(id) on delete cascade,
  title text not null,
  description text,
  year int not null,
  month int,
  day int,
  display_date text,
  created_at timestamptz not null default now(),
  primary key (id)
);

-- Enable RLS
alter table public.chronology_events enable row level security;

-- Create policies (assuming similar to other tables, based on work ownership)
-- We need to check if the user owns the work. 
-- Since I don't see the exact policies for other tables in the types, I'll assume a standard pattern.
-- Usually, we join on works table to check owner.

create policy "Users can view chronology events for their works"
  on public.chronology_events for select
  using (
    exists (
      select 1 from public.works
      where works.id = chronology_events.work_id
      and works.user_id = auth.uid()
    )
  );

create policy "Users can insert chronology events for their works"
  on public.chronology_events for insert
  with check (
    exists (
      select 1 from public.works
      where works.id = chronology_events.work_id
      and works.user_id = auth.uid()
    )
  );

create policy "Users can update chronology events for their works"
  on public.chronology_events for update
  using (
    exists (
      select 1 from public.works
      where works.id = chronology_events.work_id
      and works.user_id = auth.uid()
    )
  );

create policy "Users can delete chronology events for their works"
  on public.chronology_events for delete
  using (
    exists (
      select 1 from public.works
      where works.id = chronology_events.work_id
      and works.user_id = auth.uid()
    )
  );

-- Create indexes
create index chronology_events_work_id_idx on public.chronology_events(work_id);
create index chronology_events_date_idx on public.chronology_events(work_id, year, month, day);
