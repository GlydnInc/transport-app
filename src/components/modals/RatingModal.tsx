// src/components/modals/RatingModal.tsx
'use client'

import { useState, useTransition } from 'react'

export interface RatingModalProps {
  bookingId: string
  operatorId: string
  manifestId?: string
  operatorName?: string
  onClose: () => void
  onSuccess: () => void
}

const SUB_CATEGORIES = [
  { key: 'punctuality', label: 'Punctuality' },
  { key: 'comfort',     label: 'Comfort' },
  { key: 'service',     label: 'Service' },
  { key: 'value',       label: 'Value' },
] as const

type SubKey = typeof SUB_CATEGORIES[number]['key']

function StarRow({
  label,
  value,
  onChange,
  required,
}: {
  label: string
  value: number
  onChange: (v: number) => void
  required?: boolean
}) {
  const [hovered, setHovered] = useState(0)
  return (
    <div className="flex items-center justify-between py-1.5">
      <span className="text-sm text-gray-700">
        {label}{required && <span className="text-red-500 ml-0.5">*</span>}
      </span>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map(star => (
          <button
            key={star}
            type="button"
            onMouseEnter={() => setHovered(star)}
            onMouseLeave={() => setHovered(0)}
            onClick={() => onChange(star)}
            className="focus:outline-none"
            aria-label={`${star} star`}
          >
            <svg
              className={`w-7 h-7 transition-colors ${
                star <= (hovered || value)
                  ? 'text-amber-400'
                  : 'text-gray-200'
              }`}
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
          </button>
        ))}
      </div>
    </div>
  )
}

export default function RatingModal({
  bookingId,
  operatorId,
  manifestId,
  operatorName,
  onClose,
  onSuccess,
}: RatingModalProps) {
  const [overall, setOverall] = useState(0)
  const [subs, setSubs] = useState<Record<SubKey, number>>({
    punctuality: 0,
    comfort: 0,
    service: 0,
    value: 0,
  })
  const [comment, setComment] = useState('')
  const [isAnonymous, setIsAnonymous] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  function setSub(key: SubKey, v: number) {
    setSubs(prev => ({ ...prev, [key]: v }))
  }

  function handleSubmit() {
    if (overall === 0) {
      setError('Overall rating is required')
      return
    }
    setError(null)

    startTransition(async () => {
      const res = await fetch('/api/cruiser/ratings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          booking_id:     bookingId,
          operator_id:    operatorId,
          manifest_id:    manifestId,
          overall_rating: overall,
          punctuality:    subs.punctuality || undefined,
          comfort:        subs.comfort     || undefined,
          service:        subs.service     || undefined,
          value:          subs.value       || undefined,
          comment:        comment.trim()   || undefined,
          is_anonymous:   isAnonymous,
        }),
      })
      const json = await res.json()
      if (!res.ok || !json.success) {
        setError(json.error ?? 'Failed to submit rating')
        return
      }
      onSuccess()
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl overflow-hidden">
        {/* Header */}
        <div className="px-6 pt-6 pb-4 border-b border-gray-100">
          <h2 className="text-base font-semibold text-gray-900">
            Rate your experience
          </h2>
          {operatorName && (
            <p className="text-sm text-gray-500 mt-0.5">with {operatorName}</p>
          )}
        </div>

        {/* Body */}
        <div className="px-6 py-4 space-y-1">
          <StarRow
            label="Overall"
            value={overall}
            onChange={setOverall}
            required
          />
          <div className="border-t border-gray-100 pt-2 mt-1 space-y-0.5">
            {SUB_CATEGORIES.map(({ key, label }) => (
              <StarRow
                key={key}
                label={label}
                value={subs[key]}
                onChange={v => setSub(key, v)}
              />
            ))}
          </div>

          <div className="pt-3">
            <textarea
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder:text-gray-400"
              rows={3}
              placeholder="Share details about your experience (optional)"
              maxLength={500}
              value={comment}
              onChange={e => setComment(e.target.value)}
            />
            <div className="flex items-center justify-between mt-1">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={isAnonymous}
                  onChange={e => setIsAnonymous(e.target.checked)}
                  className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                />
                <span className="text-xs text-gray-500">Submit anonymously</span>
              </label>
              <span className="text-xs text-gray-400">{comment.length}/500</span>
            </div>
          </div>

          {error && (
            <p className="text-sm text-red-600 pt-1">{error}</p>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 pb-6 flex gap-3">
          <button
            onClick={onClose}
            disabled={isPending}
            className="flex-1 border border-gray-200 text-gray-700 text-sm font-medium py-2.5 rounded-xl hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={isPending || overall === 0}
            className="flex-1 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-medium py-2.5 rounded-xl transition-colors"
          >
            {isPending ? 'Submitting…' : 'Submit Rating'}
          </button>
        </div>
      </div>
    </div>
  )
}