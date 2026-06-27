// src/app/crm/cruisers/page.tsx
// Option-B design system applied. CF-13 string fix applied.
// No amber/orange/yellow. No banned backgrounds.
'use client'

import { useEffect, useState, useCallback } from 'react'
import { createBrowserClient } from '@supabase/ssr'

interface Cruiser {
  id: string
  full_name: string | null
  phone_number: string | null
  cid: string | null
  clique_handle: string | null
  kyc_status: string | null
  loyalty_tier: string | null
  loyalty_points: number | null
  wallet_balance_pence: number | null
  escrow_balance_pence: number | null
  total_rides: number | null
  total_spent_pence: number | null
  is_active: boolean
  role: string | null
  region_code: string | null
  preferred_language: string | null
  clique_tier: string | null
  cliqque_group_count: number | null
  created_at: string
}

interface BookingSummary {
  cruiser_id: string
  count: number
  last_booking: string | null
}

type FilterKYC = 'ALL' | 'UNVERIFIED' | 'PENDING' | 'VERIFIED' | 'REJECTED' | 'SUSPENDED'
type FilterActive = 'all' | 'active' | 'inactive'
type SortField = 'full_name' | 'total_rides' | 'wallet_balance_pence' | 'created_at' | 'loyalty_points' | 'total_spent_pence'
type SortDir = 'asc' | 'desc'

// Option-B: sky/blue/emerald/red family only. No amber/orange/yellow.
const KYC_COLOURS: Record<string, string> = {
  VERIFIED:   'text-emerald-400 bg-emerald-900/20 border-emerald-600/40',
  PENDING:    'text-sky-400 bg-sky-900/20 border-sky-600/40',
  UNVERIFIED: 'text-slate-400 bg-slate-700/20 border-slate-600/40',
  REJECTED:   'text-red-400 bg-red-900/20 border-red-600/40',
  SUSPENDED:  'text-rose-400 bg-rose-900/20 border-rose-600/40',
}

const LOYALTY_COLOURS: Record<string, string> = {
  BRONZE:   'text-slate-400',
  SILVER:   'text-slate-300',
  GOLD:     'text-sky-400',
  PLATINUM: 'text-blue-300',
}

// NOTE: division by 100 converts kobo -> naira (kobo is the canonical Nigerian subunit;
// column names retain legacy "_pence" naming but store kobo values)
const fmt = (n: number | null, div = 100) =>
  n == null ? '—' : `₦${(n / div).toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

export default function CruisersCRMPage() {
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  const [cruisers, setCruisers] = useState<Cruiser[]>([])
  const [bookingSummaries, setBookingSummaries] = useState<Record<string, BookingSummary>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const [search, setSearch] = useState('')
  const [filterKYC, setFilterKYC] = useState<FilterKYC>('ALL')
  const [filterActive, setFilterActive] = useState<FilterActive>('all')
  const [sortField, setSortField] = useState<SortField>('created_at')
  const [sortDir, setSortDir] = useState<SortDir>('desc')
  const [page, setPage] = useState(0)
  const PAGE_SIZE = 50

  const [selected, setSelected] = useState<Cruiser | null>(null)

  const fetchCruisers = useCallback(async () => {
    setLoading(true)
    setError(null)

    let q = (supabase as any)
      .from('profiles')
      .select('id,full_name,phone_number,cid,clique_handle,kyc_status,loyalty_tier,loyalty_points,wallet_balance_pence,escrow_balance_pence,total_rides,total_spent_pence,is_active,role,region_code,preferred_language,clique_tier,cliqque_group_count,created_at')
      .eq('is_driver', false)

    if (filterKYC !== 'ALL') q = q.eq('kyc_status', filterKYC)
    if (filterActive === 'active') q = q.eq('is_active', true)
    if (filterActive === 'inactive') q = q.eq('is_active', false)
    if (search) q = q.or(`full_name.ilike.%${search}%,phone_number.ilike.%${search}%,cid.ilike.%${search}%,clique_handle.ilike.%${search}%`)

    q = q.order(sortField, { ascending: sortDir === 'asc' })
      .range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE - 1)

    const { data, error: err } = await q
    if (err) { setError(err.message); setLoading(false); return }

    setCruisers(data ?? [])

    // Fetch booking counts for this page of cruisers
    if (data?.length) {
      const ids = data.map((c: Cruiser) => c.id)
      const { data: bdata } = await (supabase as any)
        .from('bookings')
        .select('cruiser_id,created_at')
        .in('cruiser_id', ids)
        .order('created_at', { ascending: false })

      if (bdata) {
        const map: Record<string, BookingSummary> = {}
        for (const b of bdata) {
          if (!map[b.cruiser_id]) {
            map[b.cruiser_id] = { cruiser_id: b.cruiser_id, count: 0, last_booking: b.created_at }
          }
          map[b.cruiser_id].count++
        }
        setBookingSummaries(map)
      }
    }

    setLoading(false)
  }, [supabase, filterKYC, filterActive, search, sortField, sortDir, page])

  useEffect(() => { fetchCruisers() }, [fetchCruisers])

  const flash = (msg: string) => { setSuccess(msg); setTimeout(() => setSuccess(null), 3000) }

  const handleToggleActive = async (c: Cruiser) => {
    const { error: err } = await (supabase as any)
      .from('profiles')
      .update({ is_active: !c.is_active, updated_at: new Date().toISOString() })
      .eq('id', c.id)
    if (err) { setError(err.message); return }
    setCruisers(prev => prev.map(x => x.id === c.id ? { ...x, is_active: !c.is_active } : x))
    if (selected?.id === c.id) setSelected(s => s ? { ...s, is_active: !c.is_active } : s)
    flash(`${c.full_name ?? c.id} ${!c.is_active ? 'activated' : 'deactivated'}`)
  }

  const handleKYCUpdate = async (id: string, status: string) => {
    const { error: err } = await (supabase as any)
      .from('profiles')
      .update({ kyc_status: status, kyc_verified_at: status === 'VERIFIED' ? new Date().toISOString() : null, updated_at: new Date().toISOString() })
      .eq('id', id)
    if (err) { setError(err.message); return }
    setCruisers(prev => prev.map(x => x.id === id ? { ...x, kyc_status: status } : x))
    if (selected?.id === id) setSelected(s => s ? { ...s, kyc_status: status } : s)
    flash(`KYC set to ${status}`)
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
          <h1 className="text-2xl font-bold tracking-tight text-slate-100">Cruisers</h1>
          <p className="text-sm text-slate-500 mt-1">CRM — all registered Cruisers</p>
        </div>

        {error && <div className="mb-4 px-4 py-3 bg-red-900/40 border border-red-700 rounded-lg text-sm text-red-300">{error}</div>}
        {success && <div className="mb-4 px-4 py-3 bg-emerald-900/40 border border-emerald-700 rounded-lg text-sm text-emerald-300">{success}</div>}

        {/* Toolbar */}
        <div className="flex flex-wrap gap-3 mb-6">
          <input
            type="text"
            placeholder="Name · Phone · CID · Handle…"
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(0) }}
            className="flex-1 min-w-[220px] bg-[#1e293b] border border-[#334155] rounded-lg px-4 py-2 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-slate-500"
          />

          {/* KYC filter tabs */}
          <div className="flex gap-1 bg-[#1e293b] border border-[#334155] rounded-lg p-1">
            {(['ALL','UNVERIFIED','PENDING','VERIFIED','REJECTED','SUSPENDED'] as FilterKYC[]).map(k => (
              <button key={k} onClick={() => { setFilterKYC(k); setPage(0) }}
                className={`px-3 py-1 rounded text-[11px] font-medium transition-colors ${filterKYC === k ? 'bg-slate-100 text-slate-900' : 'text-slate-500 hover:text-slate-100'}`}>
                {k === 'ALL' ? 'All KYC' : k}
              </button>
            ))}
          </div>

          <select value={filterActive} onChange={e => { setFilterActive(e.target.value as FilterActive); setPage(0) }}
            className="bg-[#1e293b] border border-[#334155] rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none">
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>

          <button onClick={fetchCruisers} disabled={loading}
            className="px-4 py-2 bg-[#1e293b] hover:bg-slate-700 border border-[#334155] rounded-lg text-sm transition-colors text-slate-300 disabled:opacity-40">
            {loading ? '…' : '↺ Refresh'}
          </button>
        </div>

        <div className="flex gap-6">
          {/* Table */}
          <div className={`flex-1 bg-[#1e293b] border border-[#334155] rounded-xl overflow-hidden ${selected ? 'max-w-[calc(100%-380px)]' : ''}`}>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-[#334155] text-slate-500 uppercase tracking-wider text-[10px]">
                    <th onClick={() => toggleSort('full_name')} className="px-4 py-3 text-left cursor-pointer hover:text-slate-100 select-none whitespace-nowrap">
                      Cruiser {si('full_name')}
                    </th>
                    <th className="px-4 py-3 text-left">KYC</th>
                    <th onClick={() => toggleSort('loyalty_points')} className="px-4 py-3 text-left cursor-pointer hover:text-slate-100 select-none whitespace-nowrap">
                      Loyalty {si('loyalty_points')}
                    </th>
                    <th onClick={() => toggleSort('wallet_balance_pence')} className="px-4 py-3 text-left cursor-pointer hover:text-slate-100 select-none whitespace-nowrap">
                      Wallet {si('wallet_balance_pence')}
                    </th>
                    <th onClick={() => toggleSort('total_rides')} className="px-4 py-3 text-left cursor-pointer hover:text-slate-100 select-none whitespace-nowrap">
                      Cruises {si('total_rides')}
                    </th>
                    <th onClick={() => toggleSort('total_spent_pence')} className="px-4 py-3 text-left cursor-pointer hover:text-slate-100 select-none whitespace-nowrap">
                      Spent {si('total_spent_pence')}
                    </th>
                    <th className="px-4 py-3 text-left">Active</th>
                    <th onClick={() => toggleSort('created_at')} className="px-4 py-3 text-left cursor-pointer hover:text-slate-100 select-none whitespace-nowrap">
                      Joined {si('created_at')}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {loading && <tr><td colSpan={8} className="px-4 py-16 text-center text-slate-600">Loading Cruisers…</td></tr>}
                  {!loading && !cruisers.length && <tr><td colSpan={8} className="px-4 py-16 text-center text-slate-600">No Cruisers found</td></tr>}
                  {!loading && cruisers.map((c, i) => (
                    <tr key={c.id}
                      onClick={() => setSelected(s => s?.id === c.id ? null : c)}
                      className={`border-b border-[#334155]/50 cursor-pointer transition-colors
                        ${selected?.id === c.id
                          ? 'bg-[#334155]/40'
                          : i % 2 === 0
                            ? 'hover:bg-[#334155]/20'
                            : 'bg-[#1e293b]/60 hover:bg-[#334155]/20'
                        }`}>
                      <td className="px-4 py-3">
                        <p className="text-slate-100 font-medium">{c.full_name ?? '—'}</p>
                        <p className="text-slate-600 mt-0.5 font-mono text-[10px]">{c.cid ?? c.phone_number ?? c.id.slice(0,8)}</p>
                        {c.clique_handle && <p className="text-[#38bdf8] mt-0.5 text-[10px]">@{c.clique_handle}</p>}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 border rounded text-[10px] font-medium ${KYC_COLOURS[c.kyc_status ?? ''] ?? 'text-slate-600 bg-slate-700/20 border-slate-600/40'}`}>
                          {c.kyc_status ?? '—'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <p className={`font-medium ${LOYALTY_COLOURS[c.loyalty_tier ?? ''] ?? 'text-slate-500'}`}>
                          {c.loyalty_tier ?? '—'}
                        </p>
                        <p className="text-slate-600">{c.loyalty_points?.toLocaleString() ?? '—'} pts</p>
                      </td>
                      <td className="px-4 py-3 text-slate-300">{fmt(c.wallet_balance_pence)}</td>
                      <td className="px-4 py-3 text-slate-300">
                        {c.total_rides ?? bookingSummaries[c.id]?.count ?? '—'}
                      </td>
                      <td className="px-4 py-3 text-slate-300">{fmt(c.total_spent_pence)}</td>
                      <td className="px-4 py-3">
                        <button onClick={e => { e.stopPropagation(); handleToggleActive(c) }}
                          className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${c.is_active ? 'bg-emerald-600' : 'bg-slate-700'}`}>
                          <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${c.is_active ? 'translate-x-4' : 'translate-x-1'}`} />
                        </button>
                      </td>
                      <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                        {new Date(c.created_at).toLocaleDateString('en-NG', { day:'2-digit', month:'short', year:'2-digit' })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-between px-4 py-3 border-t border-[#334155] text-xs text-slate-600">
              <span>Page {page + 1} · {cruisers.length} shown</span>
              <div className="flex gap-2">
                <button disabled={page === 0} onClick={() => setPage(p => p - 1)}
                  className="px-3 py-1 bg-[#0f172a] border border-[#334155] rounded disabled:opacity-30 hover:bg-slate-700 transition-colors text-slate-400">
                  ← Prev
                </button>
                <button disabled={cruisers.length < PAGE_SIZE} onClick={() => setPage(p => p + 1)}
                  className="px-3 py-1 bg-[#0f172a] border border-[#334155] rounded disabled:opacity-30 hover:bg-slate-700 transition-colors text-slate-400">
                  Next →
                </button>
              </div>
            </div>
          </div>

          {/* Detail panel */}
          {selected && (
            <div className="w-[360px] shrink-0 bg-[#1e293b] border border-[#334155] rounded-xl p-5 space-y-5 self-start sticky top-6 max-h-[90vh] overflow-y-auto">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-base font-semibold text-slate-100">{selected.full_name ?? '—'}</h2>
                  <p className="text-[10px] text-slate-600 mt-0.5 font-mono">{selected.cid ?? selected.id}</p>
                </div>
                <button onClick={() => setSelected(null)} className="text-slate-600 hover:text-slate-100 text-xl leading-none">×</button>
              </div>

              {/* KYC control */}
              <div>
                <p className="text-[10px] text-slate-600 uppercase tracking-wider mb-2">KYC Status</p>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['UNVERIFIED','PENDING','VERIFIED','REJECTED','SUSPENDED'] as const).map(s => (
                    <button key={s} onClick={() => handleKYCUpdate(selected.id, s)}
                      className={`py-1.5 rounded text-[10px] font-medium border transition-colors
                        ${selected.kyc_status === s
                          ? KYC_COLOURS[s] + ' font-bold'
                          : 'text-slate-600 border-[#334155] hover:text-slate-100 hover:border-slate-500'}`}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              {/* Fields */}
              {([
                ['Phone', selected.phone_number],
                ['Handle', selected.clique_handle ? `@${selected.clique_handle}` : null],
                ['Region', selected.region_code],
                ['Language', selected.preferred_language],
                ['Role', selected.role],
                ['Clique Tier', selected.clique_tier],
                ['Cliqque Groups', selected.cliqque_group_count?.toString()],
                ['Loyalty Tier', selected.loyalty_tier],
                ['Loyalty Points', selected.loyalty_points?.toLocaleString()],
                ['Wallet Balance', fmt(selected.wallet_balance_pence)],
                ['Escrow', fmt(selected.escrow_balance_pence)],
                ['Total Cruises', selected.total_rides?.toString() ?? bookingSummaries[selected.id]?.count?.toString()],
                ['Last Cruise', bookingSummaries[selected.id]?.last_booking
                  ? new Date(bookingSummaries[selected.id].last_booking!).toLocaleDateString('en-NG')
                  : null],
                ['Total Spent', fmt(selected.total_spent_pence)],
                ['Joined', new Date(selected.created_at).toLocaleDateString('en-NG', { dateStyle: 'medium' })],
              ] as [string, string | null | undefined][]).map(([label, val]) => (
                <div key={label} className="flex justify-between items-center py-2 border-b border-[#334155]/50 last:border-0">
                  <span className="text-xs text-slate-600">{label}</span>
                  <span className="text-xs text-slate-300 text-right max-w-[200px] truncate">{val ?? '—'}</span>
                </div>
              ))}

              {/* Active toggle */}
              <div className="flex items-center justify-between pt-2 border-t border-[#334155]">
                <span className="text-xs text-slate-400">Account Active</span>
                <button onClick={() => handleToggleActive(selected)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${selected.is_active ? 'bg-emerald-600' : 'bg-slate-700'}`}>
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${selected.is_active ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}