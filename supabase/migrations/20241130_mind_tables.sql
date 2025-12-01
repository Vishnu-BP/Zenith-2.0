-- ZENITH Mind Module Tables
-- mood_entries, recovery_entries, journal_entries

-- =============================================================================
-- MOOD ENTRIES TABLE
-- =============================================================================
CREATE TABLE IF NOT EXISTS mood_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  mood_score INTEGER NOT NULL CHECK (mood_score >= 1 AND mood_score <= 10),
  energy_level INTEGER CHECK (energy_level >= 1 AND energy_level <= 10),
  note TEXT,
  date DATE NOT NULL,
  time TIME NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for faster queries by date
CREATE INDEX IF NOT EXISTS idx_mood_entries_date ON mood_entries(date DESC);
CREATE INDEX IF NOT EXISTS idx_mood_entries_user_date ON mood_entries(user_id, date DESC);

-- =============================================================================
-- RECOVERY ENTRIES TABLE
-- =============================================================================
CREATE TABLE IF NOT EXISTS recovery_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  entry_type TEXT NOT NULL CHECK (entry_type IN ('urge', 'relapse')),
  triggers TEXT[],
  intensity INTEGER NOT NULL CHECK (intensity >= 1 AND intensity <= 10),
  notes TEXT,
  resisted BOOLEAN DEFAULT false,
  date DATE NOT NULL,
  time TIME NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_recovery_entries_date ON recovery_entries(date DESC);
CREATE INDEX IF NOT EXISTS idx_recovery_entries_user_date ON recovery_entries(user_id, date DESC);
CREATE INDEX IF NOT EXISTS idx_recovery_entries_type ON recovery_entries(entry_type);

-- =============================================================================
-- JOURNAL ENTRIES TABLE
-- =============================================================================
CREATE TABLE IF NOT EXISTS journal_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  title TEXT,
  content TEXT NOT NULL,
  mood_id UUID REFERENCES mood_entries(id) ON DELETE SET NULL,
  tags TEXT[],
  is_favorite BOOLEAN DEFAULT false,
  word_count INTEGER DEFAULT 0,
  date DATE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_journal_entries_date ON journal_entries(date DESC);
CREATE INDEX IF NOT EXISTS idx_journal_entries_user_date ON journal_entries(user_id, date DESC);
CREATE INDEX IF NOT EXISTS idx_journal_entries_favorite ON journal_entries(is_favorite) WHERE is_favorite = true;

-- =============================================================================
-- ROW LEVEL SECURITY (Optional - for multi-user support later)
-- =============================================================================
-- ALTER TABLE mood_entries ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE recovery_entries ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE journal_entries ENABLE ROW LEVEL SECURITY;
