// src/lib/operator/emergency-suspension.ts
import { createClient } from '@/lib/supabase/server'

export enum SuspensionReason {
  VEHICLE_FAULT       = 'VEHICLE_FAULT',
  OPERATOR_EMERGENCY  = 'OPERATOR_EMERGENCY',
  SAFETY_CONCERN      = 'SAFETY_CONCERN',
  REGULATORY_HOLD     = 'REGULATORY_HOLD',
  WEATHER_EVENT       = 'WEATHER_EVENT',
  OTHER               = 'OTHER',
}

export interface EmergencySuspensionInput {
  manifest_id: string
  reason: SuspensionReason
  notes?: string
  coordinates?: { lat: number; lng: number }
  cruiser_id?: string
}

export interface EmergencySuspensionResult {
  success: boolean
  suspension_id?: string
  affected_booking_ids?: string[]
  error?: string
}

export async function processEmergencySuspension(
  operator_id: string,
  input: EmergencySuspensionInput
): Promise<EmergencySuspensionResult> {
  const supabase = await createClient()

  // 1. Fetch manifest + verify operator ownership
  const { data: manifest, error: manifestErr } = await (supabase as any)
    .from('operator_manifests')
    .select('id, operator_id, cruise_id, status')
    .eq('id', input.manifest_id)
    .single()

  if (manifestErr || !manifest) {
    return { success: false, error: 'Manifest not found' }
  }
  if (manifest.operator_id !== operator_id) {
    return { success: false, error: 'Unauthorised' }
  }

  // 2. Status gate — only suspendable when operational
  const suspendableStatuses = ['LOCKED', 'IN_PROGRESS']
  if (!suspendableStatuses.includes(manifest.status)) {
    return {
      success: false,
      error: `Cannot suspend manifest in status ${manifest.status}`,
    }
  }

  // 3. Insert operator_emergency_suspensions row
  const autoRefundAt = new Date(Date.now() + 30 * 60 * 1000).toISOString()

  const { data: suspension, error: suspensionErr } = await (supabase as any)
    .from('operator_emergency_suspensions')
    .insert({
      operator_id,
      manifest_id:          input.manifest_id,
      cruise_id:            manifest.cruise_id ?? null,
      cruiser_id:           input.cruiser_id ?? null,
      reason:               input.reason,
      admin_notes:          input.notes ?? null,
      coordinates:          input.coordinates ?? null,
      status:               'PENDING',
      auto_refund_triggered: false,
      auto_refund_at:       autoRefundAt,
    })
    .select('id')
    .single()

  if (suspensionErr || !suspension) {
    return { success: false, error: 'Failed to create suspension record' }
  }

  // 4. Set manifest to SUSPENDED
  const { error: manifestUpdateErr } = await (supabase as any)
    .from('operator_manifests')
    .update({ status: 'SUSPENDED', updated_at: new Date().toISOString() })
    .eq('id', input.manifest_id)

  if (manifestUpdateErr) {
    return { success: false, error: 'Failed to suspend manifest' }
  }

  // 5. Fetch active bookings linked to this manifest's cruise_id (booking)
  // cruise_id on operator_manifests = bookings.id (the primary booking for this manifest)
  // Additional cruiser bookings are linked via operator_id + scheduled_departure_at
  let affectedBookingIds: string[] = []

  if (manifest.cruise_id) {
    const { data: activeBookings } = await (supabase as any)
      .from('bookings')
      .select('id, cruiser_id, refund_kobo')
      .eq('operator_id', operator_id)
      .in('status', ['CONFIRMED', 'IN_PROGRESS'])
      .eq('status', 'CONFIRMED') // hold only CONFIRMED — IN_PROGRESS handled separately

    // Hold bookings (status → SUSPENDED is not a booking_status value)
    // Bookings remain CONFIRMED — held pending admin resolution
    // auto_refund_at on suspension record triggers background refund job
    if (activeBookings?.length) {
      affectedBookingIds = activeBookings.map((b: { id: string }) => b.id)
    }
  }

  // 6. Audit write — serialise full payload to glydn_db_audit.compiled_payload
  const auditPayload = JSON.stringify({
    event:            'EMERGENCY_SUSPENSION_TRIGGERED',
    actor_id:         operator_id,
    actor_role:       'operator',
    suspension_id:    suspension.id,
    manifest_id:      input.manifest_id,
    cruise_id:        manifest.cruise_id,
    cruiser_id:       input.cruiser_id ?? null,
    reason:           input.reason,
    coordinates:      input.coordinates ?? null,
    affected_bookings: affectedBookingIds,
    auto_refund_at:   autoRefundAt,
    timestamp:        new Date().toISOString(),
  })

  // Non-blocking audit write
  ;(supabase as any)
    .from('glydn_db_audit')
    .insert({ compiled_payload: auditPayload })
    .then(() => {})

  return {
    success:              true,
    suspension_id:        suspension.id,
    affected_booking_ids: affectedBookingIds,
  }
}