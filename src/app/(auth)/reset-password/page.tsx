import ResetPasswordForm from './_components/ResetPasswordForm';

export default function ResetPasswordPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold tracking-tight">Glydn</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Enter your email to receive a reset link.
          </p>
        </div>
        <ResetPasswordForm />
      </div>
    </main>
  );
}
