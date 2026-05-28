/**
 * GLYDN MODULE 2: TAMPER-PROOF EDGE AUDIT ROUTE
 * File: app/api/safety/audit/route.ts
 */import { NextRequest, NextResponse } from 'next/server';import { createClient } from '@supabase/supabase-js';import { SafetyPermissionsAuditPayload } from '../../../../lib/safety/types';// Bypass standard client boundary context to access the non-client writable audit tableconst serviceRoleClient = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  {
    auth: {
      persistSession: false,
      autoRefreshToken: false
    }
  }
);export async function POST(req: NextRequest) {
  try {
    // Re-resolve active user identity via incoming request context cookies to check permissions
    const authHeader = req.headers.get('Authorization');
    let user_id: string | null = null;

    if (authHeader?.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      const { data: { user } } = await serviceRoleClient.auth.getUser(token);
      if (user) user_id = user.id;
    } else {
      // Fallback: parse cookies for local testing verification loops
      const { data: { session } } = await serviceRoleClient.auth.getSession();
      if (session?.user) user_id = session.user.id;
    }

    if (!user_id) {
      return NextResponse.json({ error: 'Authorization identity check rejected tracking update context' }, { status: 401 });
    }

    const payload: SafetyPermissionsAuditPayload = await req.json();

    // Enforce basic schema check definitions before executing service role insert operations
    if (!payload.permission_type || !payload.action) {
      return NextResponse.json({ error: 'Malformed verification parameters detected' }, { status: 400 });
    }

    const { error } = await serviceRoleClient
      .from('safety_permissions_audit')
      .insert({
        user_id,
        permission_type: payload.permission_type,
        action: payload.action,
        context: payload.context || 'api_edge_ingest',
        device_platform: payload.device_platform,
        user_agent: payload.user_agent,
        target_user_id: payload.target_user_id || null,
        recorded_at: new Date().toISOString()
      });

    if (error) {
      console.error('[CRITICAL_AUDIT_SQL_ERROR] Failed to insert immutable record:', error);
      return NextResponse.json({ error: 'Database backend rejected transaction state execution' }, { status: 500 });
    }

    return NextResponse.json({ success: true, timestamp: new Date().toISOString() }, { status: 201 });
  } catch (exception: any) {
    console.error('[CRITICAL_AUDIT_EXC] Edge route handler failed execution:', exception);
    return NextResponse.json({ error: 'Internal system engine processing error context' }, { status: 500 });
  }
}