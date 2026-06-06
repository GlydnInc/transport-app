// src/app/clique/messages/page.tsx
"use client";
export const dynamic = 'force-dynamic';

import React, { useState, useEffect, useRef, useCallback } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { Send, Lock } from "lucide-react";

interface Message {
  id: string;
  sender_id: string;
  recipient_id: string;
  content: string;
  encrypted: boolean;
  created_at: string;
  sender_handle?: string;
}

interface Conversation {
  partnerId: string;
  partnerHandle: string;
  lastMessage: string;
  lastAt: string;
  unread: number;
}

export default function CliqueMessagesPage() {
  const [userId, setUserId]               = useState<string | null>(null);
  const [userHandle, setUserHandle]       = useState("");
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activePartner, setActivePartner] = useState<string | null>(null);
  const [activeHandle, setActiveHandle]   = useState("");
  const [messages, setMessages]           = useState<Message[]>([]);
  const [draft, setDraft]                 = useState("");
  const [sending, setSending]             = useState(false);
  const [encryptOpt, setEncryptOpt]       = useState(false);
  const [loading, setLoading]             = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) return;
      setUserId(user.id);
      const { data: profile } = await (supabase as any)
        .from("profiles").select("clique_handle, display_name").eq("id", user.id).single();
      setUserHandle(profile?.clique_handle ?? profile?.display_name ?? user.id.slice(0, 8));

      // Load distinct conversations
      const { data: msgs } = await (supabase as any)
        .from("clique_messages")
        .select("sender_id, recipient_id, content, created_at")
        .or(`sender_id.eq.${user.id},recipient_id.eq.${user.id}`)
        .order("created_at", { ascending: false })
        .limit(200);

      if (msgs) {
        // Deduplicate into conversations
        const partnerMap = new Map<string, Conversation>();
        for (const m of msgs as Message[]) {
          const partnerId = m.sender_id === user.id ? m.recipient_id : m.sender_id;
          if (!partnerMap.has(partnerId)) {
            partnerMap.set(partnerId, {
              partnerId,
              partnerHandle: partnerId.slice(0, 8),
              lastMessage: m.content,
              lastAt: m.created_at,
              unread: 0,
            });
          }
        }
        setConversations(Array.from(partnerMap.values()));
      }
      setLoading(false);
    });
  }, [supabase]);

  const loadThread = useCallback(async (partnerId: string) => {
    if (!userId) return;
    const { data } = await (supabase as any)
      .from("clique_messages")
      .select("id, sender_id, recipient_id, content, encrypted, created_at")
      .or(
        `and(sender_id.eq.${userId},recipient_id.eq.${partnerId}),` +
        `and(sender_id.eq.${partnerId},recipient_id.eq.${userId})`
      )
      .order("created_at", { ascending: true })
      .limit(100);
    setMessages(data ?? []);
    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
  }, [userId, supabase]);

  useEffect(() => {
    if (!activePartner || !userId) return;
    loadThread(activePartner);

    // Realtime for this thread
    const channel = (supabase as any)
      .channel(`clique_dm_${userId}_${activePartner}`)
      .on("postgres_changes", {
        event: "INSERT", schema: "public", table: "clique_messages",
        filter: `recipient_id=eq.${userId}`,
      }, (payload: any) => {
        if (payload.new.sender_id === activePartner) {
          setMessages((prev) => [...prev, payload.new as Message]);
          setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
        }
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [activePartner, userId, loadThread, supabase]);

  async function sendMessage() {
    if (!draft.trim() || !userId || !activePartner) return;
    setSending(true);
    const msg = {
      sender_id:    userId,
      recipient_id: activePartner,
      content:      draft.trim(),
      encrypted:    encryptOpt,
    };
    const { data: sent } = await (supabase as any)
      .from("clique_messages").insert(msg).select().single();
    if (sent) {
      setMessages((prev) => [...prev, sent as Message]);
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
    }
    setDraft("");
    setSending(false);
  }

  function timeLabel(iso: string): string {
    const d = new Date(iso);
    return d.toLocaleTimeString("en-NG", { hour: "2-digit", minute: "2-digit" });
  }

  return (
    <div className="space-y-4">
      <div>
        <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-slate-500 mb-1">Clique</p>
        <h1 className="text-2xl font-black uppercase tracking-tight text-slate-100">Messages</h1>
        <p className="text-[10px] font-mono text-slate-600 mt-1">Direct messages require mutual follows on both sides.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 min-h-[500px]">
        {/* Conversations list */}
        <div className="rounded-xl border border-slate-800 bg-[#0f172a] overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b border-slate-800">
            <h2 className="text-[10px] font-black uppercase tracking-widest text-slate-500">Conversations</h2>
          </div>
          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <p className="p-4 text-xs font-mono text-slate-600 animate-pulse">Loading…</p>
            ) : conversations.length === 0 ? (
              <p className="p-4 text-xs font-mono text-slate-600">No conversations yet.</p>
            ) : (
              conversations.map((conv) => (
                <button key={conv.partnerId}
                  onClick={() => { setActivePartner(conv.partnerId); setActiveHandle(conv.partnerHandle); }}
                  className={`w-full text-left px-4 py-3 border-b border-slate-800 hover:bg-slate-800/40 transition-colors ${activePartner === conv.partnerId ? "bg-amber-500/5 border-l-2 border-l-amber-500" : ""}`}>
                  <p className="text-xs font-bold text-slate-200">@{conv.partnerHandle}</p>
                  <p className="text-[10px] text-slate-500 truncate mt-0.5">{conv.lastMessage}</p>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Message thread */}
        <div className="md:col-span-2 rounded-xl border border-slate-800 bg-[#0f172a] flex flex-col">
          {!activePartner ? (
            <div className="flex-1 flex items-center justify-center p-8">
              <p className="text-xs font-mono text-slate-600 uppercase tracking-widest text-center">
                Select a conversation or start a new one from a profile.
              </p>
            </div>
          ) : (
            <>
              <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
                <p className="text-sm font-bold text-slate-200">@{activeHandle}</p>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input type="checkbox" checked={encryptOpt}
                    onChange={(e) => setEncryptOpt(e.target.checked)}
                    className="w-3.5 h-3.5 accent-emerald-500" />
                  <Lock size={11} className={encryptOpt ? "text-emerald-500" : "text-slate-600"} />
                  <span className="text-[10px] font-mono text-slate-500 uppercase">E2E</span>
                </label>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-[320px] max-h-[400px]">
                {messages.map((msg) => {
                  const mine = msg.sender_id === userId;
                  return (
                    <div key={msg.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                      <div className={`max-w-[75%] rounded-2xl px-4 py-2.5 space-y-0.5 ${mine ? "bg-amber-500/10 border border-amber-500/20" : "bg-slate-800 border border-slate-700"}`}>
                        {msg.encrypted && (
                          <div className="flex items-center gap-1 mb-1">
                            <Lock size={9} className="text-emerald-500" />
                            <span className="text-[8px] font-mono text-emerald-500 uppercase">Encrypted</span>
                          </div>
                        )}
                        <p className="text-sm text-slate-200 leading-relaxed">{msg.content}</p>
                        <p className={`text-[10px] font-mono ${mine ? "text-amber-500/50 text-right" : "text-slate-600"}`}>{timeLabel(msg.created_at)}</p>
                      </div>
                    </div>
                  );
                })}
                <div ref={bottomRef} />
              </div>

              <div className="p-4 border-t border-slate-800 flex items-center gap-3">
                <input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
                  placeholder="Type a message…"
                  maxLength={1000}
                  className="flex-1 bg-[#090d16] border border-slate-800 rounded-lg px-4 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:border-amber-500/50 focus:outline-none"
                />
                <button onClick={sendMessage} disabled={sending || !draft.trim()}
                  className="p-2.5 rounded-lg bg-amber-500 text-[#090d16] hover:bg-amber-400 transition-colors disabled:opacity-40">
                  <Send size={15} />
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}