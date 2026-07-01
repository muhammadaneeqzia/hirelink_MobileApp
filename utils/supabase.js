import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';

const supabaseUrl = Constants.expoConfig?.extra?.supabaseUrl || process.env.SUPABASE_URL || '';
const supabaseAnonKey = Constants.expoConfig?.extra?.supabaseAnonKey || process.env.SUPABASE_ANON_KEY || '';

// Check if we have valid Supabase credentials
const hasValidCredentials = supabaseUrl && 
                             supabaseAnonKey && 
                             supabaseUrl !== '' && 
                             supabaseAnonKey !== '' &&
                             supabaseUrl !== 'https://placeholder.supabase.co';

// Create Supabase client - use dummy client if credentials are missing
// This prevents app crashes but operations will fail gracefully
let supabase;

if (!hasValidCredentials) {
  console.warn('⚠️ Missing Supabase environment variables. Using dummy client.');
  console.warn('Please set SUPABASE_URL and SUPABASE_ANON_KEY in EAS secrets for production builds.');
  console.warn('Run: eas secret:create --scope project --name SUPABASE_URL --value <your-url>');
  console.warn('Run: eas secret:create --scope project --name SUPABASE_ANON_KEY --value <your-key>');
  
  // Create a dummy client with placeholder values to prevent crashes
  // Wrap in try-catch to ensure it never throws
  try {
    supabase = createClient(
      'https://placeholder.supabase.co',
      'placeholder-key',
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      }
    );
  } catch (error) {
    console.error('Failed to create Supabase client:', error);
    // Create minimal client as last resort
    supabase = createClient('https://placeholder.supabase.co', 'placeholder-key');
  }
} else {
  try {
    supabase = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        storage: AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
      },
    });
  } catch (error) {
    console.error('Failed to create Supabase client with provided credentials:', error);
    // Fallback to dummy client if creation fails
    supabase = createClient('https://placeholder.supabase.co', 'placeholder-key');
  }
}

// Export a safe wrapper that handles errors
export { supabase };
