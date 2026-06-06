// src/app/crm/page.tsx
import { createClient } from '@/lib/supabase/server';
import { redirect }     from 'next/navigation';

export const dynamic = 'force-dynamic';

function koboToNaira(k: number): string {
  return `₦${Math.floor((k ?? 0) / 100).toLocaleString()}`;
}

export default async function CRMOverviewPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/crm/login');

  // Summary counts
  const [cruisersRes, operatorsRes, bookingsRes, ticketsRes] = await Promise.all([
    (supabase as any).from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'rider'),
    (supabase as any).from('profiles').select('id', { count: 'exact', head: true }).eq('is_driver', true),
    (supabase as any).from('bookings').select('status, service_tier, total_fare_pence, deficit_kobo').limit(500),
    (supabase as any).from('support_tickets').select('id, status').limit(200),
  ]);

  const totalCruisers  = cruisersRes.count  ?? 0;
  const totalOperators = operatorsRes.count ?? 0;
  const bookingRows    = (bookingsRes.data  ?? []) as Array<Record<string, unknown>>;
  const ticketRows     = (ticketsRes.data   ?? []) as Array<Record<string, unknown>>;

  const openTickets    = ticketRows.filter(t => t.status === 'open').length;
  const totalRevKobo   = bookingRows
    .filter(b => b.status === 'COMPLETED')
    .reduce((s, b) => s + ((b.total_fare_pence as number) ?? 0), 0);
  const totalDeficit   = bookingRows
    .reduce((s, b) => s + ((b.deficit_kobo as number) ?? 0), 0);
  const priorityCount  = bookingRows.filter(b => b.service_tier === 'PRIORITY').length;

  const kpis = [
    { label: 'Total Cruisers',     value: totalCruisers.toString(),  color: 'text-sky-400',     icon: '👤' },
    { label: 'Total Operators',    value: totalOperators.toString(), color: 'text-emerald-400', icon: '🧑‍✈️' },
    { label: 'Open Tickets',       value: openTickets.toString(),    color: 'text-rose-400',    icon: '🎫' },
    { label: 'Priority Cruises',   value: priorityCount.toString(),  color: 'text-amber-400',   icon: '★' },
    { label: 'Total Revenue',      value: koboToNaira(totalRevKobo), color: 'text-emerald-400', icon: '₦' },
    { label: 'Outstanding Deficit',value: koboToNaira(totalDeficit), color: 'text-rose-400',    icon: '⚠' },
  ];

  const quickLinks = [
    { href: '/crm/cruisers',       label: 'Cruiser Profiles',   desc: 'LTV, history, wallet, disputes' },
    { href: '/crm/booking-matrix', label: 'Booking Matrix',     desc: 'Master schedule & manifests' },
    { href: '/crm/operators',      label: 'Operator Relations', desc: 'Earnings, retention, satisfaction' },
    { href: '/crm/tickets',        label: 'Support Tickets',    desc: 'Open, escalated, resolved' },
    { href: '/crm/campaigns',      label: 'Campaigns',          desc: 'Promos, segments, push' },
    { href: '/crm/staff',          label: 'Staff Management',   desc: 'Roles, permissions, shifts' },
  ];

  return (
    <div className="flex flex-col gap-6 max-w-6xl">
      <div>
        <h1 className="text-xl font-bold text-slate-100">CRM Overview</h1>
        <p className="text-xs text-slate-500 mt-0.5">Customer & Operator relationship management · GLYDN</p>
      </div>

      {/* KPI grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {kpis.map(k => (
          <div key={k.label} className="rounded-xl border border-slate-700/50 bg-slate-800/40 px-4 py-3">
            <div className="flex items-center gap-1.5 mb-1">
              <span className="text-sm">{k.icon}</span>
              <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold leading-tight">{k.label}</p>
            </div>
            <p className={`text-lg font-bold ${k.color}`}>{k.value}</p>
          </div>
        ))}
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {quickLinks.map(l => (
          <a
            key={l.href}
            href={l.href}
            className="rounded-xl border border-slate-700/50 bg-slate-800/30 hover:bg-slate-800/60 hover:border-amber-500/30 p-4 transition-all group"
          >
            <p className="text-sm font-semibold text-slate-200 group-hover:text-amber-400 transition-colors">{l.label}</p>
            <p className="text-xs text-slate-500 mt-0.5">{l.desc}</p>
          </a>
        ))}
      </div>
    </div>
  );
}