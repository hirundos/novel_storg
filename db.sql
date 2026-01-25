-- UUID 생성
create extension if not exists "uuid-ossp";

-- 벡터 검색 (Supabase 기본 지원)
create extension if not exists vector;

-- Supabase Auth를 사용하므로 auth.users를 참조
-- 추가 사용자 정보가 필요한 경우 profiles 테이블 사용
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  display_name text,
  created_at timestamp with time zone default now()
);

create table works (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references profiles(id) on delete cascade,
  title text not null,
  genre text,
  description text,
  created_at timestamp with time zone default now()
);

create table characters (
  id uuid primary key default uuid_generate_v4(),
  work_id uuid not null references works(id) on delete cascade,
  name text not null,
  role text,
  traits jsonb default '{}'::jsonb,
  appearance jsonb default '{}'::jsonb,
  abilities jsonb default '{}'::jsonb,
  first_chapter int,
  notes text,
  version int default 1,
  updated_at timestamp with time zone default now()
);

create table world_rules (
  id uuid primary key default uuid_generate_v4(),
  work_id uuid not null references works(id) on delete cascade,
  category text,
  content text not null,
  constraints jsonb default '{}'::jsonb,
  version int default 1,
  updated_at timestamp with time zone default now()
);

create table relationships (
  id uuid primary key default uuid_generate_v4(),
  work_id uuid not null references works(id) on delete cascade,
  from_character uuid not null references characters(id) on delete cascade,
  to_character uuid not null references characters(id) on delete cascade,
  relation_type text,
  notes text
);

create table story_arcs (
  id uuid primary key default uuid_generate_v4(),
  work_id uuid not null references works(id) on delete cascade,
  title text not null,
  summary text,
  start_chapter int,
  end_chapter int
);

create table chapters (
  id uuid primary key default uuid_generate_v4(),
  work_id uuid not null references works(id) on delete cascade,
  arc_id uuid references story_arcs(id),
  chapter_number int not null,
  summary text,
  draft_content text,
  final_content text,
  status text default 'planned', -- planned / drafted / published
  created_at timestamp with time zone default now(),
  unique (work_id, chapter_number)
);

create table chapter_events (
  id uuid primary key default uuid_generate_v4(),
  chapter_id uuid not null references chapters(id) on delete cascade,
  event_order int not null,
  description text not null,
  involved_characters uuid[] default '{}'
);

create table rag_documents (
  id uuid primary key default uuid_generate_v4(),
  work_id uuid not null references works(id) on delete cascade,
  source_type text not null,   -- character / rule / arc / chapter
  source_id uuid not null,
  content text not null,
  embedding vector(1536),
  updated_at timestamp with time zone default now()
);

-- 작품별 빠른 조회
create index idx_characters_work_id on characters(work_id);
create index idx_world_rules_work_id on world_rules(work_id);
create index idx_chapters_work_id on chapters(work_id);

-- 회차 이벤트 정렬
create index idx_chapter_events_chapter_id
on chapter_events(chapter_id, event_order);

-- RAG 벡터 검색
create index idx_rag_embedding
on rag_documents
using ivfflat (embedding vector_cosine_ops)
with (lists = 100);
