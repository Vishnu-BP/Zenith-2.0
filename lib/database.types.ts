/**
 * ZENITH - Database Types
 * TypeScript interfaces for Supabase tables
 */

// =============================================================================
// FINANCE TYPES
// =============================================================================

export type TransactionType = 'income' | 'expense';

export type AccountType = 'cash' | 'bank' | 'credit' | 'savings' | 'investment' | 'other';

export type TransactionCategory =
  | 'food'
  | 'transport'
  | 'shopping'
  | 'bills'
  | 'entertainment'
  | 'health'
  | 'education'
  | 'salary'
  | 'freelance'
  | 'investment'
  | 'gift'
  | 'other';

export interface Account {
  id: string;
  user_id: string;
  name: string;
  type: AccountType;
  balance: number;
  currency: string;
  color: string;
  icon: string;
  is_default: boolean;
  created_at: string;
  updated_at: string;
}

export interface Transaction {
  id: string;
  user_id: string;
  account_id: string;
  type: TransactionType;
  amount: number;
  category: TransactionCategory;
  description: string;
  date: string;
  is_recurring: boolean;
  recurring_interval?: 'daily' | 'weekly' | 'monthly' | 'yearly';
  created_at: string;
  updated_at: string;
  // Joined data
  account?: Account;
}

export interface Budget {
  id: string;
  user_id: string;
  category: TransactionCategory;
  limit_amount: number;
  period: 'weekly' | 'monthly' | 'yearly';
  start_date: string;
  created_at: string;
  updated_at: string;
}

// =============================================================================
// CATEGORY CONFIGURATION
// =============================================================================

export const TRANSACTION_CATEGORIES: {
  id: TransactionCategory;
  label: string;
  icon: string;
  color: string;
  type: 'expense' | 'income' | 'both';
}[] = [
  { id: 'food', label: 'Food & Dining', icon: 'Utensils', color: '#F59E0B', type: 'expense' },
  { id: 'transport', label: 'Transport', icon: 'Car', color: '#3B82F6', type: 'expense' },
  { id: 'shopping', label: 'Shopping', icon: 'ShoppingBag', color: '#EC4899', type: 'expense' },
  { id: 'bills', label: 'Bills & Utilities', icon: 'Receipt', color: '#EF4444', type: 'expense' },
  { id: 'entertainment', label: 'Entertainment', icon: 'Film', color: '#8B5CF6', type: 'expense' },
  { id: 'health', label: 'Health', icon: 'Heart', color: '#10B981', type: 'expense' },
  { id: 'education', label: 'Education', icon: 'GraduationCap', color: '#06B6D4', type: 'expense' },
  { id: 'salary', label: 'Salary', icon: 'Briefcase', color: '#10B981', type: 'income' },
  { id: 'freelance', label: 'Freelance', icon: 'Laptop', color: '#8B5CF6', type: 'income' },
  { id: 'investment', label: 'Investment', icon: 'TrendingUp', color: '#F59E0B', type: 'both' },
  { id: 'gift', label: 'Gift', icon: 'Gift', color: '#EC4899', type: 'both' },
  { id: 'other', label: 'Other', icon: 'MoreHorizontal', color: '#6B7280', type: 'both' },
];

export const ACCOUNT_TYPES: {
  id: AccountType;
  label: string;
  icon: string;
  color: string;
}[] = [
  { id: 'cash', label: 'Cash', icon: 'Banknote', color: '#10B981' },
  { id: 'bank', label: 'Bank Account', icon: 'Building2', color: '#3B82F6' },
  { id: 'credit', label: 'Credit Card', icon: 'CreditCard', color: '#EF4444' },
  { id: 'savings', label: 'Savings', icon: 'PiggyBank', color: '#F59E0B' },
  { id: 'investment', label: 'Investment', icon: 'TrendingUp', color: '#8B5CF6' },
  { id: 'other', label: 'Other', icon: 'Wallet', color: '#6B7280' },
];

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

export const getCategoryConfig = (categoryId: TransactionCategory) => {
  return TRANSACTION_CATEGORIES.find((c) => c.id === categoryId) || TRANSACTION_CATEGORIES[11];
};

export const getAccountTypeConfig = (typeId: AccountType) => {
  return ACCOUNT_TYPES.find((t) => t.id === typeId) || ACCOUNT_TYPES[5];
};

export const formatCurrency = (amount: number, currency: string = 'INR'): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
};

// =============================================================================
// DOCUMENTS TYPES
// =============================================================================

export type DocumentCategory =
  | 'personal'
  | 'work'
  | 'finance'
  | 'health'
  | 'education'
  | 'legal'
  | 'travel'
  | 'insurance'
  | 'receipts'
  | 'other';

export interface Document {
  id: string;
  user_id: string;
  title: string;
  description?: string;
  category: DocumentCategory;
  file_url: string;
  file_name: string;
  file_type: string;
  file_size_bytes?: number;
  mime_type?: string;
  tags?: string[];
  is_favorite: boolean;
  is_archived: boolean;
  folder_id?: string;
  metadata?: Record<string, any>;
  created_at: string;
  updated_at: string;
  // Joined data
  folder?: DocumentFolder;
}

export interface DocumentFolder {
  id: string;
  user_id: string;
  name: string;
  parent_folder_id?: string;
  color: string;
  icon: string;
  created_at: string;
  updated_at: string;
}

export const DOCUMENT_CATEGORIES: {
  id: DocumentCategory;
  label: string;
  icon: string;
  color: string;
}[] = [
  { id: 'personal', label: 'Personal', icon: 'User', color: '#EC4899' },
  { id: 'work', label: 'Work', icon: 'Briefcase', color: '#F59E0B' },
  { id: 'finance', label: 'Finance', icon: 'Receipt', color: '#10B981' },
  { id: 'health', label: 'Health', icon: 'Heart', color: '#EF4444' },
  { id: 'education', label: 'Education', icon: 'GraduationCap', color: '#3B82F6' },
  { id: 'legal', label: 'Legal', icon: 'Scale', color: '#6366F1' },
  { id: 'travel', label: 'Travel', icon: 'Plane', color: '#06B6D4' },
  { id: 'insurance', label: 'Insurance', icon: 'Shield', color: '#8B5CF6' },
  { id: 'receipts', label: 'Receipts', icon: 'FileText', color: '#F97316' },
  { id: 'other', label: 'Other', icon: 'Folder', color: '#6B7280' },
];

export const getDocumentCategoryConfig = (categoryId: DocumentCategory) => {
  return DOCUMENT_CATEGORIES.find((c) => c.id === categoryId) || DOCUMENT_CATEGORIES[9];
};

export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
};

// =============================================================================
// ACTIVITY TYPES
// =============================================================================

export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';
export type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'cancelled';
export type TaskCategory = 'personal' | 'work' | 'health' | 'finance' | 'learning' | 'social' | 'errands' | 'other';
export type NoteCategory = 'general' | 'ideas' | 'work' | 'personal' | 'journal' | 'lists' | 'other';

export interface Task {
  id: string;
  user_id: string;
  title: string;
  description?: string;
  due_date?: string;
  due_time?: string;
  priority: TaskPriority;
  status: TaskStatus;
  category: TaskCategory;
  is_recurring: boolean;
  recurring_interval?: 'daily' | 'weekly' | 'monthly';
  parent_task_id?: string;
  tags?: string[];
  completed_at?: string;
  created_at: string;
  updated_at: string;
  // Computed
  subtasks?: Task[];
}

export interface Note {
  id: string;
  user_id: string;
  title: string;
  content: string;
  category: NoteCategory;
  is_pinned: boolean;
  is_archived: boolean;
  tags?: string[];
  color?: string;
  created_at: string;
  updated_at: string;
}

export interface DailyPlan {
  id: string;
  user_id: string;
  date: string;
  morning_routine?: string;
  afternoon_goals?: string;
  evening_reflection?: string;
  priorities?: string[];
  completed_items?: string[];
  notes?: string;
  mood_start?: number;
  mood_end?: number;
  created_at: string;
  updated_at: string;
}

export const TASK_PRIORITIES: {
  id: TaskPriority;
  label: string;
  color: string;
}[] = [
  { id: 'low', label: 'Low', color: '#6B7280' },
  { id: 'medium', label: 'Medium', color: '#3B82F6' },
  { id: 'high', label: 'High', color: '#F59E0B' },
  { id: 'urgent', label: 'Urgent', color: '#EF4444' },
];

export const TASK_CATEGORIES: {
  id: TaskCategory;
  label: string;
  icon: string;
  color: string;
}[] = [
  { id: 'personal', label: 'Personal', icon: 'User', color: '#EC4899' },
  { id: 'work', label: 'Work', icon: 'Briefcase', color: '#3B82F6' },
  { id: 'health', label: 'Health', icon: 'Heart', color: '#10B981' },
  { id: 'finance', label: 'Finance', icon: 'Wallet', color: '#F59E0B' },
  { id: 'learning', label: 'Learning', icon: 'GraduationCap', color: '#8B5CF6' },
  { id: 'social', label: 'Social', icon: 'Users', color: '#06B6D4' },
  { id: 'errands', label: 'Errands', icon: 'ShoppingCart', color: '#F97316' },
  { id: 'other', label: 'Other', icon: 'MoreHorizontal', color: '#6B7280' },
];

export const NOTE_CATEGORIES: {
  id: NoteCategory;
  label: string;
  icon: string;
  color: string;
}[] = [
  { id: 'general', label: 'General', icon: 'FileText', color: '#6B7280' },
  { id: 'ideas', label: 'Ideas', icon: 'Lightbulb', color: '#F59E0B' },
  { id: 'work', label: 'Work', icon: 'Briefcase', color: '#3B82F6' },
  { id: 'personal', label: 'Personal', icon: 'User', color: '#EC4899' },
  { id: 'journal', label: 'Journal', icon: 'BookOpen', color: '#8B5CF6' },
  { id: 'lists', label: 'Lists', icon: 'List', color: '#10B981' },
  { id: 'other', label: 'Other', icon: 'MoreHorizontal', color: '#6B7280' },
];

export const getTaskPriorityConfig = (priorityId: TaskPriority) => {
  return TASK_PRIORITIES.find((p) => p.id === priorityId) || TASK_PRIORITIES[0];
};

export const getTaskCategoryConfig = (categoryId: TaskCategory) => {
  return TASK_CATEGORIES.find((c) => c.id === categoryId) || TASK_CATEGORIES[7];
};

export const getNoteCategoryConfig = (categoryId: NoteCategory) => {
  return NOTE_CATEGORIES.find((c) => c.id === categoryId) || NOTE_CATEGORIES[0];
};

// =============================================================================
// HEALTH TYPES
// =============================================================================

export type AsthmaSeverity = 'mild' | 'moderate' | 'severe';
export type MedicalRecordType = 'prescription' | 'lab_result' | 'imaging' | 'consultation' | 'vaccination' | 'other';
export type DoctorSpecialty = 'general' | 'pulmonologist' | 'allergist' | 'cardiologist' | 'dermatologist' | 'other';

export interface PhysicalHealth {
  id: string;
  user_id: string;
  date: string;
  weight_kg?: number;
  height_cm?: number;
  blood_pressure_systolic?: number;
  blood_pressure_diastolic?: number;
  heart_rate?: number;
  sleep_hours?: number;
  sleep_quality?: number; // 1-5
  steps?: number;
  water_intake_ml?: number;
  exercise_minutes?: number;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface MentalHealth {
  id: string;
  user_id: string;
  date: string;
  mood_score: number; // 1-10
  energy_level?: number; // 1-10
  stress_level?: number; // 1-10
  anxiety_level?: number; // 1-10
  sleep_quality?: number; // 1-5
  gratitude?: string[];
  journal_entry?: string;
  activities?: string[];
  triggers?: string[];
  coping_strategies?: string[];
  created_at: string;
  updated_at: string;
}

// Asthma Types
export interface AsthmaLog {
  id: string;
  user_id: string;
  date: string;
  time: string;
  peak_flow?: number;
  severity: AsthmaSeverity;
  symptoms: string[];
  triggers?: string[];
  medication_used?: string[];
  rescue_inhaler_puffs?: number;
  notes?: string;
  location?: string;
  weather?: string;
  created_at: string;
  updated_at: string;
}

export interface AsthmaTrigger {
  id: string;
  user_id: string;
  name: string;
  category: 'environmental' | 'allergen' | 'activity' | 'emotional' | 'other';
  severity: AsthmaSeverity;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export type MedicationType = 'controller' | 'rescue' | 'combination' | 'biologic' | 'other';

export interface AsthmaMedication {
  id: string;
  user_id: string;
  name: string;
  type: MedicationType;
  dosage: string;
  frequency: string;
  is_active: boolean;
  start_date?: string;
  end_date?: string;
  instructions?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface MedicationDose {
  id: string;
  user_id: string;
  medication_id: string;
  taken_at: string;
  dosage_taken?: string;
  notes?: string;
  created_at: string;
  // Joined
  medication?: AsthmaMedication;
}

export interface KnownAllergen {
  id: string;
  user_id: string;
  name: string;
  category: 'food' | 'environmental' | 'medication' | 'insect' | 'other';
  severity: 'mild' | 'moderate' | 'severe' | 'life_threatening';
  reaction?: string;
  diagnosed_date?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

// Medical Records
export interface MedicalRecord {
  id: string;
  user_id: string;
  title: string;
  type: MedicalRecordType;
  date: string;
  doctor_name?: string;
  facility?: string;
  diagnosis?: string;
  treatment?: string;
  notes?: string;
  file_url?: string;
  file_name?: string;
  created_at: string;
  updated_at: string;
}

export interface DoctorContact {
  id: string;
  user_id: string;
  name: string;
  specialty: DoctorSpecialty;
  hospital?: string;
  phone?: string;
  email?: string;
  address?: string;
  is_primary: boolean;
  notes?: string;
  created_at: string;
  updated_at: string;
}

// Health Configuration
export const ASTHMA_SYMPTOMS = [
  'Wheezing',
  'Shortness of breath',
  'Chest tightness',
  'Coughing',
  'Difficulty breathing',
  'Rapid breathing',
  'Night symptoms',
  'Exercise symptoms',
];

export const ASTHMA_TRIGGER_CATEGORIES: {
  id: string;
  label: string;
  icon: string;
  color: string;
}[] = [
  { id: 'environmental', label: 'Environmental', icon: 'Cloud', color: '#3B82F6' },
  { id: 'allergen', label: 'Allergen', icon: 'Flower2', color: '#EC4899' },
  { id: 'activity', label: 'Activity', icon: 'Activity', color: '#10B981' },
  { id: 'emotional', label: 'Emotional', icon: 'Heart', color: '#F59E0B' },
  { id: 'other', label: 'Other', icon: 'MoreHorizontal', color: '#6B7280' },
];

export const COMMON_TRIGGERS = [
  'Dust', 'Pollen', 'Pet dander', 'Mold', 'Cold air',
  'Exercise', 'Smoke', 'Pollution', 'Strong odors', 'Stress',
  'Cold/Flu', 'Weather changes', 'Humidity', 'Perfume',
];

export const MEDICATION_TYPES: MedicationType[] = [
  'rescue',
  'controller',
  'combination',
  'biologic',
  'other',
];

export const MEDICAL_RECORD_TYPES: MedicalRecordType[] = [
  'prescription',
  'lab_result',
  'imaging',
  'consultation',
  'vaccination',
  'other',
];

export const DOCTOR_SPECIALTIES: DoctorSpecialty[] = [
  'general',
  'pulmonologist',
  'allergist',
  'cardiologist',
  'dermatologist',
  'other',
];

// =============================================================================
// GOALS MODULE TYPES
// =============================================================================

export type GoalStatus = 'not_started' | 'in_progress' | 'completed' | 'paused' | 'abandoned';
export type GoalPriority = 'low' | 'medium' | 'high' | 'critical';
export type GoalCategory = 'career' | 'health' | 'finance' | 'education' | 'relationships' | 'personal' | 'creative' | 'fitness' | 'other';

export interface Goal {
  id: string;
  user_id: string;
  title: string;
  description?: string;
  category: GoalCategory;
  status: GoalStatus;
  priority: GoalPriority;
  target_date?: string;
  start_date?: string;
  completed_date?: string;
  progress: number; // 0-100
  motivation?: string;
  obstacles?: string[];
  tags?: string[];
  parent_goal_id?: string;
  created_at: string;
  updated_at: string;
}

export interface Milestone {
  id: string;
  user_id: string;
  goal_id: string;
  title: string;
  description?: string;
  target_date?: string;
  completed_date?: string;
  is_completed: boolean;
  order_index: number;
  created_at: string;
  updated_at: string;
}

export interface GoalNote {
  id: string;
  user_id: string;
  goal_id: string;
  content: string;
  created_at: string;
}

export const GOAL_CATEGORIES: GoalCategory[] = [
  'career',
  'health',
  'finance',
  'education',
  'relationships',
  'personal',
  'creative',
  'fitness',
  'other',
];

export const GOAL_PRIORITIES: GoalPriority[] = ['low', 'medium', 'high', 'critical'];

export const GOAL_STATUSES: GoalStatus[] = ['not_started', 'in_progress', 'completed', 'paused', 'abandoned'];

// =============================================================================
// RELATIONSHIPS MODULE TYPES
// =============================================================================

export type RelationshipType = 'family' | 'friend' | 'colleague' | 'mentor' | 'mentee' | 'romantic' | 'acquaintance' | 'professional' | 'other';
export type InteractionType = 'call' | 'message' | 'meeting' | 'video_call' | 'email' | 'social_media' | 'gift' | 'event' | 'other';
export type ImportantDateType = 'birthday' | 'anniversary' | 'holiday' | 'milestone' | 'reminder' | 'other';

export interface Contact {
  id: string;
  user_id: string;
  name: string;
  nickname?: string;
  relationship_type: RelationshipType;
  phone?: string;
  email?: string;
  address?: string;
  company?: string;
  job_title?: string;
  photo_url?: string;
  how_we_met?: string;
  notes?: string;
  tags?: string[];
  is_favorite: boolean;
  last_contact_date?: string;
  contact_frequency_days?: number; // Reminder to contact every X days
  created_at: string;
  updated_at: string;
}

export interface Interaction {
  id: string;
  user_id: string;
  contact_id: string;
  type: InteractionType;
  date: string;
  summary?: string;
  notes?: string;
  mood?: number; // 1-5 how the interaction felt
  follow_up_needed?: boolean;
  follow_up_date?: string;
  created_at: string;
}

export interface ImportantDate {
  id: string;
  user_id: string;
  contact_id?: string;
  title: string;
  date: string;
  type: ImportantDateType;
  is_recurring: boolean;
  reminder_days_before?: number;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export const RELATIONSHIP_TYPES: RelationshipType[] = [
  'family',
  'friend',
  'colleague',
  'mentor',
  'mentee',
  'romantic',
  'acquaintance',
  'professional',
  'other',
];

export const INTERACTION_TYPES: InteractionType[] = [
  'call',
  'message',
  'meeting',
  'video_call',
  'email',
  'social_media',
  'gift',
  'event',
  'other',
];

export const IMPORTANT_DATE_TYPES: ImportantDateType[] = [
  'birthday',
  'anniversary',
  'holiday',
  'milestone',
  'reminder',
  'other',
];

// =============================================================================
// LEARNING MODULE TYPES
// =============================================================================

export type LearningType = 'book' | 'course' | 'video' | 'podcast' | 'article' | 'skill' | 'certification' | 'workshop' | 'other';
export type LearningStatus = 'want_to_start' | 'in_progress' | 'completed' | 'paused' | 'abandoned';

export interface LearningItem {
  id: string;
  user_id: string;
  title: string;
  type: LearningType;
  author?: string;
  source?: string; // URL, platform, etc.
  status: LearningStatus;
  category?: string;
  description?: string;
  progress: number; // 0-100
  total_items?: number; // pages, lessons, hours, etc.
  completed_items?: number;
  start_date?: string;
  completed_date?: string;
  target_date?: string;
  rating?: number; // 1-5
  review?: string;
  tags?: string[];
  priority: GoalPriority;
  created_at: string;
  updated_at: string;
}

export interface LearningNote {
  id: string;
  user_id: string;
  learning_item_id: string;
  title?: string;
  content: string;
  page_or_chapter?: string;
  tags?: string[];
  is_highlight: boolean;
  created_at: string;
  updated_at: string;
}

export interface LearningSession {
  id: string;
  user_id: string;
  learning_item_id: string;
  date: string;
  duration_minutes: number;
  items_completed?: number; // pages read, lessons done, etc.
  notes?: string;
  created_at: string;
}

export const LEARNING_TYPES: LearningType[] = [
  'book',
  'course',
  'video',
  'podcast',
  'article',
  'skill',
  'certification',
  'workshop',
  'other',
];

export const LEARNING_STATUSES: LearningStatus[] = [
  'want_to_start',
  'in_progress',
  'completed',
  'paused',
  'abandoned',
];

// =============================================================================
// JOURNAL & MOOD TYPES
// =============================================================================

export interface JournalEntry {
  id: string;
  user_id: string;
  title?: string;
  content: string;
  mood_id?: string;
  tags?: string[];
  is_favorite: boolean;
  word_count?: number;
  date: string;
  created_at: string;
  updated_at: string;
}

export interface MoodEntry {
  id: string;
  user_id: string;
  mood_score: number; // 1-10
  energy_level?: number;
  note?: string;
  date: string;
  time: string;
  created_at: string;
}

// =============================================================================
// RECOVERY TYPES
// =============================================================================

export type RecoveryEntryType = 'urge' | 'relapse';

export interface RecoveryEntry {
  id: string;
  user_id: string;
  entry_type: RecoveryEntryType;
  triggers?: string[];
  intensity: number; // 1-10
  notes?: string;
  resisted: boolean;
  date: string;
  time: string;
  created_at: string;
  updated_at: string;
}

export const RECOVERY_TRIGGERS = [
  'Stress',
  'Anxiety',
  'Boredom',
  'Loneliness',
  'Anger',
  'Sadness',
  'Tired',
  'Craving',
  'Social Pressure',
  'Celebration',
  'HALT (Hungry/Angry/Lonely/Tired)',
  'Environmental Cue',
];

// =============================================================================
// PHYSICAL HEALTH V2 TYPES
// =============================================================================

export type FitnessActivityType = 'exercise' | 'yoga' | 'jogging' | 'walk' | 'cycling' | 'swimming' | 'other';
export type ExerciseCategory = 'strength' | 'cardio' | 'flexibility' | 'balance' | 'core' | 'full_body';
export type YogaCategory = 'standing' | 'seated' | 'balance' | 'backbend' | 'forward_fold' | 'twist' | 'inversion' | 'restorative';
export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced';
export type IntensityLevel = 'low' | 'moderate' | 'high' | 'very_high';

export interface WeightLog {
  id: string;
  user_id: string;
  date: string;
  weight_kg: number;
  notes?: string;
  body_fat_percentage?: number;
  muscle_mass_kg?: number;
  created_at: string;
  updated_at: string;
}

export interface SleepLog {
  id: string;
  user_id: string;
  date: string;
  sleep_hours: number;
  quality: number; // 1-5
  bed_time?: string;
  wake_time?: string;
  notes?: string;
  factors?: string[]; // caffeine, stress, late dinner, etc.
  created_at: string;
  updated_at: string;
}

export interface WaterIntakeLog {
  id: string;
  user_id: string;
  date: string;
  target_liters: number;
  intervals: WaterInterval[];
  total_consumed: number;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface WaterInterval {
  time: string; // "08:00", "10:00", etc.
  amount_ml: number;
  completed: boolean;
}

export interface Exercise {
  id: string;
  name: string;
  category: ExerciseCategory;
  difficulty: DifficultyLevel;
  description: string;
  instructions: string[];
  muscles_targeted: string[];
  equipment_needed?: string[];
  image_url?: string;
  video_url?: string;
  calories_per_minute?: number;
  is_custom: boolean;
  created_at: string;
  updated_at: string;
}

export interface YogaAsana {
  id: string;
  name: string;
  sanskrit_name?: string;
  category: YogaCategory;
  difficulty: DifficultyLevel;
  description: string;
  benefits: string[];
  instructions: string[];
  precautions?: string[];
  duration_seconds?: number;
  image_url?: string;
  video_url?: string;
  is_custom: boolean;
  created_at: string;
  updated_at: string;
}

export interface FitnessActivity {
  id: string;
  user_id: string;
  date: string;
  activity_type: FitnessActivityType;
  duration_minutes: number;
  intensity: IntensityLevel;
  calories_burned?: number;
  distance_km?: number;
  notes?: string;
  exercises_performed?: ExercisePerformed[];
  yoga_asanas_performed?: YogaAsanaPerformed[];
  created_at: string;
  updated_at: string;
}

export interface ExercisePerformed {
  exercise_id: string;
  exercise_name: string;
  sets?: number;
  reps?: number;
  duration_seconds?: number;
  weight_kg?: number;
}

export interface YogaAsanaPerformed {
  asana_id: string;
  asana_name: string;
  duration_seconds: number;
  repetitions?: number;
}

export interface HealthDailyNote {
  id: string;
  user_id: string;
  date: string;
  content: string;
  tags?: string[];
  created_at: string;
  updated_at: string;
}

export interface WeeklyHealthAssessment {
  id: string;
  user_id: string;
  week_start: string;
  week_end: string;
  overall_rating: number; // 1-10
  weight_change_kg?: number;
  avg_sleep_hours?: number;
  avg_sleep_quality?: number;
  total_exercise_minutes?: number;
  total_yoga_minutes?: number;
  total_cardio_minutes?: number;
  water_goal_achievement_pct?: number;
  highlights?: string[];
  improvements?: string[];
  goals_for_next_week?: string[];
  notes?: string;
  created_at: string;
  updated_at: string;
}

// Physical Health V2 Configuration
export const WATER_INTERVALS = [
  { time: '07:00', label: 'Wake Up' },
  { time: '09:00', label: 'Morning' },
  { time: '11:00', label: 'Mid-Morning' },
  { time: '13:00', label: 'Lunch' },
  { time: '15:00', label: 'Afternoon' },
  { time: '17:00', label: 'Evening' },
  { time: '19:00', label: 'Dinner' },
  { time: '21:00', label: 'Night' },
];

export const SLEEP_QUALITY_LABELS = [
  { value: 1, label: 'Very Poor', color: '#EF4444' },
  { value: 2, label: 'Poor', color: '#F97316' },
  { value: 3, label: 'Average', color: '#F59E0B' },
  { value: 4, label: 'Good', color: '#84CC16' },
  { value: 5, label: 'Excellent', color: '#10B981' },
];

export const EXERCISE_CATEGORIES: {
  id: ExerciseCategory;
  label: string;
  icon: string;
  color: string;
}[] = [
  { id: 'strength', label: 'Strength', icon: 'Dumbbell', color: '#EF4444' },
  { id: 'cardio', label: 'Cardio', icon: 'Heart', color: '#F97316' },
  { id: 'flexibility', label: 'Flexibility', icon: 'Maximize2', color: '#8B5CF6' },
  { id: 'balance', label: 'Balance', icon: 'Scale', color: '#06B6D4' },
  { id: 'core', label: 'Core', icon: 'Target', color: '#10B981' },
  { id: 'full_body', label: 'Full Body', icon: 'Zap', color: '#F59E0B' },
];

export const YOGA_CATEGORIES: {
  id: YogaCategory;
  label: string;
  icon: string;
  color: string;
}[] = [
  { id: 'standing', label: 'Standing', icon: 'User', color: '#3B82F6' },
  { id: 'seated', label: 'Seated', icon: 'Armchair', color: '#10B981' },
  { id: 'balance', label: 'Balance', icon: 'Scale', color: '#8B5CF6' },
  { id: 'backbend', label: 'Backbend', icon: 'RotateCcw', color: '#F59E0B' },
  { id: 'forward_fold', label: 'Forward Fold', icon: 'ChevronDown', color: '#06B6D4' },
  { id: 'twist', label: 'Twist', icon: 'RefreshCw', color: '#EC4899' },
  { id: 'inversion', label: 'Inversion', icon: 'ArrowUp', color: '#EF4444' },
  { id: 'restorative', label: 'Restorative', icon: 'Moon', color: '#6366F1' },
];

export const ACTIVITY_TYPES: {
  id: FitnessActivityType;
  label: string;
  icon: string;
  color: string;
}[] = [
  { id: 'exercise', label: 'Exercise', icon: 'Dumbbell', color: '#EF4444' },
  { id: 'yoga', label: 'Yoga', icon: 'Flower2', color: '#8B5CF6' },
  { id: 'jogging', label: 'Jogging', icon: 'Footprints', color: '#F97316' },
  { id: 'walk', label: 'Walk', icon: 'Footprints', color: '#10B981' },
  { id: 'cycling', label: 'Cycling', icon: 'Bike', color: '#3B82F6' },
  { id: 'swimming', label: 'Swimming', icon: 'Waves', color: '#06B6D4' },
  { id: 'other', label: 'Other', icon: 'MoreHorizontal', color: '#6B7280' },
];

export const INTENSITY_LEVELS: {
  id: IntensityLevel;
  label: string;
  color: string;
}[] = [
  { id: 'low', label: 'Low', color: '#10B981' },
  { id: 'moderate', label: 'Moderate', color: '#F59E0B' },
  { id: 'high', label: 'High', color: '#F97316' },
  { id: 'very_high', label: 'Very High', color: '#EF4444' },
];

export const SLEEP_FACTORS = [
  'Caffeine',
  'Late dinner',
  'Screen time',
  'Stress',
  'Exercise',
  'Alcohol',
  'Nap',
  'Travel',
  'Illness',
  'Noise',
  'Temperature',
];

export const getExerciseCategoryConfig = (categoryId: ExerciseCategory) => {
  return EXERCISE_CATEGORIES.find((c) => c.id === categoryId) || EXERCISE_CATEGORIES[0];
};

export const getYogaCategoryConfig = (categoryId: YogaCategory) => {
  return YOGA_CATEGORIES.find((c) => c.id === categoryId) || YOGA_CATEGORIES[0];
};

export const getActivityTypeConfig = (typeId: FitnessActivityType) => {
  return ACTIVITY_TYPES.find((t) => t.id === typeId) || ACTIVITY_TYPES[6];
};

export const getIntensityConfig = (intensityId: IntensityLevel) => {
  return INTENSITY_LEVELS.find((i) => i.id === intensityId) || INTENSITY_LEVELS[0];
};

export const getSleepQualityConfig = (quality: number) => {
  return SLEEP_QUALITY_LABELS.find((s) => s.value === quality) || SLEEP_QUALITY_LABELS[2];
};

