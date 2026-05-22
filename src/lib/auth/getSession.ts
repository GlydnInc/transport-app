import { createClient } from '@/lib/supabase/server';
import type { User } from '@supabase/supabase-js';

export interface SessionResult {
  user: User | null;
  error: string | null;
}

export async function getSession(): Promise<SessionResult> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error) return { user: null, error: error.message };
    return { user, error: null };
  } catch {
    return { user: null, error: 'Failed to resolve session.' };
  }
}
