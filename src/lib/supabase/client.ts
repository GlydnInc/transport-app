// src/lib/supabase/client.ts
import { createBrowserClient } from '@supabase/ssr';

// @/types/supabase does not exist — untyped client; all table access uses (supabase as any)
export const createClient = () =>
  createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );