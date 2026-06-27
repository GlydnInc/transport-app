import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { submitRating, type RatingInput } from '@/lib/cruiser/ratingService'

export async function POST(req: NextRequest) {
  const supabase = await createClient()

  const { data: { user }, error: authErr } = await supabase.auth.getUser()
  if (authErr || !user) {
    return NextResponse.json({ success: false, error: 'Unauthorised' }, { status: 401 })
  }

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ success: false, error: 'Invalid JSON' }, { status: 400 })
  }

  const b = body as Record<string, unknown>

  const overall = Number(b.overall_rating)
  if (!b.booking_id || !b.operator_id || !overall || overall < 1 || overall > 5) {
    return NextResponse.json({ success: false, error: 'booking_id, operator_id, and overall_rating (1–5) are required' }, { status: 422 })
  }

  const clamp = (v: unknown): 1 | 2 | 3 | 4 | 5 | undefined => {
    const n = Number(v)
    return n >= 1 && n <= 5 ? (n as 1 | 2 | 3 | 4 | 5) : undefined
  }

  const input: RatingInput = {
    booking_id:     String(b.booking_id),
    operator_id:    String(b.operator_id),
    manifest_id:    b.manifest_id ? String(b.manifest_id) : undefined,
    overall_rating: overall as 1 | 2 | 3 | 4 | 5,
    punctuality:    clamp(b.punctuality),
    comfort:        clamp(b.comfort),
    service:        clamp(b.service),
    value:          clamp(b.value),
    comment:        typeof b.comment === 'string' && b.comment.trim() ? b.comment.trim().slice(0, 500) : undefined,
    is_anonymous:   b.is_anonymous === true,
  }

  const result = await submitRating(user.id, input)

  if (!result.success) {
    const status = result.error === 'Unauthorised' ? 403
      : result.error === 'Booking not found' ? 404
      : result.error === 'Rating already submitted for this booking' ? 409
      : result.error === 'Only completed bookings can be rated' ? 422
      : 500
    return NextResponse.json({ success: false, error: result.error }, { status })
  }

  return NextResponse.json({ success: true, rating_id: result.rating_id }, { status: 201 })
}