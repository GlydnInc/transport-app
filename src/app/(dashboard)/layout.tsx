import { requireUser } from '@/lib/auth/requireUser';
import { getProfile } from '@/lib/auth/getProfile';
import NavShell from './_components/NavShell';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();
  const { profile } = await getProfile(user.id);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <NavShell
        email={profile?.email ?? user.email ?? ''}
        fullName={profile?.full_name ?? ''}
        avatarUrl={profile?.avatar_url ?? null}
      />
      <div className="flex-1">{children}</div>
    </div>
  );
}
