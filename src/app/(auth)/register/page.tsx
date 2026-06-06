// src/app/(auth)/register/page.tsx
import { redirect }     from 'next/navigation';
import { getSession }   from '@/lib/auth/getSession';
import RegistrationForm from './_components/RegistrationForm';

export default async function RegisterPage() {
  const { user } = await getSession();
  if (user) redirect('/dashboard');

  return <RegistrationForm />;
}