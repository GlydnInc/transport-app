'use client'

import { useEffect, useState, useCallback } from 'react'
import { createBrowserClient } from '@supabase/ssr'

// ── Types ─────────────────────────────────────────────────────────────────────

interface SurgeRule {
  id: string
  category: string
  rule_name: string
  cabin_class: string | null
  min_hours_before: number | null
  max_hours_before: number | null
  capacity_threshold: number | null
  multiplier: number
  surge_cap: number | null
  early_bird_discount_pct: number | null
  freeze_threshold_days: number | null
  is_active: boolean
  created_at: string
  updated_at: string
}

type DraftRule = Omit<SurgeRule, 'id' | 'created_at' | 'updated_at'>

// ── Constants ─────────────────────────────────────────────────────────────────

const CATEGORIES = ['SHARE', 'CHARTER', 'EXPRESS', 'EXECUTIVE', 'TRAVEL']

const EMPTY_DRAFT: DraftRule = {
  category: 'SHARE',
  rule_name: '',
  cabin_class: null,
  min_hours_before: null,
  max_hours_before: null,
  capacity_threshold: null,
  multiplier: 1.0,
  surge_cap: null,
  early_bird_discount_pct: null,
  freeze_threshold_days: null,
  is_active: true,
}

// ── Component ─────────────────────────────────────────────────────────────────

export default function SurgePricingPage() {
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  const [rules, setRules] = useState<SurgeRule[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const [filterCategory, setFilterCategory] = useState<string>('ALL')
  const [filterActive, setFilterActive] = useState<'all' | 'on' | 'off'>('all')

  // null = closed; 'new' = create; string id = edit
  const [modalMode, setModalMode] = useState<null | 'new' | string>(null)
  const [draft, setDraft] = useState<DraftRule>(EMPTY_DRAFT)

  // ── Fetch ───────────────────────────────────────────────────────────────────

  const fetchRules = useCallback(async () => {
    setLoading(true)
    setError(null)
    const { data, error: err } = await (supabase as any)
      .from('surge_rules')
      .select('*')
      .order('category', { ascending: true })
      .order('rule_name', { ascending: true })

    if (err) setError(err.message)
    else setRules(data ?? [])
    setLoading(false)
  }, [supabase])

  useEffect(() => { fetchRules() }, [fetchRules])

  // ── Inline active toggle ────────────────────────────────────────────────────

  const handleToggleActive = async (rule: SurgeRule) => {
    const { error: err } = await (supabase as any)
      .from('surge_rules')
      .update({ is_active: !rule.is_active, updated_at: new Date().toISOString() })
      .eq('id', rule.id)

    if (err) { setError(err.message); return }
    setRules(prev => prev.map(r => r.id === rule.id ? { ...r, is_active: !r.is_active } : r))
  }

  // ── Save (create or update) ─────────────────────────────────────────────────

  const handleSave = async () => {
    if (!draft.rule_name.trim()) { setError('Rule name required'); return }
    setSaving(true)
    setError(null)

    const payload = {
      ...draft,
      cabin_class: draft.cabin_class || null,
      updated_at: new Date().toISOString(),
    }

    let err: { message: string } | null = null

    if (modalMode === 'new') {
      const res = await (supabase as any).from('surge_rules').insert(payload)
      err = res.error
    } else {
      const res = await (supabase as any)
        .from('surge_rules')
        .update(payload)
        .eq('id', modalMode)
      err = res.error
    }

    if (err) {
      setError(err.message)
    } else {
      flash(modalMode === 'new' ? 'Rule created' : 'Rule updated')
      closeModal()
      await fetchRules()
    }
    setSaving(false)
  }

  // ── Delete ──────────────────────────────────────────────────────────────────

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete "${name}"?`)) return
    const { error: err } = await (supabase as any)
      .from('surge_rules')
      .delete()
      .eq('id', id)

    if (err) { setError(err.message); return }
    setRules(prev => prev.filter(r => r.id !== id))
    flash('Rule deleted')
  }

  // ── Modal helpers ───────────────────────────────────────────────────────────

  const openNew = () => {
    setDraft(EMPTY_DRAFT)
    setModalMode('new')
  }

  const openEdit = (rule: SurgeRule) => {
    setDraft({
      category: rule.category,
      rule_name: rule.rule_name,
      cabin_class: rule.cabin_class,
      min_hours_before: rule.min_hours_before,
      max_hours_before: rule.max_hours_before,
      capacity_threshold: rule.capacity_threshold,
      multiplier: rule.multiplier,
      surge_cap: rule.surge_cap,
      early_bird_discount_pct: rule.early_bird_discount_pct,
      freeze_threshold_days: rule.freeze_threshold_days,
      is_active: rule.is_active,
    })
    setModalMode(rule.id)
  }

  const closeModal = () => { setModalMode(null); setDraft(EMPTY_DRAFT) }

  const flash = (msg: string) => {
    setSuccess(msg)
    setTimeout(() => setSuccess(null), 3000)
  }

  const num = (v: number | null) => v == null ? '' : String(v)
  const setNum = (field: keyof DraftRule, v: string) =>
    setDraft(d => ({ ...d, [field]: v === '' ? null : Number(v) }))

  // ── Derived ─────────────────────────────────────────────────────────────────

  const displayed = rules.filter(r => {
    if (filterCategory !== 'ALL' && r.category !== filterCategory) return false
    if (filterActive === 'on' && !r.is_active) return false
    if (filterActive === 'off' && r.is_active) return false
    return true
  })

  const multiplierColor = (m: number) =>
    m >= 2.0 ? 'text-red-400' : m >= 1.5 ? 'text-amber-400' : m <= 0.9 ? 'text-blue-400' : 'text-emerald-400'

  // ── Render ──────────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white p-6">
      <div className="max-w-7xl mx-auto">

        <div className="flex items-start justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Surge Pricing</h1>
            <p className="text-sm text-gray-500 mt-1">
              {rules.length} rules · {rules.filter(r => r.is_active).length} active
            </p>
          </div>
          <button
            onClick={openNew}
            className="px-4 py-2 bg-white text-black text-sm font-semibold rounded-lg hover:bg-white/90 transition-colors"
          >
            + New Rule
          </button>
        </div>

        {error && (
          <div className="mb-4 px-4 py-3 bg-red-900/40 border border-red-700 rounded-lg text-sm text-red-300">{error}</div>
        )}
        {success && (
          <div className="mb-4 px-4 py-3 bg-emerald-900/40 border border-emerald-700 rounded-lg text-sm text-emerald-300">{success}</div>
        )}

        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-6">
          <div className="flex gap-1 bg-[#141414] border border-white/10 rounded-lg p-1">
            {['ALL', ...CATEGORIES].map(cat => (
              <button
                key={cat}
                onClick={() => setFilterCategory(cat)}
                className={`px-3 py-1 rounded text-xs font-medium transition-colors ${filterCategory === cat ? 'bg-white text-black' : 'text-gray-500 hover:text-white'}`}
              >
                {cat}
              </button>
            ))}
          </div>

          <select
            value={filterActive}
            onChange={e => setFilterActive(e.target.value as 'all' | 'on' | 'off')}
            className="bg-[#141414] border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none"
          >
            <option value="all">All</option>
            <option value="on">Active</option>
            <option value="off">Inactive</option>
          </select>

          <button
            onClick={fetchRules}
            disabled={loading}
            className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-sm transition-colors"
          >
            {loading ? '…' : '↺'}
          </button>
        </div>

        {/* Table */}
        <div className="bg-[#111] border border-white/8 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/8 text-gray-500 text-xs uppercase tracking-wider">
                <th className="px-4 py-3 text-left">Rule</th>
                <th className="px-4 py-3 text-left">Category</th>
                <th className="px-4 py-3 text-left">Window (hrs)</th>
                <th className="px-4 py-3 text-left">Capacity %</th>
                <th className="px-4 py-3 text-left">Multiplier</th>
                <th className="px-4 py-3 text-left">Cap</th>
                <th className="px-4 py-3 text-left">Early Bird %</th>
                <th className="px-4 py-3 text-left">Freeze Days</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr><td colSpan={10} className="px-4 py-12 text-center text-gray-600">Loading…</td></tr>
              )}
              {!loading && !displayed.length && (
                <tr><td colSpan={10} className="px-4 py-12 text-center text-gray-600">No rules found</td></tr>
              )}
              {!loading && displayed.map((rule, i) => (
                <tr key={rule.id} className={`border-b border-white/5 hover:bg-white/3 transition-colors ${i % 2 === 0 ? '' : 'bg-white/[0.015]'}`}>
                  <td className="px-4 py-3">
                    <p className="text-white/90 font-medium text-xs">{rule.rule_name}</p>
                    {rule.cabin_class && <p className="text-gray-600 text-[11px] mt-0.5">{rule.cabin_class}</p>}
                  </td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-0.5 bg-white/5 border border-white/10 rounded text-xs text-gray-300">{rule.category}</span>
                  </td>
                  <td className="px-4 py-3 text-gray-400 text-xs">
                    {rule.min_hours_before != null || rule.max_hours_before != null
                      ? `${rule.min_hours_before ?? '0'}–${rule.max_hours_before ?? '∞'}`
                      : <span className="text-gray-700">—</span>}
                  </td>
                  <td className="px-4 py-3 text-gray-400 text-xs">
                    {rule.capacity_threshold != null
                      ? `≥${rule.capacity_threshold}%`
                      : <span className="text-gray-700">—</span>}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`font-mono font-bold text-sm ${multiplierColor(rule.multiplier)}`}>
                      ×{rule.multiplier.toFixed(2)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-400 text-xs">
                    {rule.surge_cap != null ? `×${rule.surge_cap.toFixed(2)}` : <span className="text-gray-700">—</span>}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {rule.early_bird_discount_pct != null
                      ? <span className="text-blue-400">{rule.early_bird_discount_pct}%</span>
                      : <span className="text-gray-700">—</span>}
                  </td>
                  <td className="px-4 py-3 text-gray-400 text-xs">
                    {rule.freeze_threshold_days != null ? `${rule.freeze_threshold_days}d` : <span className="text-gray-700">—</span>}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => handleToggleActive(rule)}
                      className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${rule.is_active ? 'bg-emerald-600' : 'bg-white/15'}`}
                    >
                      <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${rule.is_active ? 'translate-x-4' : 'translate-x-1'}`} />
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex gap-2 justify-end">
                      <button
                        onClick={() => openEdit(rule)}
                        className="px-3 py-1 text-xs bg-white/5 hover:bg-white/10 border border-white/10 rounded transition-colors"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(rule.id, rule.rule_name)}
                        className="px-3 py-1 text-xs bg-red-900/20 hover:bg-red-900/40 border border-red-800/40 text-red-400 rounded transition-colors"
                      >
                        Del
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-4 text-xs text-gray-600">
          Showing {displayed.length} of {rules.length} rules
        </div>
      </div>

      {/* ── Modal ──────────────────────────────────────────────────────────────── */}
      {modalMode !== null && (
        <div
          className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={e => { if (e.target === e.currentTarget) closeModal() }}
        >
          <div className="bg-[#141414] border border-white/10 rounded-2xl w-full max-w-lg p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold">{modalMode === 'new' ? 'New Surge Rule' : 'Edit Rule'}</h2>
              <button onClick={closeModal} className="text-gray-600 hover:text-white text-xl leading-none">×</button>
            </div>

            {error && <p className="text-xs text-red-400">{error}</p>}

            {/* Rule name */}
            <div>
              <label className="block text-xs text-gray-500 mb-1">Rule Name *</label>
              <input
                type="text"
                value={draft.rule_name}
                onChange={e => setDraft(d => ({ ...d, rule_name: e.target.value }))}
                className="w-full bg-[#1a1a1a] border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-white/30"
                placeholder="e.g. Peak Hour Surge"
              />
            </div>

            {/* Category */}
            <div>
              <label className="block text-xs text-gray-500 mb-1">Category</label>
              <select
                value={draft.category}
                onChange={e => setDraft(d => ({ ...d, category: e.target.value }))}
                className="w-full bg-[#1a1a1a] border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none"
              >
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            {/* Cabin class */}
            <div>
              <label className="block text-xs text-gray-500 mb-1">Cabin Class</label>
              <input
                type="text"
                value={draft.cabin_class ?? ''}
                onChange={e => setDraft(d => ({ ...d, cabin_class: e.target.value || null }))}
                className="w-full bg-[#1a1a1a] border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-white/30"
                placeholder="Optional"
              />
            </div>

            {/* Hours window */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-gray-500 mb-1">Min Hours Before</label>
                <input
                  type="number"
                  min={0}
                  value={num(draft.min_hours_before)}
                  onChange={e => setNum('min_hours_before', e.target.value)}
                  className="w-full bg-[#1a1a1a] border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Max Hours Before</label>
                <input
                  type="number"
                  min={0}
                  value={num(draft.max_hours_before)}
                  onChange={e => setNum('max_hours_before', e.target.value)}
                  className="w-full bg-[#1a1a1a] border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none"
                />
              </div>
            </div>

            {/* Capacity threshold */}
            <div>
              <label className="block text-xs text-gray-500 mb-1">Capacity Threshold (%)</label>
              <input
                type="number"
                min={0}
                max={100}
                value={num(draft.capacity_threshold)}
                onChange={e => setNum('capacity_threshold', e.target.value)}
                className="w-full bg-[#1a1a1a] border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none"
                placeholder="e.g. 80 → triggers when ≥80% full"
              />
            </div>

            {/* Multiplier */}
            <div>
              <label className="block text-xs text-gray-500 mb-2">
                Multiplier: <span className={`font-bold ${multiplierColor(draft.multiplier)}`}>×{draft.multiplier.toFixed(2)}</span>
              </label>
              <input
                type="range"
                min={0.5}
                max={5.0}
                step={0.05}
                value={draft.multiplier}
                onChange={e => setDraft(d => ({ ...d, multiplier: Number(e.target.value) }))}
                className="w-full accent-emerald-500"
              />
              <div className="flex justify-between text-[10px] text-gray-700 mt-1">
                <span>×0.50</span><span>×1.00</span><span>×2.50</span><span>×5.00</span>
              </div>
            </div>

            {/* Surge cap */}
            <div>
              <label className="block text-xs text-gray-500 mb-1">Surge Cap (max multiplier)</label>
              <input
                type="number"
                min={1}
                step={0.1}
                value={num(draft.surge_cap)}
                onChange={e => setNum('surge_cap', e.target.value)}
                className="w-full bg-[#1a1a1a] border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none"
                placeholder="e.g. 3.0"
              />
            </div>

            {/* Early bird */}
            <div>
              <label className="block text-xs text-gray-500 mb-1">Early Bird Discount %</label>
              <input
                type="number"
                min={0}
                max={100}
                value={num(draft.early_bird_discount_pct)}
                onChange={e => setNum('early_bird_discount_pct', e.target.value)}
                className="w-full bg-[#1a1a1a] border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none"
                placeholder="e.g. 10"
              />
            </div>

            {/* Freeze days */}
            <div>
              <label className="block text-xs text-gray-500 mb-1">Price Freeze Threshold (days)</label>
              <input
                type="number"
                min={0}
                value={num(draft.freeze_threshold_days)}
                onChange={e => setNum('freeze_threshold_days', e.target.value)}
                className="w-full bg-[#1a1a1a] border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none"
                placeholder="e.g. 7"
              />
            </div>

            {/* Active */}
            <div className="flex items-center justify-between py-2 border-t border-white/8">
              <span className="text-sm text-gray-300">Active</span>
              <button
                onClick={() => setDraft(d => ({ ...d, is_active: !d.is_active }))}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${draft.is_active ? 'bg-emerald-600' : 'bg-white/15'}`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${draft.is_active ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={closeModal}
                className="flex-1 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-sm transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex-1 py-2.5 bg-white text-black font-semibold rounded-lg text-sm hover:bg-white/90 disabled:opacity-50 transition-colors"
              >
                {saving ? 'Saving…' : modalMode === 'new' ? 'Create' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}