import { requireUser } from '@/lib/auth/requireUser';
import { getProfile } from '@/lib/auth/getProfile';
import ProfileForm from './_components/ProfileForm';
import PasswordForm from './_components/PasswordForm';
import DangerZone from './_components/DangerZone';

export default async function AccountPage() {
  const user = await requireUser('/account');
  const { profile, error } = await getProfile(user.id);

  return (
    <main className="max-w-lg mx-auto px-4 py-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Account</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Manage your profile and security settings.
        </p>
      </div>

      {error && (
        <p className="text-sm text-destructive border border-destructive/30 bg-destructive/10 rounded-md px-3 py-2">
          {error}
        </p>
      )}

      <ProfileForm
        userId={user.id}
        initialFullName={profile?.full_name ?? ''}
        initialPhone={profile?.phone ?? ''}
        initialEmail={profile?.email ?? user.email ?? ''}
      />

      <div className="border-t border-border pt-8">
        <PasswordForm />
      </div>

      <div className="border-t border-border pt-8">
        <DangerZone />
      </div>
    </main>
  );
}
