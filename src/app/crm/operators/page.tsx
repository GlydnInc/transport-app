// src/app/crm/operators/page.tsx
'use client'

import { useEffect, useState, useCallback } from 'react'
import { createBrowserClient } from '@supabase/ssr'

interface Operator {
  id: string
  full_name: string | null
  phone_number: string | null
  cid: string | null
  oid: string | null
  kyc_status: string | null
  driver_rating: number | null
  wallet_balance_pence: number | null
  total_rides: number | null
  total_spent_pence: number | null
  is_active: boolean
  role: string | null
  region_code: string | null
  loyalty_tier: string | null
  loyalty_points: number | null
  created_at: string
}

interface CruiseSummary {
  operator_id: string
  count: number
  last_cruise: string | null
  total_earned_pence: number
}

type FilterKYC = 'ALL' | 'UNVERIFIED' | 'PENDING' | 'VERIFIED' | 'REJECTED' | 'SUSPENDED'
type FilterActive = 'all' | 'active' | 'inactive'
type SortField = 'full_name' | 'driver_rating' | 'total_rides' | 'wallet_balance_pence' | 'created_at'
type SortDir = 'asc' | 'desc'

const KYC_COLOURS: Record<string, string> = {
  VERIFIED:   'text-emerald-400 bg-emerald-900/30 border-emerald-800/40',
  PENDING:    'text-sky-400 bg-sky-900/30 border-sky-800/40',
  UNVERIFIED: 'text-slate-400 bg-white/5 border-white/10',
  REJECTED:   'text-red-400 bg-red-900/30 border-red-800/40',
  SUSPENDED:  'text-rose-400 bg-rose-900/30 border-rose-800/40',
}

const ratingColor = (r: number | null) =>
  r == null ? 'text-slate-600'
  : r >= 4.5 ? 'text-emerald-400'
  : r >= 3.5 ? 'text-sky-400'
  : 'text-red-400'

// _pence columns: divide by 100 for display, prefix ₦
const fmtPence = (n: number | null) =>
  n == null ? '—' : `₦${(n / 100).toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

const PAGE_SIZE = 50

export default function OperatorsCRMPage() {
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  const [operators, setOperators]           = useState<Operator[]>([])
  const [cruiseSummaries, setCruiseSummaries] = useState<Record<string, CruiseSummary>>({})
  const [loading, setLoading]               = useState(true)
  const [error, setError]                   = useState<string | null>(null)
  const [success, setSuccess]               = useState<string | null>(null)
  const [search, setSearch]                 = useState('')
  const [filterKYC, setFilterKYC]           = useState<FilterKYC>('ALL')
  const [filterActive, setFilterActive]     = useState<FilterActive>('all')
  const [sortField, setSortField]           = useState<SortField>('created_at')
  const [sortDir, setSortDir]               = useState<SortDir>('desc')
  const [page, setPage]                     = useState(0)
  const [selected, setSelected]             = useState<Operator | null>(null)

  const fetchOperators = useCallback(async () => {
    setLoading(true)
    setError(null)

    let q = (supabase as any)
      .from('profiles')
      .select([
        'id','full_name','phone_number','cid','oid',
        'kyc_status','driver_rating','wallet_balance_pence',
        'total_rides','total_spent_pence','is_active','role',
        'region_code','loyalty_tier','loyalty_points','created_at'
      ].join(','))
      .eq('is_driver', true)

    if (filterKYC !== 'ALL')       q = q.eq('kyc_status', filterKYC)
    if (filterActive === 'active')  q = q.eq('is_active', true)
    if (filterActive === 'inactive') q = q.eq('is_active', false)
    if (search) q = q.or(
      `full_name.ilike.%${search}%,phone_number.ilike.%${search}%,cid.ilike.%${search}%,oid.ilike.%${search}%`
    )

    q = q
      .order(sortField, { ascending: sortDir === 'asc' })
      .range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE - 1)

    const { data, error: err } = await q
    if (err) { setError(err.message); setLoading(false); return }

    setOperators(data ?? [])

    // Aggregate completed cruise earnings per operator from live bookings
    if (data?.length) {
      const ids = (data as Operator[]).map(o => o.id)
      const { data: bdata } = await (supabase as any)
        .from('bookings')
        .select('operator_id,created_at,total_fare_pence')
        .in('operator_id', ids)
        .eq('status', 'COMPLETED')
        .order('created_at', { ascending: false })

      if (bdata) {
        const map: Record<string, CruiseSummary> = {}
        for (const b of bdata) {
          if (!b.operator_id) continue
          if (!map[b.operator_id]) {
            map[b.operator_id] = {
              operator_id: b.operator_id,
              count: 0,
              last_cruise: b.created_at,
              total_earned_pence: 0,
            }
          }
          map[b.operator_id].count++
          map[b.operator_id].total_earned_pence += b.total_fare_pence ?? 0
        }
        setCruiseSummaries(map)
      }
    }

    setLoading(false)
  }, [supabase, filterKYC, filterActive, search, sortField, sortDir, page])

  useEffect(() => { fetchOperators() }, [fetchOperators])

  const flash = (msg: string) => {
    setSuccess(msg)
    setTimeout(() => setSuccess(null), 3000)
  }

  const handleToggleActive = async (o: Operator) => {
    const next = !o.is_active
    const { error: err } = await (supabase as any)
      .from('profiles')
      .update({ is_active: next, updated_at: new Date().toISOString() })
      .eq('id', o.id)
    if (err) { setError(err.message); return }
    setOperators(prev => prev.map(x => x.id === o.id ? { ...x, is_active: next } : x))
    if (selected?.id === o.id) setSelected(s => s ? { ...s, is_active: next } : s)
    flash(`${o.full_name ?? o.id} ${next ? 'activated' : 'deactivated'}`)
  }

  const handleKYCUpdate = async (id: string, status: string) => {
    const { error: err } = await (supabase as any)
      .from('profiles')
      .update({
        kyc_status: status,
        kyc_verified_at: status === 'VERIFIED' ? new Date().toISOString() : null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
    if (err) { setError(err.message); return }
    setOperators(prev => prev.map(x => x.id === id ? { ...x, kyc_status: status } : x))
    if (selected?.id === id) setSelected(s => s ? { ...s, kyc_status: status } : s)
    flash(`KYC updated → ${status}`)
  }

  const toggleSort = (f: SortField) => {
    if (sortField === f) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortField(f); setSortDir('asc') }
    setPage(0)
  }

  const si = (f: SortField) => sortField !== f ? '↕' : sortDir === 'asc' ? '↑' : '↓'

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-100 p-6">
      <div className="max-w-[1400px] mx-auto">

        <div className="mb-8">
          <h1 className="text-2xl font-bold tracking-tight text-slate-100">Operators</h1>
          <p className="text-sm text-slate-500 mt-1">
            CRM — all registered Operators · {operators.length} shown
          </p>
        </div>

        {error   && <div className="mb-4 px-4 py-3 bg-red-900/40 border border-red-700 rounded-lg text-sm text-red-300">{error}</div>}
        {success && <div className="mb-4 px-4 py-3 bg-emerald-900/40 border border-emerald-700 rounded-lg text-sm text-emerald-300">{success}</div>}

        {/* ── Toolbar ── */}
        <div className="flex flex-wrap gap-3 mb-6">
          <input
            type="text"
            placeholder="Search name · phone · CID · OID…"
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(0) }}
            className="flex-1 min-w-[220px] bg-[#1e293b] border border-[#334155] rounded-lg px-4 py-2 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-slate-500"
          />

          <div className="flex gap-1 bg-[#1e293b] border border-[#334155] rounded-lg p-1">
            {(['ALL','UNVERIFIED','PENDING','VERIFIED','REJECTED','SUSPENDED'] as FilterKYC[]).map(k => (
              <button
                key={k}
                onClick={() => { setFilterKYC(k); setPage(0) }}
                className={`px-3 py-1 rounded text-[11px] font-medium transition-colors
                  ${filterKYC === k ? 'bg-slate-100 text-slate-900' : 'text-slate-500 hover:text-slate-100'}`}
              >
                {k === 'ALL' ? 'All KYC' : k}
              </button>
            ))}
          </div>

          <select
            value={filterActive}
            onChange={e => { setFilterActive(e.target.value as FilterActive); setPage(0) }}
            className="bg-[#1e293b] border border-[#334155] rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>

          <button
            onClick={fetchOperators}
            disabled={loading}
            className="px-4 py-2 bg-[#1e293b] hover:bg-slate-700 border border-[#334155] rounded-lg text-sm transition-colors text-slate-300 disabled:opacity-40"
          >
            {loading ? '…' : '↺ Refresh'}
          </button>
        </div>

        <div className="flex gap-6">

          {/* ── Operators Table ── */}
          <div className={`flex-1 bg-[#1e293b] border border-[#334155] rounded-xl overflow-hidden ${selected ? 'max-w-[calc(100%-380px)]' : ''}`}>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-[#334155] text-slate-500 uppercase tracking-wider text-[10px]">
                    <th onClick={() => toggleSort('full_name')} className="px-4 py-3 text-left cursor-pointer hover:text-slate-100 select-none whitespace-nowrap">
                      Operator {si('full_name')}
                    </th>
                    <th className="px-4 py-3 text-left">KYC</th>
                    <th onClick={() => toggleSort('driver_rating')} className="px-4 py-3 text-left cursor-pointer hover:text-slate-100 select-none whitespace-nowrap">
                      Rating {si('driver_rating')}
                    </th>
                    <th onClick={() => toggleSort('total_rides')} className="px-4 py-3 text-left cursor-pointer hover:text-slate-100 select-none whitespace-nowrap">
                      Cruises {si('total_rides')}
                    </th>
                    <th className="px-4 py-3 text-left whitespace-nowrap">Earned (live)</th>
                    <th onClick={() => toggleSort('wallet_balance_pence')} className="px-4 py-3 text-left cursor-pointer hover:text-slate-100 select-none whitespace-nowrap">
                      Wallet {si('wallet_balance_pence')}
                    </th>
                    <th className="px-4 py-3 text-left">Active</th>
                    <th onClick={() => toggleSort('created_at')} className="px-4 py-3 text-left cursor-pointer hover:text-slate-100 select-none whitespace-nowrap">
                      Joined {si('created_at')}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {loading && (
                    <tr><td colSpan={8} className="px-4 py-16 text-center text-slate-600">Loading Operators…</td></tr>
                  )}
                  {!loading && !operators.length && (
                    <tr><td colSpan={8} className="px-4 py-16 text-center text-slate-600">No Operators found</td></tr>
                  )}
                  {!loading && operators.map((o, i) => {
                    const summary = cruiseSummaries[o.id]
                    return (
                      <tr
                        key={o.id}
                        onClick={() => setSelected(s => s?.id === o.id ? null : o)}
                        className={`border-b border-[#334155]/50 cursor-pointer transition-colors
                          ${selected?.id === o.id
                            ? 'bg-[#334155]/40'
                            : i % 2 === 0
                              ? 'hover:bg-[#334155]/20'
                              : 'bg-[#1e293b]/60 hover:bg-[#334155]/20'
                          }`}
                      >
                        <td className="px-4 py-3">
                          <p className="text-slate-100 font-medium">{o.full_name ?? '—'}</p>
                          <p className="text-slate-600 mt-0.5 font-mono text-[10px]">
                            {o.oid ?? o.cid ?? o.phone_number ?? o.id.slice(0, 8)}
                          </p>
                          {o.region_code && (
                            <p className="text-[#38bdf8] mt-0.5 text-[10px]">{o.region_code}</p>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-0.5 border rounded text-[10px] font-medium ${KYC_COLOURS[o.kyc_status ?? ''] ?? 'text-slate-600 bg-white/5 border-white/10'}`}>
                            {o.kyc_status ?? '—'}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`font-bold text-sm ${ratingColor(o.driver_rating)}`}>
                            {o.driver_rating?.toFixed(1) ?? '—'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-slate-300">
                          {/* live count from bookings aggregation takes precedence over stale profile counter */}
                          {summary?.count ?? o.total_rides ?? '—'}
                        </td>
                        <td className="px-4 py-3 text-slate-300">
                          {summary ? fmtPence(summary.total_earned_pence) : '—'}
                        </td>
                        <td className="px-4 py-3 text-slate-300">
                          {fmtPence(o.wallet_balance_pence)}
                        </td>
                        <td className="px-4 py-3">
                          <button
                            onClick={e => { e.stopPropagation(); handleToggleActive(o) }}
                            className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${o.is_active ? 'bg-emerald-600' : 'bg-slate-700'}`}
                          >
                            <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${o.is_active ? 'translate-x-4' : 'translate-x-1'}`} />
                          </button>
                        </td>
                        <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                          {new Date(o.created_at).toLocaleDateString('en-NG', { day: '2-digit', month: 'short', year: '2-digit' })}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-between px-4 py-3 border-t border-[#334155] text-xs text-slate-600">
              <span>Page {page + 1} · {operators.length} shown</span>
              <div className="flex gap-2">
                <button
                  disabled={page === 0}
                  onClick={() => setPage(p => p - 1)}
                  className="px-3 py-1 bg-[#0f172a] border border-[#334155] rounded disabled:opacity-30 hover:bg-slate-700 transition-colors text-slate-400"
                >
                  ← Prev
                </button>
                <button
                  disabled={operators.length < PAGE_SIZE}
                  onClick={() => setPage(p => p + 1)}
                  className="px-3 py-1 bg-[#0f172a] border border-[#334155] rounded disabled:opacity-30 hover:bg-slate-700 transition-colors text-slate-400"
                >
                  Next →
                </button>
              </div>
            </div>
          </div>

          {/* ── Detail Panel ── */}
          {selected && (() => {
            const summary = cruiseSummaries[selected.id]
            return (
              <div className="w-[360px] shrink-0 bg-[#1e293b] border border-[#334155] rounded-xl p-5 space-y-5 self-start sticky top-6 max-h-[90vh] overflow-y-auto">

                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="text-base font-semibold text-slate-100">{selected.full_name ?? '—'}</h2>
                    <p className="text-[10px] text-slate-600 mt-0.5 font-mono">{selected.oid ?? selected.cid ?? selected.id}</p>
                  </div>
                  <button onClick={() => setSelected(null)} className="text-slate-600 hover:text-slate-100 text-xl leading-none">×</button>
                </div>

                {/* KYC Control */}
                <div>
                  <p className="text-[10px] text-slate-600 uppercase tracking-wider mb-2">KYC Status</p>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['UNVERIFIED','PENDING','VERIFIED','REJECTED','SUSPENDED'] as const).map(s => (
                      <button
                        key={s}
                        onClick={() => handleKYCUpdate(selected.id, s)}
                        className={`py-1.5 rounded text-[10px] font-medium border transition-colors
                          ${selected.kyc_status === s
                            ? KYC_COLOURS[s] + ' font-bold'
                            : 'text-slate-600 border-[#334155] hover:text-slate-100 hover:border-slate-500'
                          }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Detail rows */}
                {([
                  ['Phone',            selected.phone_number],
                  ['OID',              selected.oid],
                  ['CID',              selected.cid],
                  ['Region',           selected.region_code],
                  ['Role',             selected.role],
                  ['Rating',           selected.driver_rating?.toFixed(2)],
                  ['Loyalty Tier',     selected.loyalty_tier],
                  ['Loyalty Points',   selected.loyalty_points?.toLocaleString()],
                  ['Wallet Balance',   fmtPence(selected.wallet_balance_pence)],
                  ['Completed Cruises', (summary?.count ?? selected.total_rides)?.toString()],
                  ['Last Cruise',      summary?.last_cruise
                    ? new Date(summary.last_cruise).toLocaleDateString('en-NG', { dateStyle: 'medium' })
                    : null],
                  ['Total Earned (live)', summary ? fmtPence(summary.total_earned_pence) : null],
                  ['Joined',           new Date(selected.created_at).toLocaleDateString('en-NG', { dateStyle: 'medium' })],
                ] as [string, string | null | undefined][]).map(([label, val]) => (
                  <div key={label} className="flex justify-between items-center py-2 border-b border-[#334155]/50 last:border-0">
                    <span className="text-xs text-slate-600">{label}</span>
                    <span className="text-xs text-slate-300 text-right max-w-[200px] truncate">{val ?? '—'}</span>
                  </div>
                ))}

                {/* Active toggle */}
                <div className="flex items-center justify-between pt-2 border-t border-[#334155]">
                  <span className="text-xs text-slate-400">Account Active</span>
                  <button
                    onClick={() => handleToggleActive(selected)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${selected.is_active ? 'bg-emerald-600' : 'bg-slate-700'}`}
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${selected.is_active ? 'translate-x-6' : 'translate-x-1'}`} />
                  </button>
                </div>

              </div>
            )
          })()}

        </div>
      </div>
    </div>
  )
}