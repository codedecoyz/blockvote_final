import { createClient } from '@supabase/supabase-js';
import Constants from 'expo-constants';

// Get Supabase configuration from environment variables
const supabaseUrl = Constants.expoConfig.extra?.EXPO_PUBLIC_SUPABASE_URL || 
                   process.env.EXPO_PUBLIC_SUPABASE_URL ||
                   'https://wjjdvyjmmlmuubpgqxfp.supabase.co';

const supabaseAnonKey = Constants.expoConfig.extra?.EXPO_PUBLIC_SUPABASE_ANON_KEY || 
                       process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ||
                       'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndqamR2eWptbWxtdXVicGdxeGZwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzQwMDE3NjAsImV4cCI6MjA0OTU3Nzc2MH0.n23PBMSCJlC-eKMrUxkbgKHJaAhcZq9zQoVaWuMPV7Q';

console.log('🔗 Initializing Supabase client for mobile app');
console.log('📍 URL:', supabaseUrl ? '✅ Found' : '❌ Missing');
console.log('🔑 Key:', supabaseAnonKey ? '✅ Found' : '❌ Missing');
console.log('🌐 Full URL:', supabaseUrl);
console.log('🔐 Key length:', supabaseAnonKey ? supabaseAnonKey.length : 'N/A');

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ Missing Supabase configuration in mobile app');
  console.error('Please check environment variables in .env file');
}

// Create Supabase client
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: null, // We'll handle auth storage later if needed
    autoRefreshToken: true,
    persistSession: false, // For now, don't persist sessions
    detectSessionInUrl: false,
  },
});

console.log('✅ Supabase client initialized successfully');