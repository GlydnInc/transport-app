// src/app/rider/profile/page.tsx
"use client";
export const dynamic = 'force-dynamic';

import { useState, useEffect } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { Fingerprint, CheckCircle2 } from "lucide-react";

export default function ProfilePage() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    async function fetchIdentity() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data } = await (supabase as any)
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();
        setProfile(data);
      }
      setLoading(false);
    }
    fetchIdentity();
  }, []);

  return (
    <div className="space-y-6 bg-[#090d16] min-h-screen p-4 sm:p-6 text-slate-200">
      <div>
        <p className="text-[10px] font-bold tracking-[0.25em] uppercase text-slate-500 mb-1 font-mono">GLYDN Identity Node</p>
        <h1 className="text-2xl font-black uppercase text-slate-100 tracking-tight">ACCOUNT MANAGEMENT</h1>
      </div>

      <div className="bg-[#0f172a] border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
          <Fingerprint size={16} className="text-amber-400" />
          <h2 className="text-slate-200 text-sm font-medium">Vetting Verification Registry</h2>
        </div>

        {loading ? (
          <p className="font-mono text-xs text-slate-500 animate-pulse">Syncing federal registry...</p>
        ) : (
          <div className="p-4 border rounded-xl border-slate-800 bg-[#090d16] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider">Trust Score:</span>
                {profile?.nin_verified ? (
                  <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold bg-green-500/10 text-green-400 px-2 py-0.5 rounded-full uppercase">
                    <CheckCircle2 size={10} /> Tier 2 Verified
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded-full uppercase">
                    Pending NIN Link
                  </span>
                )}
              </div>
              <p className="text-sm font-medium text-slate-200">{profile?.full_name || profile?.display_name || "Unknown Identity"}</p>
              <p className="text-xs text-slate-500 font-mono">NIN: {profile?.nin_token || "Unregistered"}</p>
            </div>
            <div className="text-right text-xs font-mono text-slate-500 border-t sm:border-t-0 sm:border-l border-slate-800 pt-3 sm:pt-0 sm:pl-4">
              <span className="block text-[10px] uppercase text-slate-600 font-bold tracking-wider">Dated Authorization</span>
              {profile?.verified_at ? new Date(profile.verified_at).toLocaleDateString() : "N/A"}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}