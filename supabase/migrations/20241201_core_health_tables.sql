-- ZENITH - Core Health Tables
-- Tables for physical health and mental health daily tracking

-- =============================================================================
-- DROP EXISTING TABLES IF THEY EXIST (for clean migration)
-- =============================================================================
DROP TABLE IF EXISTS mental_health CASCADE;

-- =============================================================================
-- PHYSICAL HEALTH (Daily tracking)
-- =============================================================================



-- =============================================================================
-- MENTAL HEALTH (Daily tracking)
-- =============================================================================
CREATE TABLE mental_health (
id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
user_id TEXT NOT NULL,
date DATE NOT NULL,
mood_score INTEGER NOT NULL CHECK (mood_score >= 1 AND mood_score <= 10),
energy_level INTEGER CHECK (energy_level >= 1 AND energy_level <= 10),
stress_level INTEGER CHECK (stress_level >= 1 AND stress_level <= 10),
anxiety_level INTEGER CHECK (anxiety_level >= 1 AND anxiety_level <= 10),
sleep_quality INTEGER CHECK (sleep_quality >= 1 AND sleep_quality <= 5),
gratitude TEXT[],
journal_entry TEXT,
activities TEXT[],
triggers TEXT[],
coping_strategies TEXT[],
created_at TIMESTAMPTZ DEFAULT NOW(),
updated_at TIMESTAMPTZ DEFAULT NOW(),
UNIQUE(user_id, date)
);

CREATE INDEX idx_mental_health_user_date ON mental_health(user_id, date DESC);

-- =============================================================================
-- ENABLE ROW LEVEL SECURITY
-- =============================================================================

ALTER TABLE mental_health ENABLE ROW LEVEL SECURITY;

-- =============================================================================
-- RLS POLICIES (Allow all for single-user mode)
-- =============================================================================

CREATE POLICY "Allow all for mental_health" ON mental_health FOR ALL USING (true) WITH CHECK (true);
