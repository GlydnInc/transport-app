import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

interface NotifyBody {
  escalation_id: string;
  passenger_id:  string;
  lat?:          number;
  lng?:          number;
}

export async function POST(req: NextRequest) {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let body: NotifyBody;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const { escalation_id, passenger_id, lat, lng } = body;

  if (!escalation_id || !passenger_id) {
    return NextResponse.json({ error: 'escalation_id and passenger_id required' }, { status: 400 });
  }

  if (user.id !== passenger_id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const { data: contacts, error: cErr } = await supabase
      .from('emergency_contacts')
      .select('id, contact_name, contact_phone, is_primary')
      .eq('profile_id', passenger_id)
      .order('is_primary', { ascending: false })
      .limit(3);

    if (cErr) throw cErr;

    if (!contacts || contacts.length < 3) {
      return NextResponse.json(
        { error: 'Insufficient emergency contacts. Minimum 3 required.' },
        { status: 422 }
      );
    }

    const contactIds = contacts.map(c => c.id);
    const { error: updateErr } = await supabase
      .from('emergency_contacts')
      .update({ notified_at: new Date().toISOString() })
      .in('id', contactIds);

    if (updateErr) throw updateErr;

    const { error: escErr } = await supabase
      .from('sos_escalations')
      .update({ contacts_notified: contacts.length })
      .eq('id', escalation_id);

    if (escErr) throw escErr;

    if (lat !== undefined && lng !== undefined) {
      await supabase.from('location_pings').insert({
        profile_id:    passenger_id,
        lat,
        lng,
        source:        'SOS_TRIGGER',
        sos_escalation_id: escalation_id,
        recorded_at:   new Date().toISOString(),
      });
    }

    const { error: secErr } = await supabase
      .from('security_exceptions')
      .insert({
        profile_id:      passenger_id,
        exception_type:  'SOS_ACTIVATED',
        severity:        'HIGH',
        reference_id:    escalation_id,
        reference_table: 'sos_escalations',
        details: {
          contacts_notified: contacts.length,
          lat: lat ?? null,
          lng: lng ?? null,
          triggered_at: new Date().toISOString(),
        },
        resolved: false,
      });

    if (secErr) {
      console.error('[SOS notify] security_exception insert failed:', secErr.message);
    }

    void fanOutNotifications(contacts, passenger_id, escalation_id, lat, lng);

    return NextResponse.json({
      ok: true,
      contacts_notified: contacts.length,
      escalation_id,
    });

  } catch (err: unknown) {
    console.error('[SOS notify] error:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'SOS notification failed' },
      { status: 500 }
    );
  }
}

async function fanOutNotifications(
  contacts: Array<{ contact_name: string; contact_phone: string; is_primary: boolean }>,
  passengerId: string,
  escalationId: string,
  lat?: number,
  lng?: number,
) {
  const mapsLink = (lat && lng)
    ? `http://maps.google.com/?q=${lat},${lng}`
    : null;

  const message = [
    `🚨 GLYDN SAFETY ALERT`,
    `A passenger has activated an emergency broadcast.`,
    mapsLink ? `Location: ${mapsLink}` : 'Location unavailable.',
    `Reference: ${escalationId.slice(0, 8).toUpperCase()}`,
    `If this is a false alarm the passenger will cancel it in the app.`,
  ].join('\n');

  console.info('[SOS fan-out] would notify:', contacts.map(c => c.contact_phone), '\n', message);
}
