-- Discipline Module Tables

-- =============================================================================
-- DISCIPLINE TASKS TABLE
-- =============================================================================
CREATE TABLE IF NOT EXISTS discipline_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  order_index SMALLINT NOT NULL,
  is_archived BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_discipline_tasks_user ON discipline_tasks(user_id);


-- =============================================================================
-- DISCIPLINE LOG TABLE
-- =============================================================================
CREATE TABLE IF NOT EXISTS discipline_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  task_id UUID REFERENCES discipline_tasks(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  is_completed BOOLEAN DEFAULT false,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, task_id, date)
);

CREATE INDEX IF NOT EXISTS idx_discipline_log_user_date ON discipline_log(user_id, date);
