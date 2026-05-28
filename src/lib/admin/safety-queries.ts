import { createClient } from '@supabase/supabase-js';

const adminClient = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { persistSession: false } }
);

export async function getActivePanicSessions() {
  const { data, error } = await adminClient
    .from('panic_sessions')
    .select('id, user_id, status, created_at, trigger_source')
    .eq('status', 'active')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data;
}

export async function getUserSecurityAudit(userId: string) {
  const { data, error } = await adminClient
    .from('safety_permissions_audit')
    .select('*')
    .eq('user_id', userId)
    .order('recorded_at', { ascending: false });
  if (error) throw error;
  return data;
}
