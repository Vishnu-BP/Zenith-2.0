import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL as string;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY as string;
export const SINGLE_USER_ID = 'vishnubp71@gmail.com';
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Function to get the current authenticated user's ID
export async function getCurrentUserId(): Promise<string | null> {
  const { data, error } = await supabase.auth.getUser();
  if (error) {
    console.error('Error getting user:', error);
    return null;
  }
  return data.user?.id || null;
}

// Note: For multi-user functionality, Row Level Security (RLS) must be enabled and properly configured on Supabase tables.
// Ensure your RLS policies allow users to only access/modify their own data based on 'user_id'.