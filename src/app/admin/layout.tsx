// src/app/admin/layout.tsx
import React from 'react';
import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { createServerClient } from '@supabase/ssr';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'GLYDN Admin Console',
  description: 'Management and CRM Core',
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = cookies();

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (cookiesToSet) => {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        },
      },
    },
  );

  const { data: { user }, error } = await supabase.auth.getUser();

  // No session → redirect to admin login
  if (error || !user) {
    redirect('/admin/login');
  }

  // Role check — admin role stored in profiles.role
  const { data: profile } = await (supabase as any)
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  if (!profile || profile.role !== 'admin') {
    redirect('/unauthorized');
  }

  return (
    <div className="admin-layout-root min-h-screen bg-[#090d16]">
      {children}
    </div>
  );
}