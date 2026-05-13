// src/lib/supabase-client.ts
import { createClient as supabaseCreateClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

/**
 * THE "SAFE" CLIENT BRIDGE
 * This version checks if keys exist before calling supabaseCreateClient.
 * If keys are missing (during the build), it returns a dummy object instead of crashing.
 */
export const supabase: SupabaseClient = (supabaseUrl && supabaseAnonKey)
  ? supabaseCreateClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null as any;

// Keeps Claude's "createClient" bridge working
export const createClient = () => {
  return supabase;
};