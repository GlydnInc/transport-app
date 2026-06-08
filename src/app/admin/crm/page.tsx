// src/app/admin/crm/page.tsx
import { Suspense } from 'react';
import { createClient } from '@/lib/supabase/server';
import { redirect }     from 'next/navigation';

function koboToNaira(k: number): string {
  return `₦${Math.floor((k ?? 0) / 100).toLocaleString()}`;
}

// ─── Vetting Registry ─────────────────────────────────────────────────────────

async function VettingRegistry() {
  const supabase = await createClient();
  const { data: profiles } = await (supabase as any)
    .from('profiles')
    .select('id, display_name, email, role, is_active, is_driver, created_at')
    .order('created_at', { ascending: false })
    .limit(50);

  const rows = (profiles ?? []) as Array<Record<string, unknown>>;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-slate-200">Vetting Registry</h2>
        <span className="text-xs text-slate-500">{rows.length} records</span>
      </div>
      <div className="overflow-x-auto rounded-xl border border-slate-700/50">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-700/50 bg-slate-800/60">
              {['Name', 'Email', 'Role', 'Operator', 'Status', 'Joined'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wide">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-500 text-sm">No profiles found.</td></tr>
            )}
            {rows.map((p, i) => (
              <tr key={p.id as string} className={`border-b border-slate-700/30 hover:bg-slate-800/40 transition-colors ${i % 2 === 0 ? '' : 'bg-slate-800/20'}`}>
                <td className="px-4 py-3 text-slate-200 font-medium">{(p.display_name as string) ?? '—'}</td>
                <td className="px-4 py-3 text-slate-400 text-xs">{p.email as string}</td>
                <td className="px-4 py-3">
                  <span className={`inline-block px-2 py-0.5 rounded text-[11px] font-semibold ${
                    p.role === 'admin'  ? 'bg-amber-500/20 text-amber-400' :
                    p.role === 'driver' ? 'bg-sky-500/20 text-sky-400' :
                    'bg-slate-600/40 text-slate-400'
                  }`}>{(p.role as string).toUpperCase()}</span>
                </td>
                <td className="px-4 py-3">
                  <span className={`text-[11px] ${p.is_driver ? 'text-emerald-400' : 'text-slate-600'}`}>
                    {p.is_driver ? '✓' : '—'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${p.is_active ? 'bg-emerald-400' : 'bg-rose-500'}`} />
                    <span className="text-xs text-slate-400">{p.is_active ? 'Active' : 'Inactive'}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-slate-500 text-xs">
                  {new Date(p.created_at as string).toLocaleDateString('en-NG')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── Execution Space ──────────────────────────────────────────────────────────

async function ExecutionSpace() {
  const supabase = await createClient();
  // Pre-migration columns: origin_label, destination_label, total_fare_pence, scheduled_pickup_at
  const { data: bookings } = await (supabase as any)
    .from('bookings')
    .select(`id, status, category, service_tier,
      origin_label, destination_label,
      total_fare_pence, negotiated_fare_kobo, deficit_kobo,
      scheduled_pickup_at, created_at`)
    .in('status', ['PENDING', 'CONFIRMED', 'IN_PROGRESS'])
    .order('created_at', { ascending: false })
    .limit(100);

  const rows = (bookings ?? []) as Array<Record<string, unknown>>;

  const statusColors: Record<string, string> = {
    PENDING:     'bg-amber-500/20 text-amber-400',
    CONFIRMED:   'bg-sky-500/20 text-sky-400',
    IN_PROGRESS: 'bg-emerald-500/20 text-emerald-400',
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-slate-200">Execution Space</h2>
        <span className="text-xs text-slate-500">{rows.length} active Cruises</span>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {(['PENDING', 'CONFIRMED', 'IN_PROGRESS'] as const).map(s => (
          <div key={s} className="rounded-xl border border-slate-700/50 bg-slate-800/40 px-4 py-3">
            <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">{s.replace('_', ' ')}</p>
            <p className={`text-2xl font-bold mt-1 ${(statusColors[s] ?? '').split(' ')[1]}`}>
              {rows.filter(b => b.status === s).length}
            </p>
          </div>
        ))}
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-700/50">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-700/50 bg-slate-800/60">
              {['Cruise ID', 'Status', 'Mode', 'Corridor', 'Fare', 'Deficit', 'Scheduled'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wide whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-500 text-sm">No active Cruises.</td></tr>
            )}
            {rows.map((b, i) => (
              <tr key={b.id as string} className={`border-b border-slate-700/30 hover:bg-slate-800/40 transition-colors ${i % 2 === 0 ? '' : 'bg-slate-800/20'}`}>
                <td className="px-4 py-3 font-mono text-[11px] text-slate-500">{(b.id as string).slice(0, 8).toUpperCase()}</td>
                <td className="px-4 py-3">
                  <span className={`inline-block px-2 py-0.5 rounded text-[11px] font-semibold ${statusColors[b.status as string] ?? 'bg-slate-600/40 text-slate-400'}`}>
                    {(b.status as string).replace('_', ' ')}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {(b.service_tier as string) === 'PRIORITY' ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/25 text-amber-400 border border-amber-500/40">★ PRIORITY</span>
                  ) : (
                    <span className="text-xs text-slate-500">STANDARD</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <p className="text-xs text-slate-300 truncate max-w-[200px]">
                    {(b.origin_label as string) ?? '—'} → {(b.destination_label as string) ?? '—'}
                  </p>
                </td>
                <td className="px-4 py-3 text-amber-400 font-semibold text-sm">
                  {koboToNaira((b.negotiated_fare_kobo ?? b.total_fare_pence) as number)}
                </td>
                <td className="px-4 py-3">
                  {((b.deficit_kobo as number) ?? 0) > 0 ? (
                    <span className="text-rose-400 text-xs font-semibold">{koboToNaira(b.deficit_kobo as number)}</span>
                  ) : (
                    <span className="text-slate-600 text-xs">—</span>
                  )}
                </td>
                <td className="px-4 py-3 text-slate-500 text-xs whitespace-nowrap">
                  {b.scheduled_pickup_at
                    ? new Date(b.scheduled_pickup_at as string).toLocaleString('en-NG', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
                    : 'Immediate'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── Telemetry Logs ───────────────────────────────────────────────────────────

async function TelemetryLogs() {
  const supabase = await createClient();
  const { data: pings } = await (supabase as any)
    .from('location_pings')
    .select('id, user_id, trip_id, lat, lng, accuracy, created_at')
    .order('created_at', { ascending: false })
    .limit(200);

  const { data: sos } = await (supabase as any)
    .from('sos_escalations')
    .select('id, user_id, booking_id, status, lat, lng, created_at')
    .order('created_at', { ascending: false })
    .limit(50);

  const pingsRows = (pings ?? []) as Array<Record<string, unknown>>;
  const sosRows   = (sos   ?? []) as Array<Record<string, unknown>>;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-slate-200">Telemetry Logs</h2>
        <span className="text-xs text-slate-500">Live grid feed</span>
      </div>

      {sosRows.length > 0 && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-950/20 p-4">
          <h3 className="text-sm font-semibold text-rose-400 mb-3">
            SOS Escalations — {sosRows.filter(s => s.status === 'active').length} active
          </h3>
          <div className="flex flex-col gap-2">
            {sosRows.slice(0, 10).map(s => (
              <div key={s.id as string} className="flex items-center gap-3 text-xs">
                <span className={`w-2 h-2 rounded-full shrink-0 ${
                  s.status === 'active'   ? 'bg-rose-400 animate-pulse' :
                  s.status === 'resolved' ? 'bg-emerald-400' : 'bg-slate-500'
                }`} />
                <span className="font-mono text-slate-400">{(s.id as string).slice(0, 8)}</span>
                <span className="text-slate-300">{(s.user_id as string).slice(0, 8)}…</span>
                <span className="text-slate-500">{(s.lat as number)?.toFixed(4)}, {(s.lng as number)?.toFixed(4)}</span>
                <span className={`ml-auto px-2 py-0.5 rounded text-[10px] font-semibold ${
                  s.status === 'active'   ? 'bg-rose-500/20 text-rose-400' :
                  s.status === 'resolved' ? 'bg-emerald-500/20 text-emerald-400' :
                  'bg-slate-600/40 text-slate-400'
                }`}>{(s.status as string).toUpperCase()}</span>
                <span className="text-slate-600 shrink-0">
                  {new Date(s.created_at as string).toLocaleTimeString('en-NG')}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        <h3 className="text-sm font-semibold text-slate-300 mb-3">Position Ping Stream ({pingsRows.length} recent)</h3>
        <div className="rounded-xl border border-slate-700/50 overflow-hidden">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-slate-800/60 border-b border-slate-700/50">
                {['Timestamp', 'User', 'Cruise', 'Coordinates', 'Accuracy'].map(h => (
                  <th key={h} className="px-3 py-2 text-left text-[10px] font-semibold text-slate-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {pingsRows.length === 0 && (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-500">No telemetry data.</td></tr>
              )}
              {pingsRows.slice(0, 100).map((p, i) => (
                <tr key={p.id as string} className={`border-b border-slate-700/20 ${i % 2 === 0 ? '' : 'bg-slate-800/20'}`}>
                  <td className="px-3 py-2 text-slate-500 whitespace-nowrap font-mono">
                    {new Date(p.created_at as string).toLocaleTimeString('en-NG')}
                  </td>
                  <td className="px-3 py-2 font-mono text-slate-400">{(p.user_id as string).slice(0, 8)}…</td>
                  <td className="px-3 py-2 font-mono text-slate-500">
                    {p.trip_id ? (p.trip_id as string).slice(0, 8) + '…' : '—'}
                  </td>
                  <td className="px-3 py-2 text-slate-300 font-mono">
                    {(p.lat as number)?.toFixed(5)}, {(p.lng as number)?.toFixed(5)}
                  </td>
                  <td className="px-3 py-2 text-slate-500">
                    {p.accuracy ? `±${(p.accuracy as number).toFixed(1)}m` : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── Fleet Metrics ────────────────────────────────────────────────────────────

async function FleetMetrics() {
  const supabase = await createClient();

  const { data: drivers } = await (supabase as any)
    .from('profiles')
    .select('id, display_name, email, rating, is_active, current_lat, current_lng, updated_at')
    .eq('is_driver', true)
    .order('updated_at', { ascending: false })
    .limit(100);

  // Pre-migration: total_fare_pence, no is_peak column
  const { data: bookingStats } = await (supabase as any)
    .from('bookings')
    .select('status, category, service_tier, total_fare_pence, negotiated_fare_kobo, deficit_kobo, created_at')
    .order('created_at', { ascending: false })
    .limit(500);

  const driversRows = (drivers     ?? []) as Array<Record<string, unknown>>;
  const bookingRows = (bookingStats ?? []) as Array<Record<string, unknown>>;

  const completed     = bookingRows.filter(b => b.status === 'COMPLETED').length;
  const cancelled     = bookingRows.filter(b => b.status === 'CANCELLED').length;
  const inProgress    = bookingRows.filter(b => b.status === 'IN_PROGRESS').length;
  const totalRevKobo  = bookingRows
    .filter(b => b.status === 'COMPLETED')
    .reduce((sum, b) => sum + ((b.negotiated_fare_kobo ?? b.total_fare_pence ?? 0) as number), 0);
  const totalDeficit  = bookingRows.reduce((sum, b) => sum + ((b.deficit_kobo as number) ?? 0), 0);
  const priorityCount = bookingRows.filter(b => b.service_tier === 'PRIORITY').length;
  const charterCount  = bookingRows.filter(b => b.category === 'CHARTER').length;
  const activeOps     = driversRows.filter(d => d.is_active).length;

  const metricCards = [
    { label: 'Active Operators',    value: activeOps.toString(),          color: 'text-emerald-400' },
    { label: 'Total Operators',     value: driversRows.length.toString(), color: 'text-slate-200'   },
    { label: 'Active Cruises',      value: inProgress.toString(),         color: 'text-sky-400'     },
    { label: 'Completed',           value: completed.toString(),          color: 'text-emerald-400' },
    { label: 'Cancellations',       value: cancelled.toString(),          color: 'text-rose-400'    },
    { label: 'Priority Cruises',    value: priorityCount.toString(),      color: 'text-amber-400'   },
    { label: 'Charter Bookings',    value: charterCount.toString(),       color: 'text-indigo-400'  },
    { label: 'Total Revenue',       value: koboToNaira(totalRevKobo),     color: 'text-emerald-400' },
    { label: 'Outstanding Deficit', value: koboToNaira(totalDeficit),     color: 'text-rose-400'    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <h2 className="text-base font-semibold text-slate-200">Fleet Metrics</h2>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {metricCards.map(card => (
          <div key={card.label} className="rounded-xl border border-slate-700/50 bg-slate-800/40 px-4 py-3">
            <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold leading-tight">{card.label}</p>
            <p className={`text-xl font-bold mt-1 ${card.color}`}>{card.value}</p>
          </div>
        ))}
      </div>

      <div>
        <h3 className="text-sm font-semibold text-slate-300 mb-3">Operator Registry ({driversRows.length})</h3>
        <div className="overflow-x-auto rounded-xl border border-slate-700/50">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-700/50 bg-slate-800/60">
                {['Name', 'Email', 'Rating', 'Status', 'Last Position', 'Last Active'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wide whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {driversRows.length === 0 && (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-500 text-sm">No operators registered.</td></tr>
              )}
              {driversRows.map((d, i) => (
                <tr key={d.id as string} className={`border-b border-slate-700/30 hover:bg-slate-800/40 transition-colors ${i % 2 === 0 ? '' : 'bg-slate-800/20'}`}>
                  <td className="px-4 py-3 text-slate-200 font-medium">{(d.display_name as string) ?? '—'}</td>
                  <td className="px-4 py-3 text-slate-400 text-xs">{d.email as string}</td>
                  <td className="px-4 py-3">
                    {d.rating
                      ? <span className="text-amber-400 font-semibold">{(d.rating as number).toFixed(1)} ★</span>
                      : <span className="text-slate-600">—</span>}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <span className={`w-2 h-2 rounded-full shrink-0 ${d.is_active ? 'bg-emerald-400' : 'bg-slate-600'}`} />
                      <span className={`text-xs ${d.is_active ? 'text-emerald-400' : 'text-slate-500'}`}>
                        {d.is_active ? 'Active' : 'Offline'}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-500 text-xs font-mono">
                    {d.current_lat && d.current_lng
                      ? `${(d.current_lat as number).toFixed(4)}, ${(d.current_lng as number).toFixed(4)}`
                      : '—'}
                  </td>
                  <td className="px-4 py-3 text-slate-600 text-xs whitespace-nowrap">
                    {d.updated_at
                      ? new Date(d.updated_at as string).toLocaleString('en-NG', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
                      : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── Tab config ───────────────────────────────────────────────────────────────

type ValidTab = 'vetting' | 'execution' | 'telemetry' | 'fleet';

const TABS: Array<{ key: ValidTab; label: string; icon: string }> = [
  { key: 'vetting',   label: 'Vetting Registry', icon: '🪪' },
  { key: 'execution', label: 'Execution Space',  icon: '⚡' },
  { key: 'telemetry', label: 'Telemetry Logs',   icon: '📡' },
  { key: 'fleet',     label: 'Fleet Metrics',    icon: '🚐' },
];

// ─── Page ─────────────────────────────────────────────────────────────────────

interface CRMPageProps {
  searchParams: Promise<{ tab?: string }>;
}

export default async function AdminCRMPage({ searchParams }: CRMPageProps) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/admin/login');

  const { data: profile } = await (supabase as any)
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  const allowedRoles = ['super', 'lead', 'admin', 'staff'];
  if (!profile || !allowedRoles.includes(profile.role)) redirect('/unauthorized');

  const resolvedParams    = await searchParams;
  const raw: ValidTab     = (resolvedParams?.tab as ValidTab) ?? 'vetting';
  const safeTab: ValidTab = TABS.some(t => t.key === raw) ? raw : 'vetting';

  return (
    <div className="min-h-screen bg-[#090D16] text-slate-100">
      <header className="sticky top-0 z-[99999] border-b border-slate-700/50 bg-[#090D16]/95 backdrop-blur-[12px]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-slate-100 tracking-tight">CRM Console</h1>
            <p className="text-xs text-slate-500 mt-0.5">GLYDN Transport Administration · Absolute Override Authority</p>
          </div>
          <a href="/admin" className="text-xs text-slate-500 hover:text-amber-400 transition-colors">
            ← Admin Home
          </a>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <nav className="flex gap-1 overflow-x-auto" aria-label="CRM tabs">
            {TABS.map(tab => (
              <a
                key={tab.key}
                href={`/admin/crm?tab=${tab.key}`}
                className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                  safeTab === tab.key
                    ? 'border-amber-500 text-amber-400'
                    : 'border-transparent text-slate-500 hover:text-slate-300 hover:border-slate-600'
                }`}
                aria-current={safeTab === tab.key ? 'page' : undefined}
              >
                <span>{tab.icon}</span>
                {tab.label}
              </a>
            ))}
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <Suspense
          fallback={
            <div className="flex items-center justify-center h-48">
              <div className="flex gap-1">
                {[0, 1, 2].map(i => (
                  <div key={i} className="w-2 h-2 bg-amber-500 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                ))}
              </div>
            </div>
          }
        >
          {safeTab === 'vetting'   && <VettingRegistry />}
          {safeTab === 'execution' && <ExecutionSpace />}
          {safeTab === 'telemetry' && <TelemetryLogs />}
          {safeTab === 'fleet'     && <FleetMetrics />}
        </Suspense>
      </main>
    </div>
  );
}