-- Enable RLS
-- Create Conversations Table
create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text default 'New Conversation',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Create Messages Table
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamptz not null default now()
);

-- Enable RLS on both tables
alter table public.conversations enable row level security;
alter table public.messages enable row level security;

-- Conversations Policies
drop policy if exists "Users can view their own conversations" on public.conversations;
create policy "Users can view their own conversations" on public.conversations
for select to authenticated using (auth.uid() = user_id);

drop policy if exists "Users can create their own conversations" on public.conversations;
create policy "Users can create their own conversations" on public.conversations
for insert to authenticated with check (auth.uid() = user_id);

drop policy if exists "Users can update their own conversations" on public.conversations;
create policy "Users can update their own conversations" on public.conversations
for update to authenticated using (auth.uid() = user_id);

-- Messages Policies
drop policy if exists "Users can view their own messages" on public.messages;
create policy "Users can view their own messages" on public.messages
for select to authenticated using (auth.uid() = user_id);

drop policy if exists "Users can create their own messages" on public.messages;
create policy "Users can create their own messages" on public.messages
for insert to authenticated with check (auth.uid() = user_id);
