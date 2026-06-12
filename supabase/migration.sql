-- 1. Create PROFILES Table
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    identity_title TEXT DEFAULT '',
    identity_traits TEXT[] DEFAULT '{}',
    one_year_lens TEXT DEFAULT '',
    one_month_lens TEXT DEFAULT '',
    daily_levers TEXT[] DEFAULT '{}',
    enemy_name TEXT DEFAULT '',
    enemy_beliefs TEXT DEFAULT '',
    fears TEXT DEFAULT '',
    limiting_beliefs TEXT DEFAULT '',
    autopilot_loops TEXT DEFAULT '',
    distractions TEXT DEFAULT '',
    emotional_triggers TEXT DEFAULT '',
    core_desires TEXT DEFAULT '',
    xp INTEGER DEFAULT 0,
    lang TEXT DEFAULT 'en',
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Create JOURNAL ENTRIES Table
CREATE TABLE IF NOT EXISTS public.journal_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    mindset_trend TEXT NOT NULL,
    score INTEGER NOT NULL,
    insights TEXT[] DEFAULT '{}',
    patterns_detected TEXT[] DEFAULT '{}',
    coach_response TEXT NOT NULL,
    suggested_action TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Create DISTRACTION LOGS Table
CREATE TABLE IF NOT EXISTS public.distraction_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    time TEXT NOT NULL,
    type TEXT NOT NULL,
    description TEXT NOT NULL,
    xp_effect INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. Create LIFE SYSTEMS Table
CREATE TABLE IF NOT EXISTS public.life_systems (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    category_id TEXT NOT NULL,
    friction TEXT DEFAULT '',
    standard TEXT DEFAULT '',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_user_category UNIQUE (user_id, category_id)
);

-- 5. ENABLE ROW LEVEL SECURITY (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.journal_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.distraction_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.life_systems ENABLE ROW LEVEL SECURITY;

-- 6. CREATE RLS POLICIES

-- Profiles policies
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
CREATE POLICY "Users can view own profile" 
    ON public.profiles FOR SELECT 
    USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
CREATE POLICY "Users can insert own profile" 
    ON public.profiles FOR INSERT 
    WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile" 
    ON public.profiles FOR UPDATE 
    USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id);

-- Journal Entries policies
DROP POLICY IF EXISTS "Users can view own journal entries" ON public.journal_entries;
CREATE POLICY "Users can view own journal entries" 
    ON public.journal_entries FOR SELECT 
    USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own journal entry" ON public.journal_entries;
CREATE POLICY "Users can insert own journal entry" 
    ON public.journal_entries FOR INSERT 
    WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own journal entry" ON public.journal_entries;
CREATE POLICY "Users can delete own journal entry" 
    ON public.journal_entries FOR DELETE 
    USING (auth.uid() = user_id);

-- Distraction Logs policies
DROP POLICY IF EXISTS "Users can view own distraction logs" ON public.distraction_logs;
CREATE POLICY "Users can view own distraction logs" 
    ON public.distraction_logs FOR SELECT 
    USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own distraction log" ON public.distraction_logs;
CREATE POLICY "Users can insert own distraction log" 
    ON public.distraction_logs FOR INSERT 
    WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own distraction log" ON public.distraction_logs;
CREATE POLICY "Users can delete own distraction log" 
    ON public.distraction_logs FOR DELETE 
    USING (auth.uid() = user_id);

-- Life Systems policies
DROP POLICY IF EXISTS "Users can view own life systems" ON public.life_systems;
CREATE POLICY "Users can view own life systems" 
    ON public.life_systems FOR SELECT 
    USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own life system" ON public.life_systems;
CREATE POLICY "Users can insert own life system" 
    ON public.life_systems FOR INSERT 
    WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own life system" ON public.life_systems;
CREATE POLICY "Users can update own life system" 
    ON public.life_systems FOR UPDATE 
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- 7. TRIGGER FOR AUTO-CREATING PROFILE UPON SIGNUP
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, lang, xp)
  VALUES (new.id, 'en', 0);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 8. Create REFLECTION EXCAVATIONS Table
CREATE TABLE IF NOT EXISTS public.reflection_excavations (
    user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    dissatisfaction TEXT DEFAULT '',
    complaints TEXT DEFAULT '',
    observed_wants TEXT DEFAULT '',
    unbearable_truth TEXT DEFAULT '',
    five_year_tuesday TEXT DEFAULT '',
    ten_year_tuesday TEXT DEFAULT '',
    end_of_life_cost TEXT DEFAULT '',
    trajectory_comparison TEXT DEFAULT '',
    identity_give_up TEXT DEFAULT '',
    embarrassing_reason TEXT DEFAULT '',
    protection_cost TEXT DEFAULT '',
    three_year_vision TEXT DEFAULT '',
    identity_statement TEXT DEFAULT '',
    action_this_week TEXT DEFAULT '',
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE public.reflection_excavations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own excavations" ON public.reflection_excavations;
CREATE POLICY "Users can view own excavations" 
    ON public.reflection_excavations FOR SELECT 
    USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own excavations" ON public.reflection_excavations;
CREATE POLICY "Users can insert own excavations" 
    ON public.reflection_excavations FOR INSERT 
    WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own excavations" ON public.reflection_excavations;
CREATE POLICY "Users can update own excavations" 
    ON public.reflection_excavations FOR UPDATE 
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);
