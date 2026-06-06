// src/app/crm/layout.tsx
import { redirect }     from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

// CRM-accessible roles — staff access further scoped by panel_access column
const CRM_ROLES = new Set(['super', 'lead', 'staff']);

export default async function CRMLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/crm/login');

  const { data: profile } = await (supabase as any)
    .from('profiles')
    .select('role, display_name, panel_access')
    .eq('id', user.id)
    .single() as { data: { role: string; display_name: string; panel_access: string[] | null } | null };

  const role        = profile?.role ?? '';
  const panelAccess = profile?.panel_access ?? [];

  const allowed = CRM_ROLES.has(role) || panelAccess.includes('crm');
  if (!allowed) redirect('/unauthorized');

  const navItems = [
    { href: '/crm',                    label: 'Overview',          icon: '◈' },
    { href: '/crm/cruisers',           label: 'Cruiser Profiles',  icon: '👤' },
    { href: '/crm/booking-matrix',     label: 'Booking Matrix',    icon: '📅' },
    { href: '/crm/operators',          label: 'Operator Relations',icon: '🧑‍✈️' },
    { href: '/crm/tickets',            label: 'Support Tickets',   icon: '🎫' },
    { href: '/crm/campaigns',          label: 'Campaigns',         icon: '📣' },
    { href: '/crm/staff',              label: 'Staff Management',  icon: '🔑' },
  ].filter(item => {
    // Staff scope: hide Staff Management unless lead/super
    if (item.href === '/crm/staff' && role !== 'super' && role !== 'lead') return false;
    return true;
  });

  return (
    <div className="min-h-screen bg-[#090D16] text-slate-100 flex">
      {/* Sidebar */}
      <aside className="hidden lg:flex flex-col w-60 border-r border-slate-700/50 bg-[#090D16] shrink-0">
        <div className="px-5 py-5 border-b border-slate-700/50">
          <p className="text-xs font-bold text-amber-400 uppercase tracking-widest">CRM Console</p>
          <p className="text-[10px] text-slate-500 mt-0.5 truncate">{profile?.display_name ?? user.email}</p>
          <span className="inline-block mt-1 text-[9px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded bg-sky-500/15 text-sky-400">
            {role.toUpperCase()}
          </span>
        </div>
        <nav className="flex-1 py-4 flex flex-col gap-0.5 px-2">
          {navItems.map(item => (
            <a
              key={item.href}
              href={item.href}
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-slate-400 hover:text-slate-100 hover:bg-slate-800/60 transition-colors"
            >
              <span className="text-base leading-none">{item.icon}</span>
              {item.label}
            </a>
          ))}
        </nav>
        {/* Super/Lead: link to Admin panel */}
        {(role === 'super' || role === 'lead') && (
          <div className="px-4 py-3 border-t border-slate-700/50">
            <a
              href="/admin"
              className="text-xs text-slate-500 hover:text-amber-400 transition-colors flex items-center gap-1.5"
            >
              <span>⚙</span> Admin Panel
            </a>
          </div>
        )}
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar (mobile) */}
        <header className="lg:hidden sticky top-0 z-[99999] border-b border-slate-700/50 bg-[#090D16]/95 backdrop-blur-[12px] px-4 py-3 flex items-center justify-between">
          <p className="text-sm font-bold text-amber-400 uppercase tracking-widest">CRM</p>
          <nav className="flex gap-3 overflow-x-auto">
            {navItems.map(item => (
              <a key={item.href} href={item.href} className="text-lg" title={item.label}>
                {item.icon}
              </a>
            ))}
          </nav>
        </header>
        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}