import { createClient } from '@/lib/supabase/server';

export interface UserProfile {
  id: string;
  full_name: string | null;
  phone: string | null;
  email: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProfileResult {
  profile: UserProfile | null;
  error: string | null;
}

export async function getProfile(userId: string): Promise<ProfileResult> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error || !data) return { profile: null, error: error?.message ?? 'Profile not found.' };
    return { profile: data as UserProfile, error: null };
  } catch {
    return { profile: null, error: 'Failed to fetch profile.' };
  }
}
