create extension if not exists "pgcrypto";

create table if not exists public.body_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  label text not null,
  unit_preference text not null default 'cm',
  measurements jsonb not null default '{}'::jsonb,
  measurement_quality jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id)
);

create table if not exists public.garments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category text not null,
  brand text not null,
  name text not null,
  fit_description text,
  fabric text,
  stretch_level text not null default 'none',
  intended_fit text not null default 'regular',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id)
);

create table if not exists public.garment_sizes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  garment_id uuid not null,
  size_label text not null,
  sort_order integer not null default 0,
  measurements jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id),
  constraint garment_sizes_garment_owner_fk
    foreign key (garment_id, user_id) references public.garments(id, user_id) on delete cascade
);

create table if not exists public.fit_analyses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  body_profile_id uuid,
  garment_id uuid,
  fit_engine_version text not null,
  recommended_size text not null,
  fit_class text not null,
  fit_score integer not null check (fit_score between 0 and 100),
  confidence integer not null check (confidence between 0 and 100),
  body_snapshot jsonb not null,
  garment_snapshot jsonb not null,
  results_json jsonb not null,
  created_at timestamptz not null default now(),
  unique (id, user_id),
  constraint fit_analyses_body_owner_fk
    foreign key (body_profile_id, user_id) references public.body_profiles(id, user_id) on delete set null,
  constraint fit_analyses_garment_owner_fk
    foreign key (garment_id, user_id) references public.garments(id, user_id) on delete set null
);

create table if not exists public.fit_feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  fit_analysis_id uuid not null,
  overall_feedback text not null,
  dimension_feedback jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  constraint fit_feedback_analysis_owner_fk
    foreign key (fit_analysis_id, user_id) references public.fit_analyses(id, user_id) on delete cascade
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists body_profiles_set_updated_at on public.body_profiles;
create trigger body_profiles_set_updated_at before update on public.body_profiles
for each row execute function public.set_updated_at();

drop trigger if exists garments_set_updated_at on public.garments;
create trigger garments_set_updated_at before update on public.garments
for each row execute function public.set_updated_at();

drop trigger if exists garment_sizes_set_updated_at on public.garment_sizes;
create trigger garment_sizes_set_updated_at before update on public.garment_sizes
for each row execute function public.set_updated_at();

alter table public.body_profiles enable row level security;
alter table public.garments enable row level security;
alter table public.garment_sizes enable row level security;
alter table public.fit_analyses enable row level security;
alter table public.fit_feedback enable row level security;

create policy "body_profiles_owner_select" on public.body_profiles for select using (auth.uid() = user_id);
create policy "body_profiles_owner_insert" on public.body_profiles for insert with check (auth.uid() = user_id);
create policy "body_profiles_owner_update" on public.body_profiles for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "body_profiles_owner_delete" on public.body_profiles for delete using (auth.uid() = user_id);

create policy "garments_owner_select" on public.garments for select using (auth.uid() = user_id);
create policy "garments_owner_insert" on public.garments for insert with check (auth.uid() = user_id);
create policy "garments_owner_update" on public.garments for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "garments_owner_delete" on public.garments for delete using (auth.uid() = user_id);

create policy "garment_sizes_owner_select" on public.garment_sizes for select using (auth.uid() = user_id);
create policy "garment_sizes_owner_insert" on public.garment_sizes for insert with check (auth.uid() = user_id);
create policy "garment_sizes_owner_update" on public.garment_sizes for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "garment_sizes_owner_delete" on public.garment_sizes for delete using (auth.uid() = user_id);

create policy "fit_analyses_owner_select" on public.fit_analyses for select using (auth.uid() = user_id);
create policy "fit_analyses_owner_insert" on public.fit_analyses for insert with check (auth.uid() = user_id);
create policy "fit_analyses_owner_delete" on public.fit_analyses for delete using (auth.uid() = user_id);

create policy "fit_feedback_owner_select" on public.fit_feedback for select using (auth.uid() = user_id);
create policy "fit_feedback_owner_insert" on public.fit_feedback for insert with check (auth.uid() = user_id);
create policy "fit_feedback_owner_delete" on public.fit_feedback for delete using (auth.uid() = user_id);
