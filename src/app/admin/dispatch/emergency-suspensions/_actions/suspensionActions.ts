// src/app/admin/dispatch/emergency-suspensions/_actions/suspensionActions.ts
'use server'

import { createClient } from '@/lib/supabase/server'

interface ReviewInput {
  suspension_id: string
  admin_id: string
  review_notes?: string
}

interface ActionResult {
  success: boolean
  error?: string
}

export async function approveSuspension(input: ReviewInput): Promise<ActionResult> {
  const supabase = await createClient()

  // 1. Fetch suspension to get manifest_id + cruise_id
  const { data: suspension, error: fetchErr } = await (supabase as any)
    .from('operator_emergency_suspensions')
    .select('id, manifest_id, cruise_id, operator_id, status')
    .eq('id', input.suspension_id)
    .single()

  if (fetchErr || !suspension) return { success: false, error: 'Suspension not found' }
  if (suspension.status !== 'PENDING') return { success: false, error: 'Already reviewed' }

  // 2. Mark suspension APPROVED
  const { error: approveErr } = await (supabase as any)
    .from('operator_emergency_suspensions')
    .update({
      status:       'APPROVED',
      reviewed_by:  input.admin_id,
      reviewed_at:  new Date().toISOString(),
      admin_notes:  input.review_notes ?? null,
      updated_at:   new Date().toISOString(),
    })
    .eq('id', input.suspension_id)

  if (approveErr) return { success: false, error: 'Failed to approve suspension' }

  // 3. Manifest stays SUSPENDED — admin resolves separately after replacement/refund
  // 4. Trigger refunds on active bookings for this operator's suspended manifest
  if (suspension.cruise_id) {
    const { data: activeBookings } = await (supabase as any)
      .from('bookings')
      .select('id, refund_kobo')
      .eq('operator_id', suspension.operator_id)
      .eq('status', 'CONFIRMED')

    if (activeBookings?.length) {
      for (const booking of activeBookings) {
        // release_escrow_for_booking: full refund to cruiser, zero platform/fee/penalty
        await (supabase as any).rpc('release_escrow_for_booking', {
          p_booking_id:       booking.id,
          p_refund_amount:    booking.refund_kobo ?? 0,
          p_platform_amount:  0,
          p_fee_amount:       0,
          p_penalty_amount:   0,
        })

        // Cancel the booking after refund
        await (supabase as any)
          .from('bookings')
          .update({
            status:              'CANCELLED',
            cancellation_reason: 'Operator emergency suspension — approved by admin',
            cancelled_at:        new Date().toISOString(),
            updated_at:          new Date().toISOString(),
          })
          .eq('id', booking.id)
      }

      // Mark auto_refund_triggered
      await (supabase as any)
        .from('operator_emergency_suspensions')
        .update({
          auto_refund_triggered: true,
          updated_at:            new Date().toISOString(),
        })
        .eq('id', input.suspension_id)
    }
  }

  // 5. Audit
  const auditPayload = JSON.stringify({
    event:         'EMERGENCY_SUSPENSION_APPROVED',
    actor_id:      input.admin_id,
    actor_role:    'admin',
    suspension_id: input.suspension_id,
    manifest_id:   suspension.manifest_id,
    cruise_id:     suspension.cruise_id,
    review_notes:  input.review_notes ?? null,
    timestamp:     new Date().toISOString(),
  })

  ;(supabase as any)
    .from('glydn_db_audit')
    .insert({ compiled_payload: auditPayload })
    .then(() => {})

  return { success: true }
}

export async function rejectSuspension(input: ReviewInput): Promise<ActionResult> {
  const supabase = await createClient()

  const { data: suspension, error: fetchErr } = await (supabase as any)
    .from('operator_emergency_suspensions')
    .select('id, manifest_id, status')
    .eq('id', input.suspension_id)
    .single()

  if (fetchErr || !suspension) return { success: false, error: 'Suspension not found' }
  if (suspension.status !== 'PENDING') return { success: false, error: 'Already reviewed' }

  // 1. Mark suspension REJECTED
  const { error: rejectErr } = await (supabase as any)
    .from('operator_emergency_suspensions')
    .update({
      status:      'REJECTED',
      reviewed_by: input.admin_id,
      reviewed_at: new Date().toISOString(),
      admin_notes: input.review_notes ?? null,
      updated_at:  new Date().toISOString(),
    })
    .eq('id', input.suspension_id)

  if (rejectErr) return { success: false, error: 'Failed to reject suspension' }

  // 2. Resume manifest — restore to IN_PROGRESS (was suspended mid-operation)
  if (suspension.manifest_id) {
    await (supabase as any)
      .from('operator_manifests')
      .update({
        status:     'IN_PROGRESS',
        updated_at: new Date().toISOString(),
      })
      .eq('id', suspension.manifest_id)
  }

  // 3. Audit
  const auditPayload = JSON.stringify({
    event:         'EMERGENCY_SUSPENSION_REJECTED',
    actor_id:      input.admin_id,
    actor_role:    'admin',
    suspension_id: input.suspension_id,
    manifest_id:   suspension.manifest_id,
    review_notes:  input.review_notes ?? null,
    timestamp:     new Date().toISOString(),
  })

  ;(supabase as any)
    .from('glydn_db_audit')
    .insert({ compiled_payload: auditPayload })
    .then(() => {})

  return { success: true }
}