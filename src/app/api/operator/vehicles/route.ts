import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { registerVehicle, getOperatorVehicles, type RegisterVehicleInput, type VehicleClass } from '@/lib/operator/vehicleService'

const VALID_CLASSES: VehicleClass[] = ['TRANSIT_BUS','MIDIBUS','MINIBUS','SALON','SUV','VAN','COASTER']

export async function GET() {
  const supabase = await createClient()
  const { data: { user }, error: authErr } = await supabase.auth.getUser()
  if (authErr || !user) {
    return NextResponse.json({ success: false, error: 'Unauthorised' }, { status: 401 })
  }

  const result = await getOperatorVehicles(user.id)
  if (!result.success) {
    return NextResponse.json({ success: false, error: result.error }, { status: 500 })
  }
  return NextResponse.json({ success: true, vehicles: result.vehicles })
}

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user }, error: authErr } = await supabase.auth.getUser()
  if (authErr || !user) {
    return NextResponse.json({ success: false, error: 'Unauthorised' }, { status: 401 })
  }

  // Verify operator role
  const { data: profile } = await (supabase as any)
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (!profile || !['operator', 'admin'].includes(profile.role)) {
    return NextResponse.json({ success: false, error: 'Operator access required' }, { status: 403 })
  }

  let body: unknown
  try { body = await req.json() } catch {
    return NextResponse.json({ success: false, error: 'Invalid JSON' }, { status: 400 })
  }

  const b = body as Record<string, unknown>

  if (!b.vehicle_class || !VALID_CLASSES.includes(b.vehicle_class as VehicleClass)) {
    return NextResponse.json({ success: false, error: `vehicle_class must be one of: ${VALID_CLASSES.join(', ')}` }, { status: 422 })
  }
  if (!b.make || !b.model || !b.year || !b.plate_number || !b.colour || !b.capacity) {
    return NextResponse.json({ success: false, error: 'make, model, year, plate_number, colour, capacity are required' }, { status: 422 })
  }

  const year     = Number(b.year)
  const capacity = Number(b.capacity)
  if (isNaN(year) || year < 1990 || year > 2100) {
    return NextResponse.json({ success: false, error: 'year must be between 1990 and 2100' }, { status: 422 })
  }
  if (isNaN(capacity) || capacity < 1 || capacity > 100) {
    return NextResponse.json({ success: false, error: 'capacity must be between 1 and 100' }, { status: 422 })
  }

  const input: RegisterVehicleInput = {
    vehicle_class:       b.vehicle_class as VehicleClass,
    make:                String(b.make),
    model:               String(b.model),
    year,
    plate_number:        String(b.plate_number),
    colour:              String(b.colour),
    capacity,
    vin:                 b.vin ? String(b.vin) : undefined,
    road_worthiness_exp: b.road_worthiness_exp ? String(b.road_worthiness_exp) : undefined,
    insurance_exp:       b.insurance_exp ? String(b.insurance_exp) : undefined,
    is_lease_asset:      b.is_lease_asset === true,
    lease_started_at:    b.lease_started_at ? String(b.lease_started_at) : undefined,
    metadata:            b.metadata && typeof b.metadata === 'object'
                           ? b.metadata as Record<string, unknown>
                           : undefined,
  }

  const result = await registerVehicle(user.id, input)
  if (!result.success) {
    const status = result.error === 'Plate number already registered' ? 409 : 500
    return NextResponse.json({ success: false, error: result.error }, { status })
  }

  return NextResponse.json({ success: true, vehicle: result.vehicle }, { status: 201 })
}