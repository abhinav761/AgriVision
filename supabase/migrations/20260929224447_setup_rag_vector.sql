-- Enable the pgvector extension to enable vector similarity search
create extension if not exists vector;

-- Create the knowledge base table
create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  content text not null,
  source text,
  category text,
  metadata jsonb default '{}'::jsonb,
  embedding vector(384), -- Matches sentence-transformers/all-MiniLM-L6-v2
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Create an index for fast similarity search
create index if not exists documents_embedding_idx on public.documents using hnsw (embedding vector_cosine_ops);

-- Enable RLS
alter table public.documents enable row level security;

-- Allow authenticated users to read documents
drop policy if exists "Users can read documents" on public.documents;
create policy "Users can read documents" on public.documents for select to authenticated using (true);

-- Only service role/admin can insert/update documents via the ingestion pipeline
-- We do not grant insert/update to authenticated users to prevent knowledge base pollution

-- Similarity Search RPC function
create or replace function match_documents (
  query_embedding vector(384),
  match_threshold float,
  match_count int,
  filter_category text default null
)
returns table (
  id uuid,
  title text,
  content text,
  source text,
  category text,
  metadata jsonb,
  similarity float
)
language plpgsql
as $$
begin
  return query
  select
    documents.id,
    documents.title,
    documents.content,
    documents.source,
    documents.category,
    documents.metadata,
    1 - (documents.embedding <=> query_embedding) as similarity
  from documents
  where (filter_category is null or documents.category = filter_category)
    and 1 - (documents.embedding <=> query_embedding) > match_threshold
  order by documents.embedding <=> query_embedding
  limit match_count;
end;
$$;
