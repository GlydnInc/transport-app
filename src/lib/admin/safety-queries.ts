// src/lib/admin/safety-queries.ts
import { createClient } from '@supabase/supabase-js';

// Service-role admin client — server-side only. Never expose to client bundles.
const adminClient = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { persistSession: false } }
);

export interface EscortSessionRow {
  id:             string;
  user_id:        string;
  status:         string;
  created_at:     string;
  trigger_source: string | null;
}

export async function getActivePanicSessions(): Promise<EscortSessionRow[]> {
  const { data, error } = await (adminClient as any)
    .from('escort_sessions')
    .select('id, user_id, status, created_at, trigger_source')
    .eq('status', 'active')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as EscortSessionRow[];
}

export async function getUserSecurityAudit(userId: string): Promise<Record<string, unknown>[]> {
  const { data, error } = await (adminClient as any)
    .from('safety_permissions_audit')
    .select('*')
    .eq('user_id', userId)
    .order('recorded_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as Record<string, unknown>[];
}