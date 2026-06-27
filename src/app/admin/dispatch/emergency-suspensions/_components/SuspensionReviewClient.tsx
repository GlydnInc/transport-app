// src/app/admin/dispatch/emergency-suspensions/_components/SuspensionReviewClient.tsx
'use client'

import { useState, useTransition } from 'react'
import { approveSuspension, rejectSuspension } from '../_actions/suspensionActions'

export type SuspensionStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'RESOLVED'

export interface Suspension {
  id: string
  operator_id: string
  manifest_id: string | null
  cruise_id: string | null
  cruiser_id: string | null
  reason: string
  admin_notes: string | null
  coordinates: { lat: number; lng: number } | null
  status: SuspensionStatus
  sla_deadline_at: string
  replacement_search_closes_at: string | null
  replacement_operator_id: string | null
  auto_refund_triggered: boolean
  auto_refund_at: string | null
  reviewed_by: string | null
  reviewed_at: string | null
  created_at: string
  operator: {
    id: string
    full_name: string
    email: string
  } | null
}

const STATUS_COLOURS: Record<SuspensionStatus, string> = {
  PENDING:  'bg-yellow-100 text-yellow-800',
  APPROVED: 'bg-green-100 text-green-800',
  REJECTED: 'bg-red-100 text-red-800',
  RESOLVED: 'bg-blue-100 text-blue-800',
}

const FILTER_OPTIONS: Array<SuspensionStatus | 'ALL'> = [
  'ALL', 'PENDING', 'APPROVED', 'REJECTED', 'RESOLVED',
]

function SlaTimer({ deadline }: { deadline: string }) {
  const remaining = Math.max(0, new Date(deadline).getTime() - Date.now())
  const mins = Math.floor(remaining / 60000)
  const secs = Math.floor((remaining % 60000) / 1000)
  const overdue = remaining === 0
  return (
    <span className={overdue ? 'text-red-600 font-semibold' : 'text-orange-600'}>
      {overdue ? 'OVERDUE' : `${mins}m ${secs}s`}
    </span>
  )
}

function SuspensionCard({
  suspension,
  adminId,
  onAction,
}: {
  suspension: Suspension
  adminId: string
  onAction: (id: string, newStatus: SuspensionStatus) => void
}) {
  const [isPending, startTransition] = useTransition()
  const [reviewNotes, setReviewNotes] = useState('')
  const [expanded, setExpanded] = useState(false)

  function handleApprove() {
    startTransition(async () => {
      const result = await approveSuspension({
        suspension_id: suspension.id,
        admin_id: adminId,
        review_notes: reviewNotes,
      })
      if (result.success) onAction(suspension.id, 'APPROVED')
    })
  }

  function handleReject() {
    startTransition(async () => {
      const result = await rejectSuspension({
        suspension_id: suspension.id,
        admin_id: adminId,
        review_notes: reviewNotes,
      })
      if (result.success) onAction(suspension.id, 'REJECTED')
    })
  }

  return (
    <div className="border border-gray-200 rounded-lg bg-white shadow-sm overflow-hidden">
      {/* Header */}
      <div
        className="flex items-center justify-between px-4 py-3 cursor-pointer hover:bg-gray-50"
        onClick={() => setExpanded(v => !v)}
      >
        <div className="flex items-center gap-3 min-w-0">
          <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${STATUS_COLOURS[suspension.status]}`}>
            {suspension.status}
          </span>
          <span className="text-sm font-medium text-gray-900 truncate">
            {suspension.operator?.full_name ?? suspension.operator_id}
          </span>
          <span className="text-xs text-gray-500 truncate hidden sm:block">
            {suspension.reason.replace(/_/g, ' ')}
          </span>
        </div>
        <div className="flex items-center gap-4 shrink-0 ml-2">
          {suspension.status === 'PENDING' && (
            <SlaTimer deadline={suspension.sla_deadline_at} />
          )}
          <span className="text-xs text-gray-400">
            {new Date(suspension.created_at).toLocaleString()}
          </span>
          <svg
            className={`w-4 h-4 text-gray-400 transition-transform ${expanded ? 'rotate-180' : ''}`}
            fill="none" viewBox="0 0 24 24" stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>

      {/* Expanded detail */}
      {expanded && (
        <div className="px-4 pb-4 border-t border-gray-100 pt-3 space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
            <Detail label="Operator Email" value={suspension.operator?.email} />
            <Detail label="Manifest ID" value={suspension.manifest_id} mono />
            <Detail label="Cruise / Booking ID" value={suspension.cruise_id} mono />
            <Detail label="Cruiser ID" value={suspension.cruiser_id} mono />
            <Detail label="Reason" value={suspension.reason.replace(/_/g, ' ')} />
            <Detail
              label="Coordinates"
              value={
                suspension.coordinates
                  ? `${suspension.coordinates.lat}, ${suspension.coordinates.lng}`
                  : null
              }
            />
            <Detail
              label="Auto-Refund At"
              value={suspension.auto_refund_at ? new Date(suspension.auto_refund_at).toLocaleString() : null}
            />
            <Detail
              label="Auto-Refund Triggered"
              value={suspension.auto_refund_triggered ? 'Yes' : 'No'}
            />
            {suspension.replacement_operator_id && (
              <Detail label="Replacement Operator" value={suspension.replacement_operator_id} mono />
            )}
          </div>

          {suspension.admin_notes && (
            <div className="text-sm text-gray-700 bg-gray-50 rounded p-3">
              <span className="font-medium text-gray-500 block mb-1">Operator Notes</span>
              {suspension.admin_notes}
            </div>
          )}

          {/* Action panel — PENDING only */}
          {suspension.status === 'PENDING' && (
            <div className="space-y-3 pt-2">
              <textarea
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500"
                rows={2}
                placeholder="Admin review notes (optional)"
                value={reviewNotes}
                onChange={e => setReviewNotes(e.target.value)}
              />
              <div className="flex gap-3">
                <button
                  disabled={isPending}
                  onClick={handleApprove}
                  className="flex-1 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white text-sm font-medium py-2 rounded-md transition-colors"
                >
                  {isPending ? 'Processing…' : 'Approve Suspension'}
                </button>
                <button
                  disabled={isPending}
                  onClick={handleReject}
                  className="flex-1 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-sm font-medium py-2 rounded-md transition-colors"
                >
                  {isPending ? 'Processing…' : 'Reject — Resume Manifest'}
                </button>
              </div>
            </div>
          )}

          {/* Reviewed state */}
          {suspension.reviewed_at && (
            <p className="text-xs text-gray-500">
              Reviewed {new Date(suspension.reviewed_at).toLocaleString()}
            </p>
          )}
        </div>
      )}
    </div>
  )
}

function Detail({ label, value, mono }: { label: string; value?: string | null; mono?: boolean }) {
  return (
    <div>
      <span className="block text-xs text-gray-400 mb-0.5">{label}</span>
      <span className={`text-sm text-gray-800 break-all ${mono ? 'font-mono text-xs' : ''}`}>
        {value ?? '—'}
      </span>
    </div>
  )
}

export default function SuspensionReviewClient({
  suspensions: initial,
  adminId,
}: {
  suspensions: Suspension[]
  adminId: string
}) {
  const [suspensions, setSuspensions] = useState<Suspension[]>(initial)
  const [filter, setFilter] = useState<SuspensionStatus | 'ALL'>('PENDING')

  function handleAction(id: string, newStatus: SuspensionStatus) {
    setSuspensions(prev =>
      prev.map(s => s.id === id ? { ...s, status: newStatus } : s)
    )
  }

  const filtered = filter === 'ALL'
    ? suspensions
    : suspensions.filter(s => s.status === filter)

  const pendingCount = suspensions.filter(s => s.status === 'PENDING').length

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Emergency Suspensions</h1>
          {pendingCount > 0 && (
            <p className="text-sm text-orange-600 mt-0.5">
              {pendingCount} pending review{pendingCount > 1 ? 's' : ''}
            </p>
          )}
        </div>
        {/* Filter tabs */}
        <div className="flex gap-1 bg-gray-100 p-1 rounded-lg">
          {FILTER_OPTIONS.map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                filter === f
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16 text-sm text-gray-400">
          No suspensions with status {filter}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(s => (
            <SuspensionCard
              key={s.id}
              suspension={s}
              adminId={adminId}
              onAction={handleAction}
            />
          ))}
        </div>
      )}
    </div>
  )
}