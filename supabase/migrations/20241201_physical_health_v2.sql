-- ZENITH Physical Health Module V2
-- Weight tracking, Sleep, Water intake, Exercise, Yoga, Activities

-- =============================================================================
-- DROP EXISTING TABLES IF THEY EXIST (for clean migration)
-- =============================================================================
DROP TABLE IF EXISTS weekly_health_assessments CASCADE;
DROP TABLE IF EXISTS health_daily_notes CASCADE;
DROP TABLE IF EXISTS fitness_activities CASCADE;
DROP TABLE IF EXISTS yoga_library CASCADE;
DROP TABLE IF EXISTS exercise_library CASCADE;
DROP TABLE IF EXISTS water_intake_logs CASCADE;
DROP TABLE IF EXISTS sleep_logs CASCADE;
DROP TABLE IF EXISTS weight_logs CASCADE;

-- =============================================================================
-- WEIGHT TRACKING (Every 15 days with analysis)
-- =============================================================================
CREATE TABLE weight_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  date DATE NOT NULL,
  weight_kg DECIMAL(5,2) NOT NULL,
  body_fat_percentage DECIMAL(4,1),
  muscle_mass_kg DECIMAL(5,2),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, date)
);

CREATE INDEX idx_weight_logs_user_date ON weight_logs(user_id, date DESC);

-- =============================================================================
-- SLEEP TRACKING (Daily)
-- =============================================================================
CREATE TABLE sleep_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  date DATE NOT NULL,
  sleep_hours DECIMAL(3,1) NOT NULL,
  quality INTEGER NOT NULL CHECK (quality >= 1 AND quality <= 5),
  bed_time TIME,
  wake_time TIME,
  factors TEXT[],
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, date)
);

CREATE INDEX idx_sleep_logs_user_date ON sleep_logs(user_id, date DESC);

-- =============================================================================
-- WATER INTAKE TRACKING (Daily with intervals)
-- =============================================================================
CREATE TABLE water_intake_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  date DATE NOT NULL,
  target_liters DECIMAL(3,1) NOT NULL DEFAULT 3.0,
  intervals JSONB NOT NULL DEFAULT '[]',
  total_consumed DECIMAL(4,2) DEFAULT 0,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, date)
);

CREATE INDEX idx_water_intake_user_date ON water_intake_logs(user_id, date DESC);

-- =============================================================================
-- EXERCISE LIBRARY (Static data with tutorials)
-- =============================================================================
CREATE TABLE exercise_library (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('strength', 'cardio', 'flexibility', 'balance', 'core', 'full_body')),
  difficulty TEXT NOT NULL CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
  description TEXT NOT NULL,
  instructions TEXT[] NOT NULL,
  muscles_targeted TEXT[] NOT NULL,
  equipment_needed TEXT[],
  image_url TEXT,
  video_url TEXT,
  calories_per_minute DECIMAL(4,1),
  is_custom BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================================================
-- YOGA LIBRARY (Asanas with tutorials)
-- =============================================================================
CREATE TABLE yoga_library (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  sanskrit_name TEXT,
  category TEXT NOT NULL CHECK (category IN ('standing', 'seated', 'balance', 'backbend', 'forward_fold', 'twist', 'inversion', 'restorative')),
  difficulty TEXT NOT NULL CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
  description TEXT NOT NULL,
  benefits TEXT[] NOT NULL,
  instructions TEXT[] NOT NULL,
  precautions TEXT[],
  duration_seconds INTEGER,
  image_url TEXT,
  video_url TEXT,
  is_custom BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================================================
-- ACTIVITY LOGS (Yoga, Jogging, Walk, Exercise sessions)
-- =============================================================================
CREATE TABLE fitness_activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  date DATE NOT NULL,
  activity_type TEXT NOT NULL CHECK (activity_type IN ('yoga', 'jogging', 'walk', 'exercise', 'cycling', 'swimming', 'other')),
  duration_minutes INTEGER NOT NULL,
  intensity TEXT NOT NULL CHECK (intensity IN ('low', 'moderate', 'high', 'very_high')),
  distance_km DECIMAL(5,2),
  calories_burned INTEGER,
  exercises_performed JSONB,
  yoga_asanas_performed JSONB,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_fitness_activities_user_date ON fitness_activities(user_id, date DESC);
CREATE INDEX idx_fitness_activities_type ON fitness_activities(activity_type);

-- =============================================================================
-- DAILY HEALTH NOTES
-- =============================================================================
CREATE TABLE health_daily_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  date DATE NOT NULL,
  content TEXT NOT NULL,
  tags TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, date)
);

CREATE INDEX idx_health_notes_user_date ON health_daily_notes(user_id, date DESC);

-- =============================================================================
-- WEEKLY ASSESSMENTS
-- =============================================================================
CREATE TABLE weekly_health_assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  week_start DATE NOT NULL,
  week_end DATE NOT NULL,
  overall_rating INTEGER CHECK (overall_rating >= 1 AND overall_rating <= 10),
  weight_change_kg DECIMAL(4,2),
  avg_sleep_hours DECIMAL(3,1),
  avg_sleep_quality DECIMAL(2,1),
  total_exercise_minutes INTEGER,
  total_yoga_minutes INTEGER,
  total_cardio_minutes INTEGER,
  water_goal_achievement_pct DECIMAL(5,2),
  highlights TEXT[],
  improvements TEXT[],
  goals_for_next_week TEXT[],
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, week_start)
);

CREATE INDEX idx_weekly_assessments_user ON weekly_health_assessments(user_id, week_start DESC);

-- =============================================================================
-- INSERT DEFAULT EXERCISES
-- =============================================================================
INSERT INTO exercise_library (name, category, difficulty, description, instructions, muscles_targeted, calories_per_minute, equipment_needed) VALUES
-- Planks
('Plank', 'core', 'beginner',
 'A fundamental core exercise that builds stability and strength throughout your entire body.',
 ARRAY['Start in a push-up position with arms straight', 'Keep your body in a straight line from head to heels', 'Engage your core and glutes', 'Hold the position while breathing normally', 'Keep your neck neutral, looking at the floor'],
 ARRAY['Core', 'Shoulders', 'Back'],
 5.0, NULL),

('Side Plank', 'core', 'intermediate',
 'Targets the obliques and improves lateral core stability.',
 ARRAY['Lie on your side with legs extended', 'Prop yourself up on your forearm', 'Lift your hips off the ground', 'Keep your body in a straight line', 'Hold and breathe steadily'],
 ARRAY['Obliques', 'Core', 'Shoulders'],
 4.5, NULL),

-- Burpees
('Burpees', 'full_body', 'intermediate',
 'A high-intensity full-body exercise that builds strength and cardiovascular endurance.',
 ARRAY['Stand with feet shoulder-width apart', 'Squat down and place hands on floor', 'Jump feet back into plank position', 'Perform a push-up', 'Jump feet forward to hands', 'Jump up explosively with arms overhead'],
 ARRAY['Chest', 'Legs', 'Core', 'Arms'],
 10.0, NULL),

-- Push-ups
('Push-ups', 'strength', 'beginner',
 'Classic upper body exercise that builds pushing strength.',
 ARRAY['Start in plank position with hands slightly wider than shoulders', 'Lower your body until chest nearly touches floor', 'Keep your core engaged and body straight', 'Push back up to starting position', 'Keep elbows at 45-degree angle'],
 ARRAY['Chest', 'Triceps', 'Shoulders', 'Core'],
 7.0, NULL),

('Diamond Push-ups', 'strength', 'intermediate',
 'A push-up variation that emphasizes triceps development.',
 ARRAY['Form a diamond shape with your hands under your chest', 'Lower your body keeping elbows close', 'Push back up explosively', 'Keep core engaged throughout'],
 ARRAY['Triceps', 'Chest', 'Shoulders'],
 7.5, NULL),

-- Squats & Legs
('Jump Squats', 'cardio', 'intermediate',
 'Explosive lower body exercise that builds power and burns calories.',
 ARRAY['Stand with feet shoulder-width apart', 'Lower into a squat position', 'Explode upward jumping as high as possible', 'Land softly and immediately go into next rep'],
 ARRAY['Quadriceps', 'Glutes', 'Calves'],
 9.0, NULL),

('Lunges', 'strength', 'beginner',
 'Unilateral leg exercise that builds strength and balance.',
 ARRAY['Stand tall with feet hip-width apart', 'Step forward with one leg', 'Lower until both knees are at 90 degrees', 'Push through front heel to return', 'Alternate legs'],
 ARRAY['Quadriceps', 'Glutes', 'Hamstrings'],
 6.0, NULL),

-- Mountain Climbers
('Mountain Climbers', 'cardio', 'intermediate',
 'Dynamic core exercise that elevates heart rate and builds endurance.',
 ARRAY['Start in plank position', 'Drive one knee toward chest', 'Quickly switch legs in a running motion', 'Keep hips low and core engaged', 'Maintain steady breathing'],
 ARRAY['Core', 'Shoulders', 'Hip Flexors'],
 11.0, NULL),

-- Jumping Jacks
('Jumping Jacks', 'cardio', 'beginner',
 'Classic cardio exercise that warms up the entire body.',
 ARRAY['Stand with feet together and arms at sides', 'Jump feet apart while raising arms overhead', 'Jump back to starting position', 'Repeat in a continuous motion'],
 ARRAY['Full Body', 'Shoulders', 'Calves'],
 8.0, NULL),

-- Crunches
('Bicycle Crunches', 'core', 'intermediate',
 'Effective abdominal exercise that targets the entire core.',
 ARRAY['Lie on back with hands behind head', 'Lift shoulders off ground', 'Bring right elbow to left knee while extending right leg', 'Alternate sides in a cycling motion', 'Keep lower back pressed to floor'],
 ARRAY['Abs', 'Obliques'],
 6.0, NULL),

-- High Knees
('High Knees', 'cardio', 'beginner',
 'Running in place with exaggerated knee lift for cardio conditioning.',
 ARRAY['Stand with feet hip-width apart', 'Run in place bringing knees to waist height', 'Pump arms in running motion', 'Land on balls of feet', 'Maintain quick pace'],
 ARRAY['Hip Flexors', 'Quadriceps', 'Core'],
 9.5, NULL),

-- Dips
('Tricep Dips', 'strength', 'intermediate',
 'Upper body exercise focusing on triceps using body weight.',
 ARRAY['Sit on edge of sturdy chair or bench', 'Place hands beside hips, fingers forward', 'Slide off edge, supporting weight with arms', 'Lower body by bending elbows to 90 degrees', 'Push back up to start'],
 ARRAY['Triceps', 'Chest', 'Shoulders'],
 5.5, ARRAY['Chair or Bench']);

-- =============================================================================
-- INSERT DEFAULT YOGA ASANAS
-- =============================================================================
INSERT INTO yoga_library (name, sanskrit_name, category, difficulty, description, benefits, instructions, precautions, duration_seconds) VALUES
-- Standing Poses
('Mountain Pose', 'Tadasana', 'standing', 'beginner',
 'The foundation of all standing poses, teaching proper alignment and body awareness.',
 ARRAY['Improves posture', 'Strengthens thighs and ankles', 'Increases awareness', 'Calms the mind'],
 ARRAY['Stand with feet together or hip-width apart', 'Distribute weight evenly on both feet', 'Engage thigh muscles and lift kneecaps', 'Lengthen tailbone toward floor', 'Roll shoulders back and down', 'Crown of head reaches toward ceiling', 'Arms relaxed at sides, palms facing forward'],
 ARRAY['Low blood pressure - be careful when standing for long periods'],
 60),

('Tree Pose', 'Vrikshasana', 'balance', 'beginner',
 'A standing balance pose that improves focus and strengthens the legs.',
 ARRAY['Improves balance', 'Strengthens legs and core', 'Opens hips', 'Calms the mind'],
 ARRAY['Stand in Mountain Pose', 'Shift weight onto left foot', 'Place right foot on inner left thigh or calf (avoid knee)', 'Bring hands to prayer at heart or raise overhead', 'Fix gaze on steady point', 'Hold and breathe', 'Repeat on other side'],
 ARRAY['Ankle or knee injuries'],
 30),

('Warrior I', 'Virabhadrasana I', 'standing', 'beginner',
 'A powerful standing pose that builds strength and stamina.',
 ARRAY['Strengthens legs and arms', 'Opens chest and hips', 'Improves focus and balance', 'Builds stamina'],
 ARRAY['From standing, step left foot back 3-4 feet', 'Turn left foot out 45 degrees', 'Bend right knee over ankle', 'Raise arms overhead, palms facing', 'Square hips forward', 'Gaze forward or up at hands'],
 ARRAY['High blood pressure', 'Heart problems', 'Shoulder injuries'],
 30),

('Warrior II', 'Virabhadrasana II', 'standing', 'beginner',
 'A foundational pose that builds leg strength and opens the hips.',
 ARRAY['Strengthens legs', 'Opens hips and chest', 'Improves stamina', 'Increases stability'],
 ARRAY['Stand with feet wide apart (about 4 feet)', 'Turn right foot out 90 degrees, left foot slightly in', 'Extend arms parallel to floor', 'Bend right knee over ankle', 'Turn head to look over right hand', 'Keep torso centered between legs'],
 ARRAY['High blood pressure', 'Neck problems - keep head neutral'],
 30),

-- Seated Poses
('Easy Pose', 'Sukhasana', 'seated', 'beginner',
 'A comfortable cross-legged sitting position for meditation and breathing.',
 ARRAY['Calms the mind', 'Opens hips', 'Strengthens back', 'Grounds energy'],
 ARRAY['Sit on floor or cushion', 'Cross legs with each foot under opposite knee', 'Sit up tall, lengthening spine', 'Rest hands on knees, palms up or down', 'Relax shoulders down', 'Close eyes or soften gaze'],
 ARRAY['Knee injuries - use props for support'],
 120),

('Seated Forward Bend', 'Paschimottanasana', 'forward_fold', 'beginner',
 'A calming forward fold that stretches the entire back body.',
 ARRAY['Stretches spine and hamstrings', 'Calms the nervous system', 'Improves digestion', 'Reduces stress'],
 ARRAY['Sit with legs extended forward', 'Flex feet, toes pointing up', 'Inhale and lengthen spine', 'Exhale and fold forward from hips', 'Reach for feet, ankles, or shins', 'Keep spine long, avoid rounding excessively'],
 ARRAY['Back injuries', 'Hamstring injuries'],
 60),

-- Backbends
('Cobra Pose', 'Bhujangasana', 'backbend', 'beginner',
 'A gentle backbend that strengthens the spine and opens the chest.',
 ARRAY['Strengthens spine', 'Opens chest and lungs', 'Stretches abdomen', 'Improves posture'],
 ARRAY['Lie face down with legs extended', 'Place hands under shoulders, elbows close to body', 'Press tops of feet into floor', 'Inhale and lift chest using back muscles', 'Keep elbows slightly bent', 'Look forward or slightly up', 'Keep shoulders away from ears'],
 ARRAY['Back injuries', 'Pregnancy', 'Carpal tunnel syndrome'],
 30),

('Bridge Pose', 'Setu Bandhasana', 'backbend', 'beginner',
 'A gentle backbend that opens the chest and strengthens the back.',
 ARRAY['Strengthens legs and glutes', 'Opens chest and heart', 'Stretches spine', 'Calms the mind'],
 ARRAY['Lie on back with knees bent', 'Place feet hip-width apart, close to hips', 'Arms alongside body, palms down', 'Press feet firmly into floor', 'Lift hips toward ceiling', 'Roll shoulders under and optionally interlace fingers', 'Keep thighs parallel'],
 ARRAY['Neck injuries - keep head still', 'Back injuries'],
 30),

-- Twists
('Half Lord of the Fishes', 'Ardha Matsyendrasana', 'twist', 'intermediate',
 'A seated twist that improves spinal mobility and aids digestion.',
 ARRAY['Improves spinal flexibility', 'Aids digestion', 'Opens shoulders', 'Energizes the spine'],
 ARRAY['Sit with legs extended', 'Bend right knee, place foot outside left thigh', 'Optionally bend left knee, bring heel near right hip', 'Inhale, lengthen spine', 'Exhale, twist to the right', 'Place right hand behind you for support', 'Hook left elbow outside right knee or hug knee', 'Look over right shoulder'],
 ARRAY['Spinal injuries', 'Pregnancy'],
 30),

-- Inversions
('Legs Up the Wall', 'Viparita Karani', 'inversion', 'beginner',
 'A restorative inversion that promotes relaxation and reduces fatigue.',
 ARRAY['Relieves tired legs', 'Calms nervous system', 'Reduces anxiety', 'Improves circulation'],
 ARRAY['Sit sideways against a wall', 'Swing legs up as you lie back', 'Scoot hips close to wall (or a few inches away)', 'Rest arms by sides, palms up', 'Close eyes and relax completely', 'Let gravity do the work'],
 ARRAY['Glaucoma', 'Uncontrolled high blood pressure'],
 300),

-- Restorative
('Child''s Pose', 'Balasana', 'restorative', 'beginner',
 'A resting pose that gently stretches the hips, thighs, and back.',
 ARRAY['Calms the mind', 'Relieves stress and fatigue', 'Stretches hips, thighs, and back', 'Promotes relaxation'],
 ARRAY['Kneel on floor with big toes together', 'Sit back on heels', 'Separate knees hip-width or wider', 'Fold forward, extending arms in front or alongside body', 'Rest forehead on floor or a prop', 'Relax and breathe deeply'],
 ARRAY['Knee injuries - use props', 'Pregnancy - keep knees wide'],
 60),

('Corpse Pose', 'Savasana', 'restorative', 'beginner',
 'The final relaxation pose that allows complete rest and integration of practice.',
 ARRAY['Reduces stress and anxiety', 'Lowers blood pressure', 'Promotes deep relaxation', 'Integrates practice benefits'],
 ARRAY['Lie flat on back', 'Extend legs, let feet fall naturally open', 'Place arms alongside body, slightly away from torso', 'Turn palms up', 'Close eyes', 'Relax every muscle from toes to head', 'Let go of all effort', 'Stay for 5-10 minutes'],
 NULL,
 300),

-- Forward Bends
('Standing Forward Bend', 'Uttanasana', 'forward_fold', 'beginner',
 'A standing forward fold that stretches the hamstrings and calms the mind.',
 ARRAY['Stretches hamstrings and calves', 'Strengthens thighs', 'Calms the brain', 'Reduces stress'],
 ARRAY['Stand in Mountain Pose', 'Inhale and raise arms overhead', 'Exhale and hinge forward from hips', 'Bring hands to floor, ankles, or shins', 'Let head hang heavy', 'Keep slight bend in knees if needed to protect lower back'],
 ARRAY['Back injuries', 'Glaucoma'],
 30),

('Downward-Facing Dog', 'Adho Mukha Svanasana', 'standing', 'beginner',
 'A foundational pose that stretches and strengthens the entire body.',
 ARRAY['Strengthens arms and legs', 'Stretches shoulders, hamstrings, and calves', 'Calms the brain', 'Energizes the body'],
 ARRAY['Start on hands and knees (tabletop position)', 'Tuck toes and lift hips up and back', 'Press hands firmly into floor, fingers spread', 'Straighten legs as much as comfortable', 'Let head hang between arms', 'Press chest toward thighs', 'Keep ears in line with upper arms'],
 ARRAY['Carpal tunnel syndrome', 'High blood pressure', 'Late-term pregnancy'],
 60);
