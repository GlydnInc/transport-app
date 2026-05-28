import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth/getSession';
import RegistrationForm from './_components/RegistrationForm';

export default async function SignUpPage() {
  const { user } = await getSession();
  if (user) redirect('/dashboard');

  return (
    <main className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold tracking-tight">Glydn</h1>
          <p className="text-muted-foreground mt-1 text-sm">Create your account</p>
        </div>
        <RegistrationForm />
      </div>
    </main>
  );
}
