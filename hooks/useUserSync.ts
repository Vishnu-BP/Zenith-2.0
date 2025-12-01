import { supabase, SINGLE_USER_ID } from '@/lib/supabase';
import { useEffect } from 'react';

export const useUserSync = () => {
  useEffect(() => {
    const syncUser = async () => {
      try {
        // Check if profile exists for single user
        const { data, error } = await supabase
          .from('profiles')
          .select('id')
          .eq('id', SINGLE_USER_ID)
          .maybeSingle();

        // If no profile, create one
        if (error) {
          console.error('Error checking profile:', error);
        } else if (!data) {
          console.log('Creating new profile for user:', SINGLE_USER_ID);

          const { error: insertError } = await supabase
            .from('profiles')
            .insert({
              id: SINGLE_USER_ID,
              nickname: 'Friend',
              timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            });

          if (insertError) {
            console.error('Error creating profile:', insertError);
          }
        }
      } catch (e) {
        console.error('Sync error:', e);
      }
    };

    syncUser();
  }, []);
};