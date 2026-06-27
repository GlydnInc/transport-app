import { createClient } from '@/lib/supabase/server'

export type VehicleClass  = 'TRANSIT_BUS' | 'MIDIBUS' | 'MINIBUS' | 'SALON' | 'SUV' | 'VAN' | 'COASTER'
export type VehicleStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED' | 'MAINTENANCE' | 'DECOMMISSIONED'

export interface OperatorVehicle {
  id:                  string
  operator_id:         string
  vehicle_class:       VehicleClass
  make:                string
  model:               string
  year:                number
  plate_number:        string
  colour:              string
  capacity:            number
  vin:                 string | null
  road_worthiness_exp: string | null
  insurance_exp:       string | null
  status:              VehicleStatus
  hev_flagged:         boolean
  hev_flagged_at:      string | null
  hev_flag_reason:     string | null
  hev_cleared_at:      string | null
  hev_cleared_by:      string | null
  is_lease_asset:      boolean
  lease_started_at:    string | null
  metadata:            Record<string, unknown> | null
  created_at:          string
  updated_at:          string
}

export interface RegisterVehicleInput {
  vehicle_class:       VehicleClass
  make:                string
  model:               string
  year:                number
  plate_number:        string
  colour:              string
  capacity:            number
  vin?:                string
  road_worthiness_exp?: string
  insurance_exp?:       string
  is_lease_asset?:      boolean
  lease_started_at?:    string
  metadata?:            Record<string, unknown>
}

export interface VehicleServiceResult {
  success:   boolean
  vehicle?:  OperatorVehicle
  vehicles?: OperatorVehicle[]
  error?:    string
}

export async function registerVehicle(
  operator_id: string,
  input: RegisterVehicleInput
): Promise<VehicleServiceResult> {
  const supabase = await createClient()

  // Duplicate plate guard
  const { data: existing } = await (supabase as any)
    .from('operator_vehicles')
    .select('id')
    .eq('plate_number', input.plate_number.toUpperCase().trim())
    .maybeSingle()

  if (existing) return { success: false, error: 'Plate number already registered' }

  // Auto-flag HEV on expired docs at registration
  const today = new Date().toISOString().slice(0, 10)
  const roadExpired = input.road_worthiness_exp && input.road_worthiness_exp < today
  const insExpired  = input.insurance_exp && input.insurance_exp < today

  const { data: vehicle, error } = await (supabase as any)
    .from('operator_vehicles')
    .insert({
      operator_id,
      vehicle_class:       input.vehicle_class,
      make:                input.make.trim(),
      model:               input.model.trim(),
      year:                input.year,
      plate_number:        input.plate_number.toUpperCase().trim(),
      colour:              input.colour.trim(),
      capacity:            input.capacity,
      vin:                 input.vin?.trim() ?? null,
      road_worthiness_exp: input.road_worthiness_exp ?? null,
      insurance_exp:       input.insurance_exp ?? null,
      is_lease_asset:      input.is_lease_asset ?? false,
      lease_started_at:    input.lease_started_at ?? null,
      metadata:            input.metadata ?? null,
      hev_flagged:         roadExpired || insExpired,
      hev_flagged_at:      roadExpired || insExpired ? new Date().toISOString() : null,
      hev_flag_reason:     roadExpired && insExpired
                             ? 'Road worthiness and insurance both expired at registration'
                             : roadExpired
                             ? 'Road worthiness expired at registration'
                             : insExpired
                             ? 'Insurance expired at registration'
                             : null,
    })
    .select()
    .single()

  if (error || !vehicle) return { success: false, error: 'Failed to register vehicle' }

  // Audit
  ;(supabase as any).from('glydn_db_audit').insert({
    compiled_payload: JSON.stringify({
      event:       'VEHICLE_REGISTERED',
      actor_id:    operator_id,
      actor_role:  'operator',
      vehicle_id:  vehicle.id,
      plate:       vehicle.plate_number,
      hev_flagged: vehicle.hev_flagged,
      timestamp:   new Date().toISOString(),
    }),
  }).then(() => {})

  return { success: true, vehicle }
}

export async function getOperatorVehicles(
  operator_id: string
): Promise<VehicleServiceResult> {
  const supabase = await createClient()

  const { data: vehicles, error } = await (supabase as any)
    .from('operator_vehicles')
    .select('*')
    .eq('operator_id', operator_id)
    .order('created_at', { ascending: false })

  if (error) return { success: false, error: 'Failed to fetch vehicles' }
  return { success: true, vehicles: vehicles ?? [] }
}

export async function updateVehicleStatus(
  operator_id: string,
  vehicle_id:  string,
  status:      VehicleStatus
): Promise<VehicleServiceResult> {
  const supabase = await createClient()

  const { data: vehicle, error } = await (supabase as any)
    .from('operator_vehicles')
    .update({ status })
    .eq('id', vehicle_id)
    .eq('operator_id', operator_id)
    .select()
    .single()

  if (error || !vehicle) return { success: false, error: 'Failed to update vehicle status' }
  return { success: true, vehicle }
}

export async function flagHEV(
  actor_id:    string,
  vehicle_id:  string,
  reason:      string,
  reading_type: 'EMISSION_HIGH' | 'EMISSION_CRITICAL' | 'ROADWORTHY_EXPIRED' | 'INSURANCE_EXPIRED' | 'MANUAL_FLAG',
  value_numeric?: number,
  threshold?:     number,
  coordinates?:   { lat: number; lng: number }
): Promise<VehicleServiceResult> {
  const supabase = await createClient()

  const { data: vehicle, error: vErr } = await (supabase as any)
    .from('operator_vehicles')
    .update({
      hev_flagged:     true,
      hev_flagged_at:  new Date().toISOString(),
      hev_flag_reason: reason,
      hev_cleared_at:  null,
      hev_cleared_by:  null,
      // Suspend vehicle immediately on HEV flag
      status: 'SUSPENDED',
    })
    .eq('id', vehicle_id)
    .select('operator_id')
    .single()

  if (vErr || !vehicle) return { success: false, error: 'Vehicle not found' }

  // Telemetry record
  await (supabase as any).from('vehicle_telemetry_hev').insert({
    vehicle_id,
    operator_id:   vehicle.operator_id,
    reading_type,
    value_numeric: value_numeric ?? null,
    threshold:     threshold     ?? null,
    flagged:       true,
    value_text:    reason,
    coordinates:   coordinates ? { lat: coordinates.lat, lng: coordinates.lng } : null,
  })

  ;(supabase as any).from('glydn_db_audit').insert({
    compiled_payload: JSON.stringify({
      event:      'VEHICLE_HEV_FLAGGED',
      actor_id,
      vehicle_id,
      reason,
      reading_type,
      timestamp:  new Date().toISOString(),
    }),
  }).then(() => {})

  return { success: true }
}

export async function clearHEV(
  admin_id:   string,
  vehicle_id: string,
  notes:      string
): Promise<VehicleServiceResult> {
  const supabase = await createClient()

  // Only admins can clear — verified at API layer, double-checked here
  const { data: profile } = await (supabase as any)
    .from('profiles')
    .select('role')
    .eq('id', admin_id)
    .single()

  if (!profile || profile.role !== 'admin') {
    return { success: false, error: 'Only admins can clear HEV flags' }
  }

  const { data: vehicle, error: vErr } = await (supabase as any)
    .from('operator_vehicles')
    .update({
      hev_flagged:    false,
      hev_cleared_at: new Date().toISOString(),
      hev_cleared_by: admin_id,
      status:         'ACTIVE',
    })
    .eq('id', vehicle_id)
    .select('operator_id')
    .single()

  if (vErr || !vehicle) return { success: false, error: 'Vehicle not found' }

  await (supabase as any).from('vehicle_telemetry_hev').insert({
    vehicle_id,
    operator_id:  vehicle.operator_id,
    reading_type: 'MANUAL_CLEAR',
    flagged:      false,
    value_text:   notes,
    reviewed_by:  admin_id,
    reviewed_at:  new Date().toISOString(),
    admin_notes:  notes,
  })

  ;(supabase as any).from('glydn_db_audit').insert({
    compiled_payload: JSON.stringify({
      event:      'VEHICLE_HEV_CLEARED',
      actor_id:   admin_id,
      vehicle_id,
      notes,
      timestamp:  new Date().toISOString(),
    }),
  }).then(() => {})

  return { success: true }
}