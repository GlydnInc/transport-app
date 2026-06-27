// src/app/api/operator/emergency-suspension/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { processEmergencySuspension, SuspensionReason } from '@/lib/operator/emergency-suspension'

export async function POST(req: NextRequest) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
  }

  let body: {
    manifest_id?: string
    reason?: string
    notes?: string
    coordinates?: { lat: number; lng: number }
    cruiser_id?: string
  }

  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  if (!body.manifest_id) {
    return NextResponse.json({ error: 'manifest_id is required' }, { status: 400 })
  }

  if (!body.reason || !Object.values(SuspensionReason).includes(body.reason as SuspensionReason)) {
    return NextResponse.json(
      { error: `reason must be one of: ${Object.values(SuspensionReason).join(', ')}` },
      { status: 400 }
    )
  }

  const result = await processEmergencySuspension(user.id, {
    manifest_id:  body.manifest_id,
    reason:       body.reason as SuspensionReason,
    notes:        body.notes,
    coordinates:  body.coordinates,
    cruiser_id:   body.cruiser_id,
  })

  if (!result.success) {
    return NextResponse.json({ error: result.error }, { status: 422 })
  }

  return NextResponse.json(result, { status: 200 })
}