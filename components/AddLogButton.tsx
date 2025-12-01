import { supabase, SINGLE_USER_ID } from '@/lib/supabase';
import React from 'react';
import { Button, View } from 'react-native';

export const AddLogButton = () => {
  const handleAddLog = async () => {
    try {
      console.log('Attempting to add log...');

      const { data, error } = await supabase
        .from('logs')
        .insert({
           mood: 'Anxious',
           notes: 'Testing my new security setup!',
           type: 'relapse',
           user_id: SINGLE_USER_ID,
        });

      if (error) console.error('Supabase Error:', error.message);
      else console.log('Success! Log added to Supabase.');

    } catch (err) {
      console.error('Unexpected Error:', err);
    }
  };

  return (
    <View style={{ marginTop: 20 }}>
      <Button title="Test Database Write" onPress={handleAddLog} />
    </View>
  );
};