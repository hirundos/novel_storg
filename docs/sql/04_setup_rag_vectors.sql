-- Enable the vector extension
create extension if not exists vector;

-- Ensure rag_documents has the correct structure for Gemini text-embedding-004 (768 dimensions)
create table if not exists public.rag_documents (
  id uuid not null default gen_random_uuid(),
  work_id uuid not null references public.works(id) on delete cascade,
  source_type text not null, -- 'character', 'rule', 'chapter_summary'
  source_id uuid not null, -- FK
  content text not null,
  embedding vector(768), -- Gemini text-embedding-004
  updated_at timestamptz not null default now(),
  primary key (id)
);

-- Index for fast similarity search
create index if not exists rag_documents_embedding_idx 
on public.rag_documents 
using hnsw (embedding vector_cosine_ops);

-- RLS
alter table public.rag_documents enable row level security;

create policy "Users can view rag documents for their works"
  on public.rag_documents for select
  using (
    exists (
      select 1 from public.works
      where works.id = rag_documents.work_id
      and works.user_id = auth.uid()
    )
  );

create policy "Users can insert rag documents for their works"
  on public.rag_documents for insert
  with check (
    exists (
      select 1 from public.works
      where works.id = rag_documents.work_id
      and works.user_id = auth.uid()
    )
  );

create policy "Users can update rag documents for their works"
  on public.rag_documents for update
  using (
    exists (
      select 1 from public.works
      where works.id = rag_documents.work_id
      and works.user_id = auth.uid()
    )
  );

create policy "Users can delete rag documents for their works"
  on public.rag_documents for delete
  using (
    exists (
      select 1 from public.works
      where works.id = rag_documents.work_id
      and works.user_id = auth.uid()
    )
  );

-- RPC for similarity search
create or replace function match_rag_documents (
  query_embedding vector(768),
  match_threshold float,
  match_count int,
  filter_work_id uuid
)
returns table (
  id uuid,
  content text,
  similarity float
)
language plpgsql
as $$
begin
  return query
  select
    rag_documents.id,
    rag_documents.content,
    1 - (rag_documents.embedding <=> query_embedding) as similarity
  from rag_documents
  where rag_documents.work_id = filter_work_id
  and 1 - (rag_documents.embedding <=> query_embedding) > match_threshold
  order by rag_documents.embedding <=> query_embedding
  limit match_count;
end;
$$;
