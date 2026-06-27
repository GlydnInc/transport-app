import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

interface NotifyBody {
  escalation_id: string;
  cruiser_id:    string;
  cruise_id?:    string;
  booking_id?:   string;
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

  const { escalation_id, cruiser_id, cruise_id, booking_id, lat, lng } = body;

  if (!escalation_id || !cruiser_id) {
    return NextResponse.json({ error: 'escalation_id and cruiser_id required' }, { status: 400 });
  }

  if (user.id !== cruiser_id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const { data: contacts, error: cErr } = await supabase
      .from('emergency_contacts')
      .select('id, name, phone, is_primary')
      .eq('cruiser_id', cruiser_id)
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
      const { error: pingErr } = await supabase.from('location_pings').insert({
        cruiser_id,
        cruise_id:  cruise_id ?? null,
        booking_id: booking_id ?? null,
        lat,
        lng,
        metadata: { source: 'SOS_TRIGGER', escalation_id },
      });
      if (pingErr) {
        console.error('[SOS notify] location_ping insert failed:', pingErr.message);
      }
    }

    const { error: secErr } = await supabase
      .from('security_exceptions')
      .insert({
        entity_type:     'sos_escalations',
        entity_id:       escalation_id,
        exception_type:  'SOS_ACTIVATED',
        severity:        'HIGH',
        reference_id:    escalation_id,
        reference_table: 'sos_escalations',
        details: {
          cruiser_id,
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

    void fanOutNotifications(contacts, cruiser_id, escalation_id, lat, lng);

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
  contacts: Array<{ name: string; phone: string; is_primary: boolean }>,
  cruiserId: string,
  escalationId: string,
  lat?: number,
  lng?: number,
) {
  const mapsLink = (lat && lng)
    ? `http://maps.google.com/?q=${lat},${lng}`
    : null;

  const message = [
    `🚨 GLYDN SAFETY ALERT`,
    `A cruiser has activated an emergency broadcast.`,
    mapsLink ? `Location: ${mapsLink}` : 'Location unavailable.',
    `Reference: ${escalationId.slice(0, 8).toUpperCase()}`,
    `If this is a false alarm the cruiser will cancel it in the app.`,
  ].join('\n');

  console.info('[SOS fan-out] would notify:', contacts.map(c => c.phone), '\n', message);
}