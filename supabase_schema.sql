-- Enable the pgvector extension to work with embeddings
create extension if not exists vector;

-- Drop existing table if it exists to reset for new embedding dimensions
drop table if exists documents;

-- Create a table to store your documents
create table if not exists documents (
  id bigserial primary key,
  content text, -- corresponds to the text content
  metadata jsonb, -- corresponds to the metadata (e.g., source URL)
  embedding vector(384) -- 384 is the dimension for Hugging Face all-MiniLM-L6-v2
);

-- Create a function to search for documents based on embedding similarity
create or replace function match_documents (
  query_embedding vector(384),
  match_threshold float,
  match_count int
)
returns table (
  id bigint,
  content text,
  metadata jsonb,
  similarity float
)
language plpgsql
as $$
begin
  return query
  select
    documents.id,
    documents.content,
    documents.metadata,
    1 - (documents.embedding <=> query_embedding) as similarity
  from documents
  where 1 - (documents.embedding <=> query_embedding) > match_threshold
  order by similarity desc
  limit match_count;
end;
$$;
