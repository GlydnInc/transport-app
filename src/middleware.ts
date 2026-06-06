// src/middleware.ts
import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient }             from '@supabase/ssr';

// ─── Role hierarchy ───────────────────────────────────────────────────────────
// Numeric weight — higher = more authority.
const ROLE_WEIGHT: Record<string, number> = {
  super: 100,
  lead:  70,
  admin: 40,
  staff: 10,
  driver: 5,
  rider: 1,
};

function weight(role: string | null | undefined): number {
  return ROLE_WEIGHT[role ?? ''] ?? 0;
}

// ─── Panel access matrix ──────────────────────────────────────────────────────
// Returns true if the role is permitted to access the given panel.
function canAccessPanel(role: string | null | undefined, panel: 'admin' | 'crm'): boolean {
  if (!role) return false;
  // Super and Lead access both panels
  if (role === 'super' || role === 'lead') return true;
  // Admin accesses /admin panel only (unless dual-access granted — handled by layout)
  if (role === 'admin') return panel === 'admin';
  // staff is scoped at layout level — middleware only checks authenticated
  if (role === 'staff') return true;
  return false;
}

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return request.cookies.getAll(); },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  const { data: { user } } = await supabase.auth.getUser();
  const { pathname }       = request.nextUrl;

  // ── Helpers ──────────────────────────────────────────────────────────────
  const redirect = (path: string) =>
    NextResponse.redirect(new URL(path, request.url));

  // ── Public pass-through ───────────────────────────────────────────────────
  const publicPaths = [
    '/admin/login',
    '/crm/login',
    '/(auth)',
    '/unauthorized',
    '/offline.html',
  ];
  if (publicPaths.some(p => pathname.startsWith(p))) return supabaseResponse;

  // ── Unauthenticated redirects ─────────────────────────────────────────────
  if (!user) {
    if (pathname.startsWith('/admin')) return redirect('/admin/login');
    if (pathname.startsWith('/crm'))   return redirect('/crm/login');
    if (
      pathname.startsWith('/rider')    ||
      pathname.startsWith('/driver')   ||
      pathname.startsWith('/dashboard')||
      pathname.startsWith('/bookings') ||
      pathname.startsWith('/account')  ||
      pathname.startsWith('/clique')
    ) return redirect('/(auth)/login');
    return supabaseResponse;
  }

  // ── Role-based panel guards ───────────────────────────────────────────────
  // Fetch role only for protected panel routes to avoid overhead on public paths
  if (pathname.startsWith('/admin') || pathname.startsWith('/crm')) {
    const { data: profile } = await (supabase as any)
      .from('profiles')
      .select('role, panel_access')
      .eq('id', user.id)
      .single() as { data: { role: string; panel_access: string[] | null } | null };

    const role        = profile?.role ?? null;
    const panelAccess = profile?.panel_access ?? [];

    if (pathname.startsWith('/admin')) {
      // Must have admin-panel access
      const allowed = canAccessPanel(role, 'admin') ||
                      panelAccess.includes('admin');
      if (!allowed) return redirect('/unauthorized');
    }

    if (pathname.startsWith('/crm')) {
      // Must have crm-panel access
      const allowed = role === 'super' ||
                      role === 'lead'  ||
                      panelAccess.includes('crm');
      if (!allowed) return redirect('/unauthorized');
    }
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};