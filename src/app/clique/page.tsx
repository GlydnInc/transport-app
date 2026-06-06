// src/app/clique/page.tsx
"use client";
export const dynamic = 'force-dynamic';

import React, { useState, useEffect, useCallback } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { Heart, MessageCircle, Repeat2, Send } from "lucide-react";

interface Post {
  id: string;
  author_id: string;
  handle: string;
  display_name: string;
  content: string;
  likes: number;
  reposts: number;
  comments: number;
  created_at: string;
  community_tag: string | null;
}

export default function CliqueFeedPage() {
  const [posts, setPosts]       = useState<Post[]>([]);
  const [content, setContent]   = useState("");
  const [tag, setTag]           = useState("");
  const [loading, setLoading]   = useState(true);
  const [posting, setPosting]   = useState(false);
  const [userId, setUserId]     = useState<string | null>(null);
  const [handle, setHandle]     = useState<string>("");

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const loadFeed = useCallback(async () => {
    const { data } = await (supabase as any)
      .from("clique_posts")
      .select("id, author_id, handle, display_name, content, likes, reposts, comments, created_at, community_tag")
      .order("created_at", { ascending: false })
      .limit(50);
    setPosts(data ?? []);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) return;
      setUserId(user.id);
      // Load handle from profiles
      (supabase as any)
        .from("profiles")
        .select("clique_handle, display_name")
        .eq("id", user.id)
        .single()
        .then(({ data }: { data: any }) => {
          setHandle(data?.clique_handle ?? data?.display_name ?? "");
        });
    });
    loadFeed();

    // Realtime subscription for new posts
    const channel = (supabase as any)
      .channel("clique_feed")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "clique_posts" },
        (payload: any) => setPosts((prev) => [payload.new as Post, ...prev])
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [loadFeed, supabase]);

  async function handlePost() {
    if (!content.trim() || !userId) return;
    setPosting(true);
    await (supabase as any).from("clique_posts").insert({
      author_id:     userId,
      handle:        handle || userId.slice(0, 8),
      display_name:  handle || "Cruiser",
      content:       content.trim(),
      community_tag: tag.trim() || null,
      likes:         0,
      reposts:       0,
      comments:      0,
    });
    setContent("");
    setTag("");
    setPosting(false);
  }

  async function handleLike(postId: string, current: number) {
    await (supabase as any)
      .from("clique_posts")
      .update({ likes: current + 1 })
      .eq("id", postId);
    setPosts((prev) => prev.map((p) => p.id === postId ? { ...p, likes: p.likes + 1 } : p));
  }

  function timeAgo(iso: string): string {
    const secs = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
    if (secs < 60) return `${secs}s`;
    if (secs < 3600) return `${Math.floor(secs / 60)}m`;
    if (secs < 86400) return `${Math.floor(secs / 3600)}h`;
    return `${Math.floor(secs / 86400)}d`;
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-slate-500 mb-1">Clique</p>
        <h1 className="text-2xl font-black uppercase tracking-tight text-slate-100">Feed</h1>
      </div>

      {/* Compose */}
      {userId && (
        <div className="rounded-xl border border-slate-800 bg-[#0f172a] p-5 space-y-3">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="What's on your Corridor today?"
            maxLength={500}
            rows={3}
            className="w-full bg-[#090d16] border border-slate-800 rounded-lg px-4 py-3 text-sm text-slate-200 placeholder-slate-600 focus:border-amber-500/50 focus:outline-none resize-none"
          />
          <div className="flex items-center gap-3">
            <input
              value={tag}
              onChange={(e) => setTag(e.target.value.replace(/[^a-zA-Z0-9]/g, ""))}
              placeholder="#CorridorTag"
              maxLength={32}
              className="flex-1 bg-[#090d16] border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-300 placeholder-slate-600 focus:border-amber-500/50 focus:outline-none font-mono"
            />
            <button
              onClick={handlePost}
              disabled={posting || !content.trim()}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-500 text-[#090d16] text-xs font-black uppercase tracking-widest hover:bg-amber-400 transition-colors disabled:opacity-40"
            >
              <Send size={12} />
              {posting ? "Posting…" : "Post"}
            </button>
          </div>
          <p className="text-[10px] text-slate-600 font-mono">{content.length}/500</p>
        </div>
      )}

      {/* Feed */}
      {loading ? (
        <div className="rounded-xl border border-slate-800 bg-[#0f172a] p-8 text-center">
          <p className="text-xs font-mono text-slate-500 animate-pulse uppercase tracking-widest">Loading feed…</p>
        </div>
      ) : posts.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-800 p-8 text-center">
          <p className="text-xs font-mono text-slate-600 uppercase tracking-widest">No posts yet. Be the first on the Corridor.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {posts.map((post) => (
            <div key={post.id} className="rounded-xl border border-slate-800 bg-[#0f172a] p-5 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0">
                    <span className="text-xs font-black text-amber-500">{(post.handle || post.display_name).slice(0, 2).toUpperCase()}</span>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-200">@{post.handle || post.display_name}</p>
                    {post.community_tag && (
                      <p className="text-[10px] font-mono text-amber-500">#{post.community_tag}</p>
                    )}
                  </div>
                </div>
                <span className="text-[10px] font-mono text-slate-600 shrink-0">{timeAgo(post.created_at)}</span>
              </div>

              <p className="text-sm text-slate-300 leading-relaxed">{post.content}</p>

              <div className="flex items-center gap-5 pt-1 border-t border-slate-800">
                <button onClick={() => handleLike(post.id, post.likes)}
                  className="flex items-center gap-1.5 text-slate-500 hover:text-red-400 transition-colors text-xs font-mono">
                  <Heart size={13} />{post.likes}
                </button>
                <button className="flex items-center gap-1.5 text-slate-500 hover:text-emerald-400 transition-colors text-xs font-mono">
                  <Repeat2 size={13} />{post.reposts}
                </button>
                <button className="flex items-center gap-1.5 text-slate-500 hover:text-amber-400 transition-colors text-xs font-mono">
                  <MessageCircle size={13} />{post.comments}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}