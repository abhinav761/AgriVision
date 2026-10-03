create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  display_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.crop_predictions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  nitrogen double precision not null,
  phosphorus double precision not null,
  potassium double precision not null,
  temperature double precision not null,
  humidity double precision not null,
  ph double precision not null,
  rainfall double precision not null,
  recommended_crop text not null,
  confidence double precision,
  alternatives jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.disease_predictions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  predicted_class text not null,
  plant text not null,
  disease text not null,
  confidence double precision not null,
  top_predictions jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists crop_predictions_user_created_idx on public.crop_predictions (user_id, created_at desc);
create index if not exists disease_predictions_user_created_idx on public.disease_predictions (user_id, created_at desc);

alter table public.profiles enable row level security;
alter table public.crop_predictions enable row level security;
alter table public.disease_predictions enable row level security;

drop policy if exists "Users read own profile" on public.profiles;
create policy "Users read own profile" on public.profiles for select to authenticated using (auth.uid() = id);
drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile" on public.profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "Users read own crop predictions" on public.crop_predictions;
create policy "Users read own crop predictions" on public.crop_predictions for select to authenticated using (auth.uid() = user_id);
drop policy if exists "Users insert own crop predictions" on public.crop_predictions;
create policy "Users insert own crop predictions" on public.crop_predictions for insert to authenticated with check (auth.uid() = user_id);

drop policy if exists "Users read own disease predictions" on public.disease_predictions;
create policy "Users read own disease predictions" on public.disease_predictions for select to authenticated using (auth.uid() = user_id);
drop policy if exists "Users insert own disease predictions" on public.disease_predictions;
create policy "Users insert own disease predictions" on public.disease_predictions for insert to authenticated with check (auth.uid() = user_id);

-- Keep email owned by Auth and allow browser clients to edit only display_name/avatar_url.
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (display_name, avatar_url) on public.profiles to authenticated;
grant select, insert on public.crop_predictions, public.disease_predictions to authenticated;

create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end;
$$;
drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at before update on public.profiles
for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, display_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data ->> 'display_name', ''))
  on conflict (id) do update set email = excluded.email;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();
