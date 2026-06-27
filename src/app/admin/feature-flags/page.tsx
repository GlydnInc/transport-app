'use client'

import { useEffect, useState, useCallback } from 'react'
import { createBrowserClient } from '@supabase/ssr'

// ── Types ─────────────────────────────────────────────────────────────────────

interface FeatureFlag {
  key: string
  enabled: boolean
  rollout_percentage: number | null
  tier: string | null
  region: string | null
  role: string | null
  description: string | null
  created_at: string
  updated_at: string
}

type SortField = keyof Pick<FeatureFlag, 'key' | 'enabled' | 'rollout_percentage' | 'updated_at'>
type SortDir = 'asc' | 'desc'

interface EditDraft {
  key: string
  enabled: boolean
  rollout_percentage: number | null
  tier: string | null
  region: string | null
  role: string | null
  description: string | null
}

// ── Constants ─────────────────────────────────────────────────────────────────

const TIERS = ['', 'free', 'basic', 'pro', 'enterprise']
const REGIONS = ['', 'NG', 'GH', 'KE', 'ZA', 'SN', 'CI', 'CM', 'GLOBAL']
const ROLES = ['', 'cruiser', 'operator', 'admin', 'super_admin']

// ── Component ─────────────────────────────────────────────────────────────────

export default function FeatureFlagsPage() {
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  const [flags, setFlags] = useState<FeatureFlag[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const [search, setSearch] = useState('')
  const [filterEnabled, setFilterEnabled] = useState<'all' | 'on' | 'off'>('all')
  const [sortField, setSortField] = useState<SortField>('key')
  const [sortDir, setSortDir] = useState<SortDir>('asc')

  // null = no modal open; string = key of flag being edited
  const [editKey, setEditKey] = useState<string | null>(null)
  const [draft, setDraft] = useState<EditDraft | null>(null)

  // ── Data fetch ──────────────────────────────────────────────────────────────

  const fetchFlags = useCallback(async () => {
    setLoading(true)
    setError(null)
    const { data, error: err } = await (supabase as any)
      .from('feature_flags')
      .select('*')
      .order('key', { ascending: true })

    if (err) {
      setError(err.message)
    } else {
      setFlags(data ?? [])
    }
    setLoading(false)
  }, [supabase])

  useEffect(() => { fetchFlags() }, [fetchFlags])

  // ── Inline toggle (enabled only) ────────────────────────────────────────────

  const handleToggle = async (flag: FeatureFlag) => {
    setSaving(flag.key)
    setError(null)
    const { error: err } = await (supabase as any)
      .from('feature_flags')
      .update({ enabled: !flag.enabled, updated_at: new Date().toISOString() })
      .eq('key', flag.key)

    if (err) {
      setError(err.message)
    } else {
      setFlags(prev =>
        prev.map(f => f.key === flag.key ? { ...f, enabled: !f.enabled } : f)
      )
      flash(`${flag.key} ${!flag.enabled ? 'enabled' : 'disabled'}`)
    }
    setSaving(null)
  }

  // ── Full edit ───────────────────────────────────────────────────────────────

  const openEdit = (flag: FeatureFlag) => {
    setDraft({
      key: flag.key,
      enabled: flag.enabled,
      rollout_percentage: flag.rollout_percentage,
      tier: flag.tier,
      region: flag.region,
      role: flag.role,
      description: flag.description,
    })
    setEditKey(flag.key)
  }

  const handleSaveEdit = async () => {
    if (!draft) return
    setSaving(draft.key)
    setError(null)

    const { error: err } = await (supabase as any)
      .from('feature_flags')
      .update({
        enabled: draft.enabled,
        rollout_percentage: draft.rollout_percentage,
        tier: draft.tier || null,
        region: draft.region || null,
        role: draft.role || null,
        description: draft.description || null,
        updated_at: new Date().toISOString(),
      })
      .eq('key', draft.key)

    if (err) {
      setError(err.message)
    } else {
      setFlags(prev =>
        prev.map(f =>
          f.key === draft.key
            ? { ...f, ...draft, updated_at: new Date().toISOString() }
            : f
        )
      )
      flash(`${draft.key} saved`)
      setEditKey(null)
      setDraft(null)
    }
    setSaving(null)
  }

  const closeEdit = () => { setEditKey(null); setDraft(null) }

  // ── Bulk toggle ─────────────────────────────────────────────────────────────

  const handleBulkToggle = async (enable: boolean) => {
    const keys = displayed.map(f => f.key)
    if (!keys.length) return
    setSaving('bulk')
    setError(null)

    const { error: err } = await (supabase as any)
      .from('feature_flags')
      .update({ enabled: enable, updated_at: new Date().toISOString() })
      .in('key', keys)

    if (err) {
      setError(err.message)
    } else {
      setFlags(prev =>
        prev.map(f => keys.includes(f.key) ? { ...f, enabled: enable } : f)
      )
      flash(`${keys.length} flags ${enable ? 'enabled' : 'disabled'}`)
    }
    setSaving(null)
  }

  // ── Helpers ─────────────────────────────────────────────────────────────────

  const flash = (msg: string) => {
    setSuccess(msg)
    setTimeout(() => setSuccess(null), 3000)
  }

  const toggleSort = (field: SortField) => {
    if (sortField === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortField(field); setSortDir('asc') }
  }

  const sortIcon = (field: SortField) =>
    sortField !== field ? '↕' : sortDir === 'asc' ? '↑' : '↓'

  // ── Derived display list ────────────────────────────────────────────────────

  const displayed = flags
    .filter(f => {
      if (search && !f.key.toLowerCase().includes(search.toLowerCase()) &&
          !(f.description ?? '').toLowerCase().includes(search.toLowerCase())) return false
      if (filterEnabled === 'on' && !f.enabled) return false
      if (filterEnabled === 'off' && f.enabled) return false
      return true
    })
    .sort((a, b) => {
      let av: string | number | boolean | null = a[sortField] ?? ''
      let bv: string | number | boolean | null = b[sortField] ?? ''
      if (typeof av === 'boolean') av = av ? 1 : 0
      if (typeof bv === 'boolean') bv = bv ? 1 : 0
      if (av < bv) return sortDir === 'asc' ? -1 : 1
      if (av > bv) return sortDir === 'asc' ? 1 : -1
      return 0
    })

  // ── Render ──────────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white p-6">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold tracking-tight text-white">Feature Flags</h1>
          <p className="text-sm text-gray-500 mt-1">
            {flags.length} flags · {flags.filter(f => f.enabled).length} active
          </p>
        </div>

        {/* Alerts */}
        {error && (
          <div className="mb-4 px-4 py-3 bg-red-900/40 border border-red-700 rounded-lg text-sm text-red-300">
            {error}
          </div>
        )}
        {success && (
          <div className="mb-4 px-4 py-3 bg-emerald-900/40 border border-emerald-700 rounded-lg text-sm text-emerald-300">
            {success}
          </div>
        )}

        {/* Toolbar */}
        <div className="flex flex-wrap gap-3 mb-6">
          <input
            type="text"
            placeholder="Search flags…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="flex-1 min-w-[200px] bg-[#141414] border border-white/10 rounded-lg px-4 py-2 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-white/30"
          />

          <select
            value={filterEnabled}
            onChange={e => setFilterEnabled(e.target.value as 'all' | 'on' | 'off')}
            className="bg-[#141414] border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-white/30"
          >
            <option value="all">All</option>
            <option value="on">Enabled</option>
            <option value="off">Disabled</option>
          </select>

          <button
            onClick={() => handleBulkToggle(true)}
            disabled={saving === 'bulk' || !displayed.length}
            className="px-4 py-2 bg-emerald-700 hover:bg-emerald-600 disabled:opacity-40 rounded-lg text-sm font-medium transition-colors"
          >
            Enable All ({displayed.length})
          </button>

          <button
            onClick={() => handleBulkToggle(false)}
            disabled={saving === 'bulk' || !displayed.length}
            className="px-4 py-2 bg-red-800 hover:bg-red-700 disabled:opacity-40 rounded-lg text-sm font-medium transition-colors"
          >
            Disable All ({displayed.length})
          </button>

          <button
            onClick={fetchFlags}
            disabled={loading}
            className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-sm transition-colors"
          >
            {loading ? '…' : '↺ Refresh'}
          </button>
        </div>

        {/* Table */}
        <div className="bg-[#111] border border-white/8 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/8 text-gray-500 text-xs uppercase tracking-wider">
                {(
                  [
                    ['key', 'Flag Key'],
                    ['enabled', 'Status'],
                    ['rollout_percentage', 'Rollout %'],
                  ] as [SortField, string][]
                ).map(([field, label]) => (
                  <th
                    key={field}
                    onClick={() => toggleSort(field)}
                    className="px-4 py-3 text-left cursor-pointer hover:text-white select-none"
                  >
                    {label} <span className="ml-1">{sortIcon(field)}</span>
                  </th>
                ))}
                <th className="px-4 py-3 text-left">Tier</th>
                <th className="px-4 py-3 text-left">Region</th>
                <th className="px-4 py-3 text-left">Role</th>
                <th
                  onClick={() => toggleSort('updated_at')}
                  className="px-4 py-3 text-left cursor-pointer hover:text-white select-none"
                >
                  Updated {sortIcon('updated_at')}
                </th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={9} className="px-4 py-12 text-center text-gray-600">
                    Loading…
                  </td>
                </tr>
              )}
              {!loading && !displayed.length && (
                <tr>
                  <td colSpan={9} className="px-4 py-12 text-center text-gray-600">
                    No flags match
                  </td>
                </tr>
              )}
              {!loading && displayed.map((flag, i) => (
                <tr
                  key={flag.key}
                  className={`border-b border-white/5 hover:bg-white/3 transition-colors ${i % 2 === 0 ? '' : 'bg-white/[0.015]'}`}
                >
                  {/* Key */}
                  <td className="px-4 py-3 font-mono text-xs text-white/80">
                    {flag.key}
                    {flag.description && (
                      <p className="text-gray-600 mt-0.5 font-sans text-[11px] truncate max-w-[220px]">
                        {flag.description}
                      </p>
                    )}
                  </td>

                  {/* Toggle */}
                  <td className="px-4 py-3">
                    <button
                      onClick={() => handleToggle(flag)}
                      disabled={saving === flag.key}
                      className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none disabled:opacity-50 ${flag.enabled ? 'bg-emerald-600' : 'bg-white/15'}`}
                    >
                      <span
                        className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${flag.enabled ? 'translate-x-4' : 'translate-x-1'}`}
                      />
                    </button>
                  </td>

                  {/* Rollout */}
                  <td className="px-4 py-3 text-gray-400">
                    {flag.rollout_percentage != null ? (
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1 bg-white/10 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-emerald-600 rounded-full"
                            style={{ width: `${flag.rollout_percentage}%` }}
                          />
                        </div>
                        <span className="text-xs">{flag.rollout_percentage}%</span>
                      </div>
                    ) : (
                      <span className="text-gray-700">—</span>
                    )}
                  </td>

                  {/* Tier */}
                  <td className="px-4 py-3">
                    {flag.tier
                      ? <span className="px-2 py-0.5 bg-white/5 border border-white/10 rounded text-xs text-gray-300">{flag.tier}</span>
                      : <span className="text-gray-700 text-xs">—</span>
                    }
                  </td>

                  {/* Region */}
                  <td className="px-4 py-3">
                    {flag.region
                      ? <span className="px-2 py-0.5 bg-blue-900/30 border border-blue-800/40 rounded text-xs text-blue-300">{flag.region}</span>
                      : <span className="text-gray-700 text-xs">—</span>
                    }
                  </td>

                  {/* Role */}
                  <td className="px-4 py-3">
                    {flag.role
                      ? <span className="px-2 py-0.5 bg-purple-900/30 border border-purple-800/40 rounded text-xs text-purple-300">{flag.role}</span>
                      : <span className="text-gray-700 text-xs">—</span>
                    }
                  </td>

                  {/* Updated */}
                  <td className="px-4 py-3 text-gray-600 text-xs whitespace-nowrap">
                    {new Date(flag.updated_at).toLocaleDateString('en-NG', {
                      day: '2-digit', month: 'short', year: '2-digit',
                    })}
                  </td>

                  {/* Edit */}
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => openEdit(flag)}
                      className="px-3 py-1 text-xs bg-white/5 hover:bg-white/10 border border-white/10 rounded transition-colors"
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Stats footer */}
        <div className="mt-4 flex gap-6 text-xs text-gray-600">
          <span>Showing {displayed.length} of {flags.length}</span>
          <span>{flags.filter(f => f.enabled && f.rollout_percentage != null && f.rollout_percentage < 100).length} partial rollouts</span>
          <span>{flags.filter(f => f.region).length} region-scoped</span>
          <span>{flags.filter(f => f.role).length} role-scoped</span>
        </div>
      </div>

      {/* ── Edit Modal ─────────────────────────────────────────────────────────── */}
      {editKey && draft && (
        <div
          className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={e => { if (e.target === e.currentTarget) closeEdit() }}
        >
          <div className="bg-[#141414] border border-white/10 rounded-2xl w-full max-w-lg p-6 space-y-5">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-base font-semibold text-white">Edit Flag</h2>
                <p className="text-xs font-mono text-gray-500 mt-0.5">{draft.key}</p>
              </div>
              <button onClick={closeEdit} className="text-gray-600 hover:text-white text-xl leading-none">×</button>
            </div>

            {/* Enabled */}
            <div className="flex items-center justify-between py-3 border-b border-white/8">
              <span className="text-sm text-gray-300">Enabled</span>
              <button
                onClick={() => setDraft(d => d ? { ...d, enabled: !d.enabled } : d)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${draft.enabled ? 'bg-emerald-600' : 'bg-white/15'}`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${draft.enabled ? 'translate-x-6' : 'translate-x-1'}`}
                />
              </button>
            </div>

            {/* Rollout */}
            <div>
              <label className="block text-xs text-gray-500 mb-2">Rollout Percentage</label>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={draft.rollout_percentage ?? 100}
                  onChange={e => setDraft(d => d ? { ...d, rollout_percentage: Number(e.target.value) } : d)}
                  className="flex-1 accent-emerald-500"
                />
                <span className="text-sm text-white w-10 text-right">{draft.rollout_percentage ?? 100}%</span>
                <button
                  onClick={() => setDraft(d => d ? { ...d, rollout_percentage: null } : d)}
                  className="text-xs text-gray-600 hover:text-gray-400"
                  title="Clear (full rollout)"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Tier / Region / Role */}
            {(
              [
                ['tier', 'Tier', TIERS],
                ['region', 'Region', REGIONS],
                ['role', 'Role', ROLES],
              ] as [keyof EditDraft, string, string[]][]
            ).map(([field, label, opts]) => (
              <div key={field}>
                <label className="block text-xs text-gray-500 mb-1">{label}</label>
                <select
                  value={(draft[field] as string) ?? ''}
                  onChange={e => setDraft(d => d ? { ...d, [field]: e.target.value || null } : d)}
                  className="w-full bg-[#1a1a1a] border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-white/30"
                >
                  {opts.map(o => (
                    <option key={o} value={o}>{o || '— any —'}</option>
                  ))}
                </select>
              </div>
            ))}

            {/* Description */}
            <div>
              <label className="block text-xs text-gray-500 mb-1">Description</label>
              <textarea
                rows={2}
                value={draft.description ?? ''}
                onChange={e => setDraft(d => d ? { ...d, description: e.target.value || null } : d)}
                className="w-full bg-[#1a1a1a] border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-700 focus:outline-none focus:border-white/30 resize-none"
              />
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-2">
              <button
                onClick={closeEdit}
                className="flex-1 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-sm transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveEdit}
                disabled={saving === draft.key}
                className="flex-1 py-2.5 bg-white text-black font-semibold rounded-lg text-sm hover:bg-white/90 disabled:opacity-50 transition-colors"
              >
                {saving === draft.key ? 'Saving…' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}