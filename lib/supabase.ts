import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL as string;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY as string;

// Single-user app - hardcoded user ID for all operations
export const SINGLE_USER_ID = 'vishnubp71@gmail.com';

// Supabase client (RLS disabled, single user)
export const supabase = createClient(supabaseUrl, supabaseAnonKey);