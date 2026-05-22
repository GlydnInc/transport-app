/**
 * app/api/security/incident/route.ts
 * GLYDN MODULE 2 — Secure Real-Time Threat Ingest Inbound Endpoint
 * Absolute Integrity Execution Routing Layer
 */

import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

export async function POST(req: NextRequest) {
  const cookieStore = await cookies();

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!, // Service role context utilized strictly for verification isolation checks
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (cs) => cs.forEach(({ name, value, options }) => cookieStore.set(name, value, options)),
      },
    }
  );

  // Authenticate network identity parameters
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return NextResponse.json({ error: 'System execution access authorization rejected.' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { sessionId, lat, lng, batteryLevel, accelerometerPeak, gyroscopicVector } = body;

    // Verify explicit profile tracking preferences are locked down
    const { data: consentRecord } = await supabase
      .from('user_security_preferences')
      .select('explicit_consent_granted')
      .eq('user_id', user.id)
      .single();

    if (!consentRecord?.explicit_consent_granted) {
      return NextResponse.json({ error: 'System action blocked: Profile tracking consent requires active hardware configuration declaration.' }, { status: 403 });
    }

    // Ingest incident threat entry row structure cleanly
    const { data: incident, error: insertError } = await supabase
      .from('safety_incidents')
      .insert({
        session_id: sessionId,
        user_id: user.id,
        incident_status: 'active',
        initial_latitude: lat,
        initial_longitude: lng,
        initial_battery_lvl: batteryLevel,
        accelerometer_peak: accelerometerPeak || null,
        gyroscopic_vector: gyroscopicVector || null,
      })
      .select()
      .single();

    if (insertError) throw insertError;

    return NextResponse.json({
      success: true,
      incidentId: incident.id,
      message: 'GLYDN platform emergency telemetry baseline committed natively to cluster relays.',
    });
  } catch (err) {
    return NextResponse.json({ error: 'Fatal ingest execution mismatch', details: String(err) }, { status: 500 });
  }
}