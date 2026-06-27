import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { flagHEV, clearHEV } from '@/lib/operator/vehicleService'

type HEVFlagReadingType = 'EMISSION_HIGH' | 'EMISSION_CRITICAL' | 'ROADWORTHY_EXPIRED' | 'INSURANCE_EXPIRED' | 'MANUAL_FLAG'

const VALID_FLAG_TYPES: HEVFlagReadingType[] = [
  'EMISSION_HIGH','EMISSION_CRITICAL','ROADWORTHY_EXPIRED','INSURANCE_EXPIRED','MANUAL_FLAG'
]

export async function POST(
  req: NextRequest,
  { params }: { params: { vehicleId: string } }
) {
  const supabase = await createClient()
  const { data: { user }, error: authErr } = await supabase.auth.getUser()
  if (authErr || !user) {
    return NextResponse.json({ success: false, error: 'Unauthorised' }, { status: 401 })
  }

  const { data: profile } = await (supabase as any)
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (!profile || !['operator', 'admin'].includes(profile.role)) {
    return NextResponse.json({ success: false, error: 'Operator or admin access required' }, { status: 403 })
  }

  let body: unknown
  try { body = await req.json() } catch {
    return NextResponse.json({ success: false, error: 'Invalid JSON' }, { status: 400 })
  }

  const b      = body as Record<string, unknown>
  const action = b.action

  if (action === 'flag') {
    if (!b.reason || typeof b.reason !== 'string') {
      return NextResponse.json({ success: false, error: 'reason is required' }, { status: 422 })
    }
    if (!b.reading_type || !VALID_FLAG_TYPES.includes(b.reading_type as HEVFlagReadingType)) {
      return NextResponse.json({ success: false, error: `reading_type must be one of: ${VALID_FLAG_TYPES.join(', ')}` }, { status: 422 })
    }

    const result = await flagHEV(
      user.id,
      params.vehicleId,
      String(b.reason),
      b.reading_type as HEVFlagReadingType,
      b.value_numeric !== undefined ? Number(b.value_numeric) : undefined,
      b.threshold     !== undefined ? Number(b.threshold)     : undefined,
      b.coordinates as { lat: number; lng: number } | undefined
    )

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 404 })
    }
    return NextResponse.json({ success: true, message: 'Vehicle HEV-flagged and suspended' })
  }

  if (action === 'clear') {
    // Only admins can clear
    if (profile.role !== 'admin') {
      return NextResponse.json({ success: false, error: 'Only admins can clear HEV flags' }, { status: 403 })
    }
    if (!b.notes || typeof b.notes !== 'string') {
      return NextResponse.json({ success: false, error: 'notes is required for HEV clear' }, { status: 422 })
    }

    const result = await clearHEV(user.id, params.vehicleId, String(b.notes))
    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 400 })
    }
    return NextResponse.json({ success: true, message: 'HEV flag cleared, vehicle restored to ACTIVE' })
  }

  return NextResponse.json({ success: false, error: 'action must be "flag" or "clear"' }, { status: 422 })
}