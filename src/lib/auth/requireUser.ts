import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth/getSession';
import type { User } from '@supabase/supabase-js';

/**
 * Use at the top of any Server Component or Server Action that requires
 * an authenticated user. Redirects to /login if no session exists.
 */
export async function requireUser(redirectTo?: string): Promise<User> {
  const { user, error } = await getSession();

  if (!user || error) {
    const params = redirectTo
      ? `?redirectTo=${encodeURIComponent(redirectTo)}`
      : '';
    redirect(`/login${params}`);
  }

  return user;
}
