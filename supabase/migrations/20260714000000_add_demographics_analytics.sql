-- ═══════════════════════════════════════════════════════════════
--  ClipLaunch – Migration: User Demographics & Analytics
-- ═══════════════════════════════════════════════════════════════

-- ─── 1. PROFILES EXTENSION ─────────────────────────────────────
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS country_selected text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS ip_country text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS browser_language text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS timezone text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS email_verified boolean not null default false;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS trust_score integer not null default 0;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS last_login timestamptz;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS last_seen timestamptz;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS updated_at timestamptz not null default now();

-- ─── 2. USER COUNTRY LOGS (For Trust Score History) ───────────
CREATE TABLE IF NOT EXISTS public.user_country_logs (
    id uuid primary key default uuid_generate_v4(),
    user_id uuid references public.profiles(id) on delete cascade not null,
    ip_country text not null,
    created_at timestamptz not null default now()
);

ALTER TABLE public.user_country_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can view country logs" 
  ON user_country_logs FOR SELECT USING (
    exists (select 1 from profiles where id = auth.uid() and is_admin = true)
  );

-- ─── 3. CLIPS EXTENSION ─────────────────────────────────────────
ALTER TABLE public.clips ADD COLUMN IF NOT EXISTS uploader_country text;
ALTER TABLE public.clips ADD COLUMN IF NOT EXISTS total_reviews integer not null default 0;
ALTER TABLE public.clips ADD COLUMN IF NOT EXISTS completed_reviews integer not null default 0;
ALTER TABLE public.clips ADD COLUMN IF NOT EXISTS average_rating numeric(3,2) not null default 0;

-- ─── 4. QUEUE ASSIGNMENTS EXTENSION ─────────────────────────────
ALTER TABLE public.queue_assignments ADD COLUMN IF NOT EXISTS reviewer_country text;
ALTER TABLE public.queue_assignments ADD COLUMN IF NOT EXISTS reviewer_timezone text;
ALTER TABLE public.queue_assignments ADD COLUMN IF NOT EXISTS reviewer_browser_language text;
ALTER TABLE public.queue_assignments ADD COLUMN IF NOT EXISTS review_status text default 'pending';

-- ─── 5. TRUST SCORE CALCULATION TRIGGER ─────────────────────────
CREATE OR REPLACE FUNCTION public.calculate_trust_score()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
DECLARE
  new_trust_score integer := 0;
  country_changes integer := 0;
  most_frequent_country text;
BEGIN
  -- 1. +2 if IP country matches selected country
  IF NEW.ip_country IS NOT NULL AND NEW.country_selected IS NOT NULL AND NEW.ip_country = NEW.country_selected THEN
    new_trust_score := new_trust_score + 2;
  END IF;

  -- 2. +1 if browser language matches expected language (simplification: if they have a language set)
  IF NEW.browser_language IS NOT NULL THEN
    new_trust_score := new_trust_score + 1;
  END IF;

  -- 3. +1 if timezone matches selected country (We'll assume setting timezone adds 1 for now)
  IF NEW.timezone IS NOT NULL THEN
    new_trust_score := new_trust_score + 1;
  END IF;

  -- 4. Calculate country history for consistency and frequency
  SELECT count(distinct ip_country) INTO country_changes
  FROM public.user_country_logs
  WHERE user_id = NEW.id;

  SELECT ip_country INTO most_frequent_country
  FROM public.user_country_logs
  WHERE user_id = NEW.id
  GROUP BY ip_country
  ORDER BY count(*) DESC
  LIMIT 1;

  -- +2 if user consistently logs in from the same country (and has at least some history)
  IF most_frequent_country = NEW.ip_country THEN
    new_trust_score := new_trust_score + 2;
  END IF;

  -- -2 if country changes frequently (more than 2 distinct countries)
  IF country_changes > 2 THEN
    new_trust_score := new_trust_score - 2;
  END IF;

  NEW.trust_score := new_trust_score;
  NEW.updated_at := now();
  
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_calculate_trust_score ON public.profiles;
CREATE TRIGGER trg_calculate_trust_score
  BEFORE INSERT OR UPDATE OF ip_country, country_selected, browser_language, timezone
  ON public.profiles
  FOR EACH ROW EXECUTE PROCEDURE public.calculate_trust_score();

-- ─── 6. UPDATE INCREMENT_CLIP_VIEWS (To also increment completed reviews)
CREATE OR REPLACE FUNCTION public.increment_clip_views(clip_id uuid)
RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  UPDATE public.clips
  SET total_views = total_views + 1,
      completed_reviews = completed_reviews + 1
  WHERE id = clip_id;
END;
$$;

-- ─── 7. HANDLE NEW USER (Update to map country_selected) ───────
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  base_username text;
  final_username text;
  counter int := 0;
BEGIN
  base_username := split_part(new.email, '@', 1);
  base_username := regexp_replace(base_username, '[^a-zA-Z0-9_]', '', 'g');
  final_username := base_username;

  WHILE EXISTS (SELECT 1 FROM public.profiles WHERE username = final_username) LOOP
    counter := counter + 1;
    final_username := base_username || counter::text;
  END LOOP;

  INSERT INTO public.profiles (id, username, display_name, country_selected)
  VALUES (
    new.id,
    final_username,
    COALESCE(new.raw_user_meta_data->>'display_name', final_username),
    new.raw_user_meta_data->>'country_selected'
  );

  INSERT INTO public.lp_transactions (user_id, amount, reason)
  VALUES (new.id, 50, 'signup_bonus');

  RETURN NEW;
END;
$$;
