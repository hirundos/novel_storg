-- Add calendar_schema to works table
alter table public.works 
add column if not exists calendar_schema jsonb default '{"primary": "년", "secondary": "월", "tertiary": "일"}';
