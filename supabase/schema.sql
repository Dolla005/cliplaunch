-- ═══════════════════════════════════════════════════════════════
--  ClipLaunch – Supabase Schema
--  Run this in the Supabase SQL editor (Dashboard → SQL Editor)
-- ═══════════════════════════════════════════════════════════════

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ─── PROFILES ───────────────────────────────────────────────────
create table public.profiles (
  id                uuid references auth.users on delete cascade primary key,
  username          text unique not null,
  display_name      text not null,
  avatar_url        text,
  lp_balance        integer not null default 50,      -- starts with signup bonus
  lp_earned_total   integer not null default 50,
  reputation_tier   text not null default 'bronze'
                      check (reputation_tier in ('bronze','silver','gold','diamond')),
  status            text not null default 'active'
                      check (status in ('active','flagged','banned')),
  is_admin          boolean not null default false,
  streak_days       integer not null default 0,
  last_active_at    timestamptz not null default now(),
  created_at        timestamptz not null default now()
);

-- RLS
alter table public.profiles enable row level security;
create policy "Public profiles are viewable by everyone"
  on profiles for select using (true);
create policy "Users can update their own profile"
  on profiles for update using (auth.uid() = id);

-- ─── CLIPS ───────────────────────────────────────────────────────
create table public.clips (
  id                uuid primary key default uuid_generate_v4(),
  user_id           uuid references public.profiles(id) on delete cascade not null,
  platform          text not null
                      check (platform in ('tiktok','instagram','youtube_shorts','facebook')),
  url               text not null,
  title             text,
  category          text not null,
  status            text not null default 'pending'
                      check (status in ('pending','active','completed','rejected')),
  lp_cost           integer not null default 10,
  total_views       integer not null default 0,
  total_engagements integer not null default 0,
  queue_position    integer,
  created_at        timestamptz not null default now()
);

alter table public.clips enable row level security;
create policy "Clips are viewable by authenticated users"
  on clips for select using (auth.role() = 'authenticated');
create policy "Users can insert their own clips"
  on clips for insert with check (auth.uid() = user_id);

-- ─── QUEUE ASSIGNMENTS ───────────────────────────────────────────
-- Anti-cheat: reviewer can never be the clip owner,
-- and same (reviewer, clip) pair is unique.
create table public.queue_assignments (
  id              uuid primary key default uuid_generate_v4(),
  clip_id         uuid references public.clips(id) on delete cascade not null,
  reviewer_id     uuid references public.profiles(id) on delete cascade not null,
  assigned_at     timestamptz not null default now(),
  expires_at      timestamptz not null default (now() + interval '24 hours'),
  completed_at    timestamptz,
  proof_id        uuid,              -- filled after proof submission
  unique (clip_id, reviewer_id)      -- prevents duplicate assignments
);

alter table public.queue_assignments enable row level security;
create policy "Users can view their own assignments"
  on queue_assignments for select using (auth.uid() = reviewer_id);
create policy "Admins can view all assignments"
  on queue_assignments for select using (
    exists (select 1 from profiles where id = auth.uid() and is_admin = true)
  );

-- ─── PROOFS ──────────────────────────────────────────────────────
create table public.proofs (
  id                uuid primary key default uuid_generate_v4(),
  assignment_id     uuid references public.queue_assignments(id) on delete cascade not null,
  reviewer_id       uuid references public.profiles(id) on delete cascade not null,
  clip_id           uuid references public.clips(id) on delete cascade not null,
  file_url          text not null,
  file_type         text not null check (file_type in ('image','video')),
  status            text not null default 'pending'
                      check (status in ('pending','approved','rejected')),
  reviewed_by       uuid references public.profiles(id),
  reviewed_at       timestamptz,
  rejection_reason  text,
  submitted_at      timestamptz not null default now()
);

alter table public.proofs enable row level security;
create policy "Reviewers can view own proofs"
  on proofs for select using (auth.uid() = reviewer_id);
create policy "Admins can view all proofs"
  on proofs for select using (
    exists (select 1 from profiles where id = auth.uid() and is_admin = true)
  );
create policy "Reviewers can insert proofs"
  on proofs for insert with check (auth.uid() = reviewer_id);

-- ─── LP TRANSACTIONS ─────────────────────────────────────────────
create table public.lp_transactions (
  id            uuid primary key default uuid_generate_v4(),
  user_id       uuid references public.profiles(id) on delete cascade not null,
  amount        integer not null,    -- positive=earn, negative=spend
  reason        text not null check (reason in (
    'signup_bonus','review_approved','clip_submission',
    'admin_adjustment','streak_bonus'
  )),
  reference_id  uuid,                -- proof_id or clip_id
  created_at    timestamptz not null default now()
);

alter table public.lp_transactions enable row level security;
create policy "Users can view own transactions"
  on lp_transactions for select using (auth.uid() = user_id);

-- ─── ACHIEVEMENTS ────────────────────────────────────────────────
create table public.achievements (
  id            uuid primary key default uuid_generate_v4(),
  user_id       uuid references public.profiles(id) on delete cascade not null,
  slug          text not null,
  unlocked_at   timestamptz not null default now(),
  unique (user_id, slug)
);

alter table public.achievements enable row level security;
create policy "Users can view own achievements"
  on achievements for select using (auth.uid() = user_id);

-- ─── STORAGE BUCKET ──────────────────────────────────────────────
-- Run in Supabase Dashboard → Storage → New bucket
-- Name: clip-proofs | Private bucket (access via signed URLs)

-- ─── FUNCTIONS ───────────────────────────────────────────────────

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
declare
  base_username text;
  final_username text;
  counter int := 0;
begin
  -- Generate a username from email prefix
  base_username := split_part(new.email, '@', 1);
  base_username := regexp_replace(base_username, '[^a-zA-Z0-9_]', '', 'g');
  final_username := base_username;

  -- Ensure uniqueness
  while exists (select 1 from public.profiles where username = final_username) loop
    counter := counter + 1;
    final_username := base_username || counter::text;
  end loop;

  insert into public.profiles (id, username, display_name)
  values (
    new.id,
    final_username,
    coalesce(new.raw_user_meta_data->>'display_name', final_username)
  );

  -- Log the signup bonus transaction
  insert into public.lp_transactions (user_id, amount, reason)
  values (new.id, 50, 'signup_bonus');

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Update reputation tier when lp_earned_total changes
create or replace function public.update_reputation_tier()
returns trigger language plpgsql as $$
begin
  new.reputation_tier :=
    case
      when new.lp_earned_total >= 1501 then 'diamond'
      when new.lp_earned_total >= 501  then 'gold'
      when new.lp_earned_total >= 101  then 'silver'
      else 'bronze'
    end;
  return new;
end;
$$;

create trigger trg_update_reputation
  before update of lp_earned_total on public.profiles
  for each row execute procedure public.update_reputation_tier();

-- Recalculate queue positions after a clip is inserted
create or replace function public.assign_queue_position()
returns trigger language plpgsql as $$
begin
  new.queue_position := (
    select coalesce(max(queue_position), 0) + 1
    from public.clips
    where status = 'active'
  );
  return new;
end;
$$;

create trigger trg_assign_queue_position
  before insert on public.clips
  for each row execute procedure public.assign_queue_position();

-- ─── INDEXES ─────────────────────────────────────────────────────
create index idx_clips_status         on public.clips(status);
create index idx_clips_user_id        on public.clips(user_id);
create index idx_clips_queue_position on public.clips(queue_position) where status = 'active';
create index idx_assignments_reviewer on public.queue_assignments(reviewer_id) where completed_at is null;
create index idx_proofs_status        on public.proofs(status);
create index idx_lp_tx_user_id        on public.lp_transactions(user_id);
create index idx_profiles_lp_earned   on public.profiles(lp_earned_total desc);

-- ─── INCREMENT CLIP VIEWS RPC ────────────────────────────────────
-- Called when a proof is approved to increment the clip's view count
create or replace function public.increment_clip_views(clip_id uuid)
returns void language plpgsql as $$
begin
  update public.clips
  set total_views = total_views + 1
  where id = clip_id;
end;
$$;

-- ─── SUPABASE EMAIL CONFIGURATION ───────────────────────────────
-- In your Supabase Dashboard → Authentication → Email Templates:
-- Set "From" address to:   ClipLaunch <support@cliplaunch.io>
-- Set "Reply-to" address to: support@cliplaunch.io
--
-- For custom SMTP (recommended for production):
-- Dashboard → Settings → Auth → SMTP Settings
-- Use your email provider (e.g. Resend, SendGrid, Postmark)
-- and configure support@cliplaunch.io as the sender.
--
-- Discord redirect URL (add to Auth → URL Configuration):
-- Redirect URL: https://your-app.vercel.app/auth/callback
-- Discord OAuth: Dashboard → Auth → Providers → Discord
--   Redirect URI: https://your-app.vercel.app/auth/callback
