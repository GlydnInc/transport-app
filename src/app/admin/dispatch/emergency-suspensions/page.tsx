// src/app/admin/dispatch/emergency-suspensions/page.tsx
import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import SuspensionReviewClient from './_components/SuspensionReviewClient'

export const dynamic = 'force-dynamic'

export default async function EmergencySuspensionsPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) notFound()

  const { data: profile } = await (supabase as any)
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (!profile || profile.role !== 'admin') notFound()

  const { data: suspensions } = await (supabase as any)
    .from('operator_emergency_suspensions')
    .select(`
      id,
      operator_id,
      manifest_id,
      cruise_id,
      cruiser_id,
      reason,
      admin_notes,
      coordinates,
      status,
      sla_deadline_at,
      replacement_search_closes_at,
      replacement_operator_id,
      auto_refund_triggered,
      auto_refund_at,
      reviewed_by,
      reviewed_at,
      created_at,
      operator:profiles!operator_emergency_suspensions_operator_id_fkey(
        id, full_name, email
      )
    `)
    .order('created_at', { ascending: false })

  return <SuspensionReviewClient suspensions={suspensions ?? []} adminId={user.id} />
}