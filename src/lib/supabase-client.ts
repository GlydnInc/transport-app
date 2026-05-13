// src/lib/supabase-client.ts
import { createClient as supabaseCreateClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Supabase credentials missing. Ensure .env.local exists locally or Environment Variables are set in Amplify.');
}

// RETAINED: Your original logic and configuration
export const supabase: SupabaseClient = supabaseCreateClient(
  supabaseUrl || '', 
  supabaseAnonKey || '', 
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  }
);

// HARMONIZED: The "Bridge" that fixes the current error
export const createClient = () => {
  return supabase;
};// Fresh build
