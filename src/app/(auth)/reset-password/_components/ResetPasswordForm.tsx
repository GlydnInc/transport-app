'use client';

import { useState } from 'react';
import { resetPassword } from '@/lib/auth/actions';

export default function ResetPasswordForm() {
  const [email, setEmail]     = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError]     = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const result = await resetPassword(email);

    if (!result.success) {
      setError(result.error ?? 'Request failed.');
      setLoading(false);
      return;
    }

    setSuccess(true);
    setLoading(false);
  }

  if (success) {
    return (
      <div className="rounded-md border border-border bg-muted px-4 py-4 text-sm text-center space-y-2">
        <p className="font-medium">Check your inbox</p>
        <p className="text-muted-foreground text-xs">
          A password reset link has been sent to{' '}
          <strong>{email}</strong>. It expires in 1 hour.
        </p>
        <a
          href="/login"
          className="inline-block text-primary font-medium text-xs hover:underline mt-1"
        >
          Back to login
        </a>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1">
        <label htmlFor="email" className="text-sm font-medium">
          Email address
        </label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="email"
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      {error && (
        <p className="text-sm text-destructive border border-destructive/30 bg-destructive/10 rounded-md px-3 py-2">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50"
      >
        {loading ? 'Sending…' : 'Send Reset Link'}
      </button>

      <p className="text-center text-sm text-muted-foreground">
        Remembered it?{' '}
        <a href="/login" className="text-primary font-medium hover:underline">
          Back to login
        </a>
      </p>
    </form>
  );
}
