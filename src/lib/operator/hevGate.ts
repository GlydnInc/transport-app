import { createClient } from '@/lib/supabase/server'

export interface HEVGateResult {
  blocked:  boolean
  reason?:  string
  vehicles?: {
    id:          string
    plate_number: string
    hev_flag_reason: string | null
  }[]
}

// Called before manifest lock — blocks if operator has any HEV-flagged vehicles
export async function checkHEVGate(operator_id: string): Promise<HEVGateResult> {
  const supabase = await createClient()

  const { data: flagged } = await (supabase as any)
    .from('operator_vehicles')
    .select('id, plate_number, hev_flag_reason')
    .eq('operator_id', operator_id)
    .eq('hev_flagged', true)

  if (!flagged || flagged.length === 0) return { blocked: false }

  return {
    blocked:  true,
    reason:   `${flagged.length} vehicle(s) are HEV-flagged and must be cleared before manifests can be locked`,
    vehicles: flagged,
  }
}

// Auto-check expiry on all operator vehicles — run on manifest lock attempt
export async function autoFlagExpiryHEV(operator_id: string): Promise<void> {
  const supabase = await createClient()
  const today    = new Date().toISOString().slice(0, 10)

  const { data: vehicles } = await (supabase as any)
    .from('operator_vehicles')
    .select('id, plate_number, road_worthiness_exp, insurance_exp, hev_flagged')
    .eq('operator_id', operator_id)
    .eq('hev_flagged', false) // only check non-flagged vehicles

  if (!vehicles?.length) return

  for (const v of vehicles) {
    const roadExpired = v.road_worthiness_exp && v.road_worthiness_exp < today
    const insExpired  = v.insurance_exp && v.insurance_exp < today

    if (!roadExpired && !insExpired) continue

    const reason      = roadExpired && insExpired
      ? 'Road worthiness and insurance both expired'
      : roadExpired
      ? 'Road worthiness certificate expired'
      : 'Insurance expired'

    const reading_type = roadExpired ? 'ROADWORTHY_EXPIRED' : 'INSURANCE_EXPIRED'

    // Flag vehicle
    await (supabase as any)
      .from('operator_vehicles')
      .update({
        hev_flagged:     true,
        hev_flagged_at:  new Date().toISOString(),
        hev_flag_reason: reason,
        status:          'SUSPENDED',
      })
      .eq('id', v.id)

    // Telemetry record
    await (supabase as any).from('vehicle_telemetry_hev').insert({
      vehicle_id:   v.id,
      operator_id,
      reading_type,
      flagged:      true,
      value_text:   reason,
    })

    ;(supabase as any).from('glydn_db_audit').insert({
      compiled_payload: JSON.stringify({
        event:      'VEHICLE_AUTO_HEV_FLAGGED',
        vehicle_id: v.id,
        plate:      v.plate_number,
        operator_id,
        reason,
        timestamp:  new Date().toISOString(),
      }),
    }).then(() => {})
  }
}