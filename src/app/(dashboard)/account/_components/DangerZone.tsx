'use client';

import { useState } from 'react';
import { signOut } from '@/lib/auth/actions';

export default function DangerZone() {
  const [confirming, setConfirming] = useState(false);
  const [loading, setLoading]       = useState(false);

  async function handleSignOutAll() {
    setLoading(true);
    await signOut();
  }

  return (
    <section className="space-y-4">
      <h2 className="text-base font-semibold text-destructive">Danger Zone</h2>

      <div className="rounded-md border border-destructive/30 bg-destructive/5 px-4 py-4 space-y-3">
        <div>
          <p className="text-sm font-medium">Sign out of all sessions</p>
          <p className="text-xs text-muted-foreground mt-0.5">
            This will immediately invalidate all active sessions across all devices.
          </p>
        </div>

        {!confirming && (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className="rounded-md border border-destructive/50 px-3 py-1.5 text-xs font-medium text-destructive hover:bg-destructive/10 transition-colors"
          >
            Sign out everywhere
          </button>
        )}

        {confirming && (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setConfirming(false)}
              disabled={loading}
              className="flex-1 rounded-md border border-border px-3 py-1.5 text-xs font-medium hover:bg-accent transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSignOutAll}
              disabled={loading}
              className="flex-1 rounded-md bg-destructive px-3 py-1.5 text-xs font-semibold text-white hover:bg-destructive/90 transition-colors disabled:opacity-50"
            >
              {loading ? 'Signing out…' : 'Confirm'}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
