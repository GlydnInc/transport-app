import UpdatePasswordForm from './_components/UpdatePasswordForm';

export default function UpdatePasswordPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold tracking-tight">Glydn</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Set a new password for your account.
          </p>
        </div>
        <UpdatePasswordForm />
      </div>
    </main>
  );
}
