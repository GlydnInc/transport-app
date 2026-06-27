// src/lib/cruiser/ratingService.ts
import { createClient } from '@/lib/supabase/server'

export interface RatingInput {
  booking_id: string
  operator_id: string
  manifest_id?: string
  overall_rating: 1 | 2 | 3 | 4 | 5
  punctuality?: 1 | 2 | 3 | 4 | 5
  comfort?: 1 | 2 | 3 | 4 | 5
  service?: 1 | 2 | 3 | 4 | 5
  value?: 1 | 2 | 3 | 4 | 5
  comment?: string
  is_anonymous?: boolean
}

export interface RatingResult {
  success: boolean
  rating_id?: string
  error?: string
}

export interface OperatorRatingSummary {
  total: number
  average: number
  punctuality_avg: number | null
  comfort_avg: number | null
  service_avg: number | null
  value_avg: number | null
  ratings: {
    id: string
    overall_rating: number
    punctuality: number | null
    comfort: number | null
    service: number | null
    value: number | null
    comment: string | null
    is_anonymous: boolean
    created_at: string
  }[]
}

export async function submitRating(
  cruiser_id: string,
  input: RatingInput
): Promise<RatingResult> {
  const supabase = await createClient()

  // Guard: booking must be COMPLETED and belong to this cruiser
  const { data: booking, error: bookingErr } = await (supabase as any)
    .from('bookings')
    .select('id, status, cruiser_id, operator_id')
    .eq('id', input.booking_id)
    .single()

  if (bookingErr || !booking) return { success: false, error: 'Booking not found' }
  if (booking.cruiser_id !== cruiser_id) return { success: false, error: 'Unauthorised' }
  if (booking.status !== 'COMPLETED') return { success: false, error: 'Only completed bookings can be rated' }

  const { data: existing } = await (supabase as any)
    .from('cruise_ratings')
    .select('id')
    .eq('booking_id', input.booking_id)
    .eq('cruiser_id', cruiser_id)
    .maybeSingle()

  if (existing) return { success: false, error: 'Rating already submitted for this booking' }

  const { data: rating, error: insertErr } = await (supabase as any)
    .from('cruise_ratings')
    .insert({
      booking_id:     input.booking_id,
      cruiser_id,
      operator_id:    input.operator_id,
      manifest_id:    input.manifest_id ?? null,
      overall_rating: input.overall_rating,
      punctuality:    input.punctuality ?? null,
      comfort:        input.comfort ?? null,
      service:        input.service ?? null,
      value:          input.value ?? null,
      comment:        input.comment ?? null,
      is_anonymous:   input.is_anonymous ?? false,
    })
    .select('id')
    .single()

  if (insertErr || !rating) return { success: false, error: 'Failed to submit rating' }

  // Non-blocking audit
  ;(supabase as any)
    .from('glydn_db_audit')
    .insert({
      compiled_payload: JSON.stringify({
        event:      'CRUISE_RATING_SUBMITTED',
        actor_id:   cruiser_id,
        actor_role: 'cruiser',
        rating_id:  rating.id,
        booking_id: input.booking_id,
        operator_id: input.operator_id,
        overall:    input.overall_rating,
        timestamp:  new Date().toISOString(),
      }),
    })
    .then(() => {})

  return { success: true, rating_id: rating.id }
}

export async function getRatingsForOperator(
  operator_id: string
): Promise<OperatorRatingSummary> {
  const supabase = await createClient()

  const { data: ratings } = await (supabase as any)
    .from('cruise_ratings')
    .select('id, overall_rating, punctuality, comfort, service, value, comment, is_anonymous, created_at')
    .eq('operator_id', operator_id)
    .order('created_at', { ascending: false })

  const rows = ratings ?? []
  const total = rows.length

  const avg = (key: string) =>
    total === 0
      ? null
      : rows.reduce((s: number, r: Record<string, number | null>) => s + (r[key] ?? 0), 0) /
        rows.filter((r: Record<string, number | null>) => r[key] != null).length || null

  return {
    total,
    average: total === 0 ? 0 : rows.reduce((s: number, r: { overall_rating: number }) => s + r.overall_rating, 0) / total,
    punctuality_avg: avg('punctuality'),
    comfort_avg:     avg('comfort'),
    service_avg:     avg('service'),
    value_avg:       avg('value'),
    ratings:         rows,
  }
}