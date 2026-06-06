// src/app/clique/profile/page.tsx
"use client";
export const dynamic = 'force-dynamic';

import React, { useState, useEffect } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { CheckCircle2, AlertTriangle } from "lucide-react";

const MAX_HANDLE_CHANGES_PER_YEAR = 4;
const HANDLE_REGEX = /^[a-zA-Z0-9_]{3,20}$/;

export default function CliqueProfilePage() {
  const [handle, setHandle]       = useState("");
  const [newHandle, setNewHandle] = useState("");
  const [changesThisYear, setChangesThisYear] = useState(0);
  const [checking, setChecking]   = useState(false);
  const [saving, setSaving]       = useState(false);
  const [available, setAvailable] = useState<boolean | null>(null);
  const [error, setError]         = useState<string | null>(null);
  const [success, setSuccess]     = useState<string | null>(null);
  const [userId, setUserId]       = useState<string | null>(null);
  const [followers, setFollowers] = useState(0);
  const [following, setFollowing] = useState(0);

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) return;
      setUserId(user.id);

      const { data: profile } = await (supabase as any)
        .from("profiles")
        .select("clique_handle, clique_handle_changes_this_year")
        .eq("id", user.id)
        .single();

      if (profile) {
        setHandle(profile.clique_handle ?? "");
        setChangesThisYear(profile.clique_handle_changes_this_year ?? 0);
      }

      // Follower/following counts
      const [{ count: frs }, { count: fng }] = await Promise.all([
        (supabase as any).from("clique_follows").select("*", { count: "exact", head: true }).eq("following_id", user.id),
        (supabase as any).from("clique_follows").select("*", { count: "exact", head: true }).eq("follower_id", user.id),
      ]);
      setFollowers(frs ?? 0);
      setFollowing(fng ?? 0);
    });
  }, [supabase]);

  // Live handle availability check — debounced 600ms
  useEffect(() => {
    if (!newHandle || newHandle === handle) { setAvailable(null); return; }
    if (!HANDLE_REGEX.test(newHandle)) { setAvailable(null); return; }
    const t = setTimeout(async () => {
      setChecking(true);
      const { data } = await (supabase as any)
        .from("profiles")
        .select("id")
        .eq("clique_handle", newHandle)
        .single();
      setAvailable(!data);
      setChecking(false);
    }, 600);
    return () => clearTimeout(t);
  }, [newHandle, handle, supabase]);

  async function saveHandle() {
    if (!userId || !newHandle || !available) return;
    if (changesThisYear >= MAX_HANDLE_CHANGES_PER_YEAR) {
      setError(`Handle change limit reached (${MAX_HANDLE_CHANGES_PER_YEAR}/year).`);
      return;
    }
    if (!HANDLE_REGEX.test(newHandle)) {
      setError("Handle must be 3–20 characters: letters, numbers, underscores only.");
      return;
    }
    setSaving(true);
    setError(null);

    const { error: updateErr } = await (supabase as any)
      .from("profiles")
      .update({
        clique_handle: newHandle,
        clique_handle_changes_this_year: changesThisYear + 1,
      })
      .eq("id", userId);

    if (updateErr) {
      setError("Failed to update handle. Try again.");
    } else {
      setHandle(newHandle);
      setChangesThisYear((p) => p + 1);
      setNewHandle("");
      setAvailable(null);
      setSuccess("Handle updated successfully.");
      setTimeout(() => setSuccess(null), 4000);
    }
    setSaving(false);
  }

  const changesRemaining = MAX_HANDLE_CHANGES_PER_YEAR - changesThisYear;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-slate-500 mb-1">Clique / Identity</p>
        <h1 className="text-2xl font-black uppercase tracking-tight text-slate-100">My Clique Profile</h1>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-slate-800 bg-[#0f172a] p-4">
          <p className="text-[10px] font-mono uppercase tracking-widest text-slate-500 mb-1">Handle</p>
          <p className="text-lg font-black text-amber-500">@{handle || "—"}</p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-[#0f172a] p-4">
          <p className="text-[10px] font-mono uppercase tracking-widest text-slate-500 mb-1">Followers</p>
          <p className="text-lg font-black text-slate-200 tabular-nums">{followers}</p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-[#0f172a] p-4">
          <p className="text-[10px] font-mono uppercase tracking-widest text-slate-500 mb-1">Following</p>
          <p className="text-lg font-black text-slate-200 tabular-nums">{following}</p>
        </div>
      </div>

      {/* Handle change */}
      <div className="rounded-xl border border-slate-800 bg-[#0f172a] p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-black uppercase tracking-widest text-slate-400">Change Handle</h2>
          <span className={`text-[10px] font-mono ${changesRemaining <= 1 ? "text-red-400" : "text-slate-500"}`}>
            {changesRemaining} change{changesRemaining !== 1 ? "s" : ""} remaining this year
          </span>
        </div>

        {changesRemaining === 0 ? (
          <div className="rounded-lg border border-red-900/40 bg-red-950/20 p-4 flex items-center gap-2">
            <AlertTriangle size={14} className="text-red-400 shrink-0" />
            <p className="text-xs text-red-400 font-mono">Annual handle change limit reached. Resets on January 1st.</p>
          </div>
        ) : (
          <>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-sm font-mono">@</span>
              <input
                value={newHandle}
                onChange={(e) => { setNewHandle(e.target.value); setError(null); }}
                placeholder={handle || "new_handle"}
                maxLength={20}
                className="w-full bg-[#090d16] border border-slate-800 rounded-lg pl-8 pr-10 py-3 text-sm text-slate-200 placeholder-slate-600 focus:border-amber-500/50 focus:outline-none font-mono"
              />
              {newHandle && newHandle !== handle && HANDLE_REGEX.test(newHandle) && (
                <span className="absolute right-3 top-1/2 -translate-y-1/2">
                  {checking ? (
                    <span className="w-3 h-3 border border-t-transparent border-slate-400 rounded-full animate-spin block" />
                  ) : available === true ? (
                    <CheckCircle2 size={14} className="text-emerald-400" />
                  ) : available === false ? (
                    <AlertTriangle size={14} className="text-red-400" />
                  ) : null}
                </span>
              )}
            </div>

            {newHandle && !HANDLE_REGEX.test(newHandle) && (
              <p className="text-[10px] font-mono text-red-400">3–20 characters: letters, numbers, underscores only.</p>
            )}
            {available === false && <p className="text-[10px] font-mono text-red-400">Handle already taken.</p>}
            {available === true  && <p className="text-[10px] font-mono text-emerald-400">Handle is available.</p>}

            {error   && <p className="text-xs text-red-400 font-mono border border-red-900/40 bg-red-950/20 rounded-lg px-3 py-2">{error}</p>}
            {success && <p className="text-xs text-emerald-400 font-mono border border-emerald-900/40 bg-emerald-950/20 rounded-lg px-3 py-2">{success}</p>}

            <button
              onClick={saveHandle}
              disabled={saving || !available || !newHandle}
              className="w-full rounded-lg bg-amber-500 py-3 text-xs font-black uppercase tracking-widest text-[#090d16] hover:bg-amber-400 transition-colors disabled:opacity-40"
            >
              {saving ? "Saving…" : "Confirm Handle Change"}
            </button>

            <p className="text-[10px] text-slate-600 font-mono">
              Handle defaults to your Cruiser ID. Max {MAX_HANDLE_CHANGES_PER_YEAR} changes per calendar year.
            </p>
          </>
        )}
      </div>
    </div>
  );
}