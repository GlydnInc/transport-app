// src/app/clique/communities/page.tsx
"use client";
export const dynamic = 'force-dynamic';

import React, { useState, useEffect, useCallback } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { Users, Lock, Globe } from "lucide-react";

interface Community {
  id: string;
  name: string;
  description: string | null;
  creator_id: string;
  member_count: number;
  is_private: boolean;
  community_tag: string | null;
  created_at: string;
}

const MAX_COMMUNITY_MEMBERS = 10_000;

export default function CliqueCommunitiesPage() {
  const [communities, setCommunities] = useState<Community[]>([]);
  const [loading, setLoading]         = useState(true);
  const [userId, setUserId]           = useState<string | null>(null);
  const [creating, setCreating]       = useState(false);
  const [form, setForm]               = useState({ name: "", description: "", tag: "", isPrivate: false });
  const [joining, setJoining]         = useState<string | null>(null);
  const [showCreate, setShowCreate]   = useState(false);

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const loadCommunities = useCallback(async () => {
    const { data } = await (supabase as any)
      .from("clique_communities")
      .select("id, name, description, creator_id, member_count, is_private, community_tag, created_at")
      .order("member_count", { ascending: false })
      .limit(50);
    setCommunities(data ?? []);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => { if (user) setUserId(user.id); });
    loadCommunities();
  }, [loadCommunities, supabase]);

  async function createCommunity() {
    if (!userId || !form.name.trim()) return;
    setCreating(true);
    const { data: community } = await (supabase as any)
      .from("clique_communities")
      .insert({
        name:          form.name.trim(),
        description:   form.description.trim() || null,
        creator_id:    userId,
        member_count:  1,
        is_private:    form.isPrivate,
        community_tag: form.tag.trim() || null,
      })
      .select()
      .single();

    if (community) {
      // Auto-join as creator
      await (supabase as any).from("clique_community_members").insert({
        community_id: community.id,
        user_id:      userId,
        role:         "ADMIN",
      });
      setCommunities((prev) => [community, ...prev]);
    }
    setForm({ name: "", description: "", tag: "", isPrivate: false });
    setShowCreate(false);
    setCreating(false);
  }

  async function joinCommunity(communityId: string, currentCount: number) {
    if (!userId) return;
    if (currentCount >= MAX_COMMUNITY_MEMBERS) return;
    setJoining(communityId);
    const { error } = await (supabase as any)
      .from("clique_community_members")
      .insert({ community_id: communityId, user_id: userId, role: "MEMBER" });

    if (!error) {
      await (supabase as any)
        .from("clique_communities")
        .update({ member_count: currentCount + 1 })
        .eq("id", communityId);
      setCommunities((prev) =>
        prev.map((c) => c.id === communityId ? { ...c, member_count: c.member_count + 1 } : c)
      );
    }
    setJoining(null);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-slate-500 mb-1">Clique</p>
          <h1 className="text-2xl font-black uppercase tracking-tight text-slate-100">Communities</h1>
        </div>
        {userId && (
          <button onClick={() => setShowCreate(!showCreate)}
            className="shrink-0 px-4 py-2 rounded-lg bg-amber-500 text-[#090d16] text-xs font-black uppercase tracking-widest hover:bg-amber-400 transition-colors">
            + Create
          </button>
        )}
      </div>

      {/* Create form */}
      {showCreate && (
        <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-5 space-y-3">
          <h2 className="text-xs font-black uppercase tracking-widest text-amber-500">New Community</h2>
          <input
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            placeholder="Community name"
            maxLength={60}
            className="w-full bg-[#090d16] border border-slate-800 rounded-lg px-4 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:border-amber-500/50 focus:outline-none"
          />
          <input
            value={form.description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            placeholder="Description (optional)"
            maxLength={200}
            className="w-full bg-[#090d16] border border-slate-800 rounded-lg px-4 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:border-amber-500/50 focus:outline-none"
          />
          <input
            value={form.tag}
            onChange={(e) => setForm((p) => ({ ...p, tag: e.target.value.replace(/[^a-zA-Z0-9]/g, "") }))}
            placeholder="#Tag (optional)"
            maxLength={32}
            className="w-full bg-[#090d16] border border-slate-800 rounded-lg px-4 py-2.5 text-sm text-slate-300 placeholder-slate-600 focus:border-amber-500/50 focus:outline-none font-mono"
          />
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.isPrivate}
              onChange={(e) => setForm((p) => ({ ...p, isPrivate: e.target.checked }))}
              className="w-4 h-4 accent-amber-500" />
            <span className="text-xs text-slate-400 font-mono">Private community</span>
          </label>
          <p className="text-[10px] text-slate-600 font-mono">Max {MAX_COMMUNITY_MEMBERS.toLocaleString()} members per community.</p>
          <div className="flex gap-3">
            <button onClick={() => setShowCreate(false)}
              className="flex-1 rounded-lg border border-slate-700 py-2.5 text-xs font-bold text-slate-400 uppercase tracking-widest hover:border-slate-500 transition-colors">
              Cancel
            </button>
            <button onClick={createCommunity} disabled={creating || !form.name.trim()}
              className="flex-1 rounded-lg bg-amber-500 py-2.5 text-xs font-black text-[#090d16] uppercase tracking-widest hover:bg-amber-400 transition-colors disabled:opacity-40">
              {creating ? "Creating…" : "Create"}
            </button>
          </div>
        </div>
      )}

      {/* List */}
      {loading ? (
        <div className="rounded-xl border border-slate-800 bg-[#0f172a] p-8 text-center">
          <p className="text-xs font-mono text-slate-500 animate-pulse uppercase tracking-widest">Loading communities…</p>
        </div>
      ) : communities.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-800 p-8 text-center">
          <p className="text-xs font-mono text-slate-600 uppercase tracking-widest">No communities yet. Create the first one.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {communities.map((c) => (
            <div key={c.id} className="rounded-xl border border-slate-800 bg-[#0f172a] p-5 flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex items-center gap-2">
                  {c.is_private ? <Lock size={12} className="text-amber-500 shrink-0" /> : <Globe size={12} className="text-slate-500 shrink-0" />}
                  <p className="text-sm font-bold text-slate-200 truncate">{c.name}</p>
                  {c.community_tag && <span className="text-[10px] font-mono text-amber-500 shrink-0">#{c.community_tag}</span>}
                </div>
                {c.description && <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">{c.description}</p>}
                <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-600">
                  <Users size={10} />
                  <span>{c.member_count.toLocaleString()} / {MAX_COMMUNITY_MEMBERS.toLocaleString()}</span>
                  {c.member_count >= MAX_COMMUNITY_MEMBERS && <span className="text-red-400 ml-1">FULL</span>}
                </div>
              </div>
              {userId && (
                <button
                  onClick={() => joinCommunity(c.id, c.member_count)}
                  disabled={joining === c.id || c.member_count >= MAX_COMMUNITY_MEMBERS}
                  className="shrink-0 px-4 py-2 rounded-lg border border-slate-700 text-xs font-bold text-slate-300 uppercase tracking-widest hover:border-amber-500/40 hover:text-amber-500 transition-colors disabled:opacity-40"
                >
                  {joining === c.id ? "Joining…" : "Join"}
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}