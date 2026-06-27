// src/lib/checkin/operator-checkin.ts
// 7-step operator check-in writer. Blocks departure clearance if SOC < 40%.

import { createClient } from '@/lib/supabase/server';

export type OperatorCheckinStep = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export interface StepPayload {
  dispatch_id: string;
  operator_id: string;
  step: OperatorCheckinStep;
  // Step 2 only
  soc_pct?: number;
  // Step 4 only
  coordinates?: { lat: number; lng: number };
  // Step 5 only
  headcount?: number;
  // Step 1 only
  notes?: string;
}

export interface CheckinStepResult {
  success: boolean;
  step: OperatorCheckinStep;
  departure_clearance_granted: boolean;
  blocked_reason?: string;
  error?: string;
}

const MIN_SOC_PCT = 40;

export async function processOperatorCheckinStep(
  payload: StepPayload
): Promise<CheckinStepResult> {
  const supabase = createClient();

  // Verify dispatch belongs to this operator
  const { data: dispatch, error: fetchErr } = await (supabase as any)
    .from('dispatch_assignments')
    .select(
      'id, operator_id, checkin_step2_soc_pct, departure_clearance_granted_at'
    )
    .eq('id', payload.dispatch_id)
    .eq('operator_id', payload.operator_id)
    .single();

  if (fetchErr || !dispatch) {
    return { success: false, step: payload.step, departure_clearance_granted: false, error: 'Dispatch not found or access denied' };
  }

  if (dispatch.departure_clearance_granted_at) {
    return { success: false, step: payload.step, departure_clearance_granted: true, error: 'Departure already cleared' };
  }

  const now = new Date().toISOString();
  // Build update patch for this step
  const patch: Record<string, unknown> = {};

  switch (payload.step) {
    case 1:
      patch.checkin_step1_vehicle_at = now;
      if (payload.notes) patch.checkin_step1_notes = payload.notes;
      break;
    case 2:
      if (payload.soc_pct === undefined) {
        return { success: false, step: payload.step, departure_clearance_granted: false, error: 'soc_pct required for step 2' };
      }
      patch.checkin_step2_soc_pct = payload.soc_pct;
      patch.checkin_step2_at = now;
      break;
    case 3:
      patch.checkin_step3_manifest_at = now;
      break;
    case 4:
      patch.checkin_step4_boarding_at = now;
      if (payload.coordinates) patch.checkin_step4_coordinates = payload.coordinates;
      break;
    case 5:
      if (payload.headcount === undefined) {
        return { success: false, step: payload.step, departure_clearance_granted: false, error: 'headcount required for step 5' };
      }
      patch.checkin_step5_headcount_at = now;
      patch.checkin_step5_count = payload.headcount;
      break;
    case 6:
      patch.checkin_step6_safety_at = now;
      break;
    case 7: {
      // Final step: grant clearance only if SOC ≥ 40%
      const soc = payload.soc_pct ?? dispatch.checkin_step2_soc_pct;
      if (soc !== null && soc !== undefined && soc < MIN_SOC_PCT) {
        patch.departure_clearance_blocked_reason = `Battery SOC ${soc}% is below minimum ${MIN_SOC_PCT}%`;
        const { error: blockErr } = await (supabase as any)
          .from('dispatch_assignments')
          .update(patch)
          .eq('id', payload.dispatch_id);
        if (blockErr) return { success: false, step: 7, departure_clearance_granted: false, error: blockErr.message };
        return {
          success: false,
          step: 7,
          departure_clearance_granted: false,
          blocked_reason: patch.departure_clearance_blocked_reason as string,
        };
      }
      patch.departure_clearance_granted_at = now;
      patch.departure_clearance_blocked_reason = null;
      break;
    }
  }

  const { error: updateErr } = await (supabase as any)
    .from('dispatch_assignments')
    .update(patch)
    .eq('id', payload.dispatch_id);

  if (updateErr) {
    return { success: false, step: payload.step, departure_clearance_granted: false, error: updateErr.message };
  }

  return {
    success: true,
    step: payload.step,
    departure_clearance_granted: payload.step === 7 && !!patch.departure_clearance_granted_at,
  };
}