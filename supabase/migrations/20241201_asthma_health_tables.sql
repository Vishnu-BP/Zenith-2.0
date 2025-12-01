-- ZENITH - Asthma Management & Health Tables
-- Tables for asthma tracking, medications, allergens, medical records, and doctor contacts

-- =============================================================================
-- DROP EXISTING TABLES IF THEY EXIST (for clean migration)
-- =============================================================================
DROP TABLE IF EXISTS medication_doses CASCADE;
DROP TABLE IF EXISTS asthma_logs CASCADE;
DROP TABLE IF EXISTS asthma_triggers CASCADE;
DROP TABLE IF EXISTS asthma_medications CASCADE;
DROP TABLE IF EXISTS known_allergens CASCADE;
DROP TABLE IF EXISTS medical_records CASCADE;
DROP TABLE IF EXISTS doctor_contacts CASCADE;

-- =============================================================================
-- ASTHMA MEDICATIONS
-- =============================================================================
CREATE TABLE asthma_medications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('controller', 'rescue', 'combination', 'biologic', 'other')),
  dosage TEXT NOT NULL,
  frequency TEXT NOT NULL,
  is_active BOOLEAN DEFAULT true,
  start_date DATE,
  end_date DATE,
  instructions TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_asthma_medications_user ON asthma_medications(user_id);
CREATE INDEX idx_asthma_medications_active ON asthma_medications(is_active);

-- =============================================================================
-- ASTHMA LOGS
-- =============================================================================
CREATE TABLE asthma_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  date DATE NOT NULL,
  time TIME NOT NULL,
  peak_flow INTEGER,
  severity TEXT NOT NULL CHECK (severity IN ('mild', 'moderate', 'severe')),
  symptoms TEXT[] NOT NULL,
  triggers TEXT[],
  medication_used TEXT[],
  rescue_inhaler_puffs INTEGER,
  notes TEXT,
  location TEXT,
  weather TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_asthma_logs_user_date ON asthma_logs(user_id, date DESC);
CREATE INDEX idx_asthma_logs_severity ON asthma_logs(severity);

-- =============================================================================
-- ASTHMA TRIGGERS
-- =============================================================================
CREATE TABLE asthma_triggers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('environmental', 'allergen', 'activity', 'emotional', 'other')),
  severity TEXT NOT NULL CHECK (severity IN ('mild', 'moderate', 'severe')),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_asthma_triggers_user ON asthma_triggers(user_id);

-- =============================================================================
-- MEDICATION DOSES
-- =============================================================================
CREATE TABLE medication_doses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  medication_id UUID NOT NULL REFERENCES asthma_medications(id) ON DELETE CASCADE,
  taken_at TIMESTAMPTZ NOT NULL,
  dosage_taken TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_medication_doses_user ON medication_doses(user_id);
CREATE INDEX idx_medication_doses_medication ON medication_doses(medication_id);
CREATE INDEX idx_medication_doses_taken_at ON medication_doses(taken_at DESC);

-- =============================================================================
-- KNOWN ALLERGENS
-- =============================================================================
CREATE TABLE known_allergens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('food', 'environmental', 'medication', 'insect', 'other')),
  severity TEXT NOT NULL CHECK (severity IN ('mild', 'moderate', 'severe', 'life_threatening')),
  reaction TEXT,
  diagnosed_date DATE,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_known_allergens_user ON known_allergens(user_id);

-- =============================================================================
-- MEDICAL RECORDS
-- =============================================================================
CREATE TABLE medical_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  title TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('prescription', 'lab_result', 'imaging', 'consultation', 'vaccination', 'other')),
  date DATE NOT NULL,
  doctor_name TEXT,
  facility TEXT,
  diagnosis TEXT,
  treatment TEXT,
  notes TEXT,
  file_url TEXT,
  file_name TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_medical_records_user_date ON medical_records(user_id, date DESC);
CREATE INDEX idx_medical_records_type ON medical_records(type);

-- =============================================================================
-- DOCTOR CONTACTS
-- =============================================================================
CREATE TABLE doctor_contacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  specialty TEXT NOT NULL CHECK (specialty IN ('general', 'pulmonologist', 'allergist', 'cardiologist', 'dermatologist', 'other')),
  hospital TEXT,
  phone TEXT,
  email TEXT,
  address TEXT,
  is_primary BOOLEAN DEFAULT false,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_doctor_contacts_user ON doctor_contacts(user_id);
CREATE INDEX idx_doctor_contacts_specialty ON doctor_contacts(specialty);

-- =============================================================================
-- ENABLE ROW LEVEL SECURITY
-- =============================================================================
ALTER TABLE asthma_medications ENABLE ROW LEVEL SECURITY;
ALTER TABLE asthma_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE asthma_triggers ENABLE ROW LEVEL SECURITY;
ALTER TABLE medication_doses ENABLE ROW LEVEL SECURITY;
ALTER TABLE known_allergens ENABLE ROW LEVEL SECURITY;
ALTER TABLE medical_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE doctor_contacts ENABLE ROW LEVEL SECURITY;

-- =============================================================================
-- RLS POLICIES (Allow all for single-user mode)
-- =============================================================================
CREATE POLICY "Allow all for asthma_medications" ON asthma_medications FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for asthma_logs" ON asthma_logs FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for asthma_triggers" ON asthma_triggers FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for medication_doses" ON medication_doses FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for known_allergens" ON known_allergens FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for medical_records" ON medical_records FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for doctor_contacts" ON doctor_contacts FOR ALL USING (true) WITH CHECK (true);
