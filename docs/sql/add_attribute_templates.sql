-- Create a table for storing attribute templates (presets)
-- Run this in your Supabase SQL Editor

create table if not exists attribute_templates (
  id uuid default gen_random_uuid() primary key,
  work_id uuid not null references works(id) on delete cascade,
  name text not null,
  category text not null, -- 'traits', 'appearance', 'abilities'
  content jsonb not null, -- Stores the key-value pairs or just keys
  created_at timestamptz default now()
);

-- Index for faster lookups
create index if not exists idx_attribute_templates_work_category 
  on attribute_templates(work_id, category);

-- Enable RLS
alter table attribute_templates enable row level security;

-- Policies
-- Assuming 'works' table has 'user_id' column that links to auth.users.id
-- And we want to allow users to manage templates for works they own.

create policy "Users can view templates for their works"
  on attribute_templates for select
  using (
    exists (
      select 1 from works
      where works.id = attribute_templates.work_id
      and works.user_id = auth.uid()
    )
  );

create policy "Users can insert templates for their works"
  on attribute_templates for insert
  with check (
    exists (
      select 1 from works
      where works.id = attribute_templates.work_id
      and works.user_id = auth.uid()
    )
  );

create policy "Users can update templates for their works"
  on attribute_templates for update
  using (
    exists (
      select 1 from works
      where works.id = attribute_templates.work_id
      and works.user_id = auth.uid()
    )
  );

create policy "Users can delete templates for their works"
  on attribute_templates for delete
  using (
    exists (
      select 1 from works
      where works.id = attribute_templates.work_id
      and works.user_id = auth.uid()
    )
  );
