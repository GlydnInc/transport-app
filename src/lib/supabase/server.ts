// src/lib/supabase/server.ts
// Uses @supabase/ssr — compatible with Next.js 14 App Router Server Components and Route Handlers.
// DO NOT import this file inside 'use client' components — use @/lib/supabase/client instead.

import { createServerClient } from '@supabase/ssr';
import { cookies }            from 'next/headers';

// @/types/supabase does not exist in this project — client is untyped.
// All table access uses (supabase as any) at call sites.
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // setAll called from a Server Component — safe to ignore;
            // middleware handles session refresh.
          }
        },
      },
    }
  );
}