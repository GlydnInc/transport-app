'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export default function AdminMonitorLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [authorized, setAuthorized] = useState<boolean | null>(null);

  useEffect(() => {
    const supabase = createClient();

    async function guard() {
      const { data: { session } } = await supabase.auth.getSession();

      if (!session) {
        router.replace('/admin/login');
        return;
      }

      // Verify role claim in JWT app_metadata
      const role = session.user.app_metadata?.role as string | undefined;
      if (role !== 'admin' && role !== 'superadmin') {
        router.replace('/unauthorized');
        return;
      }

      setAuthorized(true);
    }

    guard();

    // Re-run guard on auth state change (token refresh / sign-out)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        router.replace('/admin/login');
      } else {
        const role = session.user.app_metadata?.role as string | undefined;
        if (role !== 'admin' && role !== 'superadmin') {
          router.replace('/unauthorized');
        }
      }
    });

    return () => subscription.unsubscribe();
  }, [router]);

  // Dark-mode slate/zinc splash screen while verifying authorization claims (Strictly NO absolute white fonts)
  if (authorized === null) {
    return (
      <div className="h-screen bg-zinc-950 flex flex-col items-center justify-center gap-4">
        <div className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
        <span className="text-slate-500 text-[10px] font-mono tracking-widest uppercase">
          Authenticating session…
        </span>
      </div>
    );
  }

  return <>{children}</>;
}
