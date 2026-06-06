// src/app/cliqque/page.tsx
'use client';
export const dynamic = 'force-dynamic';

import { useState, useEffect, useCallback } from 'react';
import { createBrowserClient } from '@supabase/ssr';
import {
  Users, Plus, Star, Clock, MapPin, ChevronRight,
  Shield, Zap, Crown, AlertTriangle, CheckCircle2,
} from 'lucide-react';
import type { CliqqueTier, CliqqueVehicleClass, BillSplit } from '@/lib/cliqque/eligibility';
import {
  canJoinTier,
  getAcceptanceWindowHours,
  computeBillSplit,
  computeCliqqueLoyaltyPoints,
  requiresCombinedGroups,
} from '@/lib/cliqque/eligibility';

// ── Types ──────────────────────────────────────────────────────────────────────

interface CliqqueGroup {
  id:           string;
  name:         string;
  tag:          string;
  min_tier:     CliqqueTier;
  max_members:  number;
  vehicle_class: CliqqueVehicleClass;
  is_active:    boolean;
  expires_at:   string;
  member_count: number;
}

interface UserProfile {
  id:                  string;
  display_name:        string;
  clique_tier:         CliqqueTier | null;
  cliqque_group_count: number;
}

// ── Tier display ───────────────────────────────────────────────────────────────

const TIER_STYLES: Record<CliqqueTier, { label: string; color: string; bg: string; icon: typeof Crown }> = {
  GOLD:     { label: 'Gold',     color: 'text-amber-400',  bg: 'bg-amber-500/15 border-amber-500/30',   icon: Crown  },
  DIAMOND:  { label: 'Diamond',  color: 'text-sky-400',    bg: 'bg-sky-500/15 border-sky-500/30',       icon: Star   },
  PLATINUM: { label: 'Platinum', color: 'text-violet-400', bg: 'bg-violet-500/15 border-violet-500/30', icon: Shield },
};

const VEHICLE_LABELS: Record<CliqqueVehicleClass, string> = {
  CHARTER_SEDAN:       'Sedan Charter',
  CHARTER_SUV:         'SUV Charter',
  CHARTER_MPV:         'MPV Charter',
  CHARTER_MICROBUS:    'Microbus Charter',
  CHARTER_MINIBUS:     'Minibus Charter',
  CHARTER_MIDIBUS:     'Midibus (Combined)',
  CHARTER_TRANSIT_BUS: 'Transit Bus (Combined)',
};

// ── Supabase client ────────────────────────────────────────────────────────────

function getSupabase() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}

// ── Create Group Modal ─────────────────────────────────────────────────────────

function CreateGroupModal({
  profile,
  onClose,
  onCreated,
}: {
  profile:    UserProfile;
  onClose:    () => void;
  onCreated:  () => void;
}) {
  const [name, setName]               = useState('');
  const [tag, setTag]                 = useState('');
  const [vehicleClass, setVehicleClass] = useState<CliqqueVehicleClass>('CHARTER_SEDAN');
  const [maxMembers, setMaxMembers]   = useState(4);
  const [loading, setLoading]         = useState(false);
  const [error, setError]             = useState<string | null>(null);

  const userTier = profile.clique_tier;

  async function handleCreate() {
    if (!name.trim() || !tag.trim()) {
      setError('Name and tag are required.');
      return;
    }
    if (!/^[A-Za-z0-9_]{2,32}$/.test(tag)) {
      setError('Tag must be 2–32 alphanumeric characters or underscores.');
      return;
    }
    if (profile.cliqque_group_count >= 4) {
      setError('Maximum 4 Cliqque groups per Cruiser reached.');
      return;
    }
    setLoading(true);
    setError(null);
    const supabase = getSupabase();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setError('Not authenticated.'); setLoading(false); return; }

    const { error: insertError } = await (supabase as any)
      .from('cliqque_groups')
      .insert({
        name,
        tag,
        min_tier:      userTier ?? 'GOLD',
        founder_id:    user.id,
        max_members:   maxMembers,
        vehicle_class: vehicleClass,
      });

    if (insertError) {
      setError(insertError.message.includes('unique') ? '#Tag already taken.' : insertError.message);
      setLoading(false);
      return;
    }

    // Add founder as first member
    const { data: group } = await (supabase as any)
      .from('cliqque_groups')
      .select('id')
      .eq('tag', tag)
      .single();

    if (group) {
      await (supabase as any).from('cliqque_members').insert({
        group_id:    group.id,
        user_id:     user.id,
        tier_at_join: userTier ?? 'GOLD',
      });
      await (supabase as any)
        .from('profiles')
        .update({ cliqque_group_count: profile.cliqque_group_count + 1 })
        .eq('id', user.id);
    }

    setLoading(false);
    onCreated();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-700/60 bg-[#0f172a] p-6 flex flex-col gap-5">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-100">Create Cliqque</h2>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-300 text-xl leading-none">×</button>
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-lg bg-rose-950/40 border border-rose-500/30 px-3 py-2 text-sm text-rose-400">
            <AlertTriangle size={14} />
            {error}
          </div>
        )}

        <div className="flex flex-col gap-3">
          <div>
            <label className="block text-xs text-slate-400 mb-1 font-medium uppercase tracking-wide">Group Name</label>
            <input
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. Lagos Executives"
              maxLength={60}
              className="w-full rounded-xl bg-slate-800/60 border border-slate-700/50 px-4 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-amber-500/60"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1 font-medium uppercase tracking-wide"># Cliqque Tag</label>
            <div className="flex items-center gap-2 rounded-xl bg-slate-800/60 border border-slate-700/50 px-4 py-2.5">
              <span className="text-amber-500 font-bold text-sm">#</span>
              <input
                value={tag}
                onChange={e => setTag(e.target.value.replace(/[^A-Za-z0-9_]/g, ''))}
                placeholder="LagosBaddie"
                maxLength={32}
                className="flex-1 bg-transparent text-sm text-slate-200 placeholder-slate-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1 font-medium uppercase tracking-wide">Vehicle Class</label>
            <select
              value={vehicleClass}
              onChange={e => setVehicleClass(e.target.value as CliqqueVehicleClass)}
              className="w-full rounded-xl bg-slate-800/60 border border-slate-700/50 px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-amber-500/60"
            >
              {(Object.entries(VEHICLE_LABELS) as [CliqqueVehicleClass, string][]).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
            {requiresCombinedGroups(vehicleClass) && (
              <p className="text-[11px] text-amber-400 mt-1">
                ⚠ This vehicle requires 2–4 Cliqques to combine at booking time.
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1 font-medium uppercase tracking-wide">Max Members (2–10)</label>
            <input
              type="number"
              min={2}
              max={10}
              value={maxMembers}
              onChange={e => setMaxMembers(Math.min(10, Math.max(2, Number(e.target.value))))}
              className="w-full rounded-xl bg-slate-800/60 border border-slate-700/50 px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-amber-500/60"
            />
          </div>
        </div>

        <div className="flex gap-3 pt-1">
          <button
            onClick={onClose}
            className="flex-1 rounded-xl border border-slate-700/50 py-2.5 text-sm text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleCreate}
            disabled={loading}
            className="flex-1 rounded-xl bg-amber-500 py-2.5 text-sm font-bold text-[#090d16] hover:bg-amber-400 disabled:opacity-50 transition-colors"
          >
            {loading ? 'Creating…' : 'Create Cliqque'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Group Card ─────────────────────────────────────────────────────────────────

function GroupCard({ group, userTier }: { group: CliqqueGroup; userTier: CliqqueTier | null }) {
  const tierStyle  = TIER_STYLES[group.min_tier];
  const TierIcon   = tierStyle.icon;
  const expiresIn  = Math.ceil((new Date(group.expires_at).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  const isExpiring = expiresIn <= 30;

  return (
    <div className="rounded-2xl border border-slate-700/50 bg-[#0f172a] p-5 flex flex-col gap-4 hover:border-slate-600/70 transition-colors">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-sm font-bold text-slate-100 truncate">{group.name}</h3>
            <span className="text-amber-500 text-xs font-semibold shrink-0">#{group.tag}</span>
          </div>
          <div className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${tierStyle.bg} ${tierStyle.color}`}>
            <TierIcon size={10} />
            {tierStyle.label} Tier
          </div>
        </div>
        <ChevronRight size={16} className="text-slate-600 shrink-0 mt-0.5" />
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="flex items-center gap-1.5 text-slate-400">
          <Users size={12} className="text-slate-500" />
          {group.member_count}/{group.max_members} members
        </div>
        <div className="flex items-center gap-1.5 text-slate-400">
          <Zap size={12} className="text-slate-500" />
          {VEHICLE_LABELS[group.vehicle_class]}
        </div>
        <div className={`flex items-center gap-1.5 col-span-2 ${isExpiring ? 'text-amber-400' : 'text-slate-500'}`}>
          <Clock size={12} />
          {isExpiring ? `Expires in ${expiresIn} days` : `Valid for ${expiresIn} days`}
        </div>
      </div>

      <div className="flex items-center gap-2 pt-1 border-t border-slate-700/40">
        <div className="flex items-center gap-1 text-[11px] text-emerald-400">
          <CheckCircle2 size={11} />
          2× Loyalty Points
        </div>
        {requiresCombinedGroups(group.vehicle_class) && (
          <div className="flex items-center gap-1 text-[11px] text-amber-400 ml-auto">
            <Users size={11} />
            Combined booking
          </div>
        )}
      </div>
    </div>
  );
}

// ── Main Page ──────────────────────────────────────────────────────────────────

export default function CliqquePage() {
  const [profile, setProfile]         = useState<UserProfile | null>(null);
  const [groups, setGroups]           = useState<CliqqueGroup[]>([]);
  const [loading, setLoading]         = useState(true);
  const [showCreate, setShowCreate]   = useState(false);

  const supabase = getSupabase();

  const loadData = useCallback(async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setLoading(false); return; }

    const { data: prof } = await (supabase as any)
      .from('profiles')
      .select('id, display_name, clique_tier, cliqque_group_count')
      .eq('id', user.id)
      .single();

    setProfile(prof ?? null);

    // Fetch groups where user is an active member
    const { data: memberships } = await (supabase as any)
      .from('cliqque_members')
      .select('group_id')
      .eq('user_id', user.id)
      .eq('is_active', true);

    const groupIds = (memberships ?? []).map((m: { group_id: string }) => m.group_id);

    if (groupIds.length > 0) {
      const { data: groupData } = await (supabase as any)
        .from('cliqque_groups')
        .select('id, name, tag, min_tier, max_members, vehicle_class, is_active, expires_at')
        .in('id', groupIds)
        .eq('is_active', true);

      // Get member counts
      const enriched: CliqqueGroup[] = await Promise.all(
        ((groupData ?? []) as CliqqueGroup[]).map(async (g) => {
          const { count } = await (supabase as any)
            .from('cliqque_members')
            .select('id', { count: 'exact', head: true })
            .eq('group_id', g.id)
            .eq('is_active', true);
          return { ...g, member_count: count ?? 0 };
        }),
      );
      setGroups(enriched);
    } else {
      setGroups([]);
    }

    setLoading(false);
  }, [supabase]);

  useEffect(() => { loadData(); }, [loadData]);

  const userTier    = profile?.clique_tier ?? null;
  const tierStyle   = userTier ? TIER_STYLES[userTier] : null;
  const TierIcon    = tierStyle?.icon ?? Crown;
  const canCreate   = userTier !== null && (profile?.cliqque_group_count ?? 0) < 4;

  if (loading) {
    return (
      <div className="min-h-screen bg-[#090d16] flex items-center justify-center">
        <div className="flex gap-1">
          {[0, 1, 2].map(i => (
            <div key={i} className="w-2 h-2 bg-amber-500 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
          ))}
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-[#090d16] flex items-center justify-center">
        <p className="text-slate-500 text-sm">Sign in to access Cliqque.</p>
      </div>
    );
  }

  if (!userTier) {
    return (
      <div className="min-h-screen bg-[#090d16] flex flex-col items-center justify-center gap-4 px-6 text-center">
        <Crown size={32} className="text-amber-500/40" />
        <h2 className="text-lg font-bold text-slate-200">Gold Tier Required</h2>
        <p className="text-sm text-slate-500 max-w-xs leading-relaxed">
          Cliqque is an exclusive Cruise-sharing circle for Gold, Diamond, and Platinum members.
          Build your Clique presence to unlock your tier.
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#090d16]">
      {/* Header */}
      <header className="sticky top-0 z-[99999] border-b border-slate-700/50 bg-[#090d16]/95 backdrop-blur-[12px]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div>
            <h1 className="text-base font-black text-slate-100 tracking-tight">
              CLIQQUÉ
            </h1>
            <p className="text-[11px] text-slate-500 -mt-0.5">Exclusive Cruise Circles</p>
          </div>
          {tierStyle && (
            <div className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${tierStyle.bg} ${tierStyle.color}`}>
              <TierIcon size={11} />
              {tierStyle.label}
            </div>
          )}
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-6 flex flex-col gap-6">

        {/* Stats bar */}
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-xl border border-slate-700/50 bg-[#0f172a] px-4 py-3">
            <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">My Cliqques</p>
            <p className="text-2xl font-bold text-slate-100 mt-1">{profile.cliqque_group_count}<span className="text-xs text-slate-500">/4</span></p>
          </div>
          <div className="rounded-xl border border-slate-700/50 bg-[#0f172a] px-4 py-3">
            <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">Loyalty Bonus</p>
            <p className="text-2xl font-bold text-emerald-400 mt-1">2×</p>
          </div>
          <div className="rounded-xl border border-slate-700/50 bg-[#0f172a] px-4 py-3">
            <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">Tier</p>
            <p className={`text-lg font-bold mt-1 ${tierStyle?.color}`}>{tierStyle?.label}</p>
          </div>
        </div>

        {/* Create CTA */}
        {canCreate && (
          <button
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-3 w-full rounded-2xl border border-dashed border-amber-500/30 bg-amber-500/5 px-5 py-4 text-left hover:border-amber-500/50 hover:bg-amber-500/10 transition-colors group"
          >
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 flex items-center justify-center shrink-0">
              <Plus size={16} className="text-amber-500" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-200">Create a Cliqque</p>
              <p className="text-xs text-slate-500">Start an exclusive Cruise circle · {4 - profile.cliqque_group_count} slot{4 - profile.cliqque_group_count !== 1 ? 's' : ''} remaining</p>
            </div>
          </button>
        )}

        {/* Groups list */}
        {groups.length > 0 ? (
          <div className="flex flex-col gap-3">
            <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Your Cliqques</h2>
            {groups.map(group => (
              <GroupCard key={group.id} group={group} userTier={userTier} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
            <Users size={28} className="text-slate-700" />
            <p className="text-sm font-semibold text-slate-400">No Cliqques yet</p>
            <p className="text-xs text-slate-600 max-w-xs leading-relaxed">
              Create your first exclusive Cruise circle or wait for an invitation from a fellow {tierStyle?.label} member.
            </p>
          </div>
        )}

        {/* How it works */}
        <div className="rounded-2xl border border-slate-700/40 bg-[#0f172a] p-5">
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">How Cliqque Works</h3>
          <div className="flex flex-col gap-3">
            {[
              { icon: Shield, label: 'Exclusive circles',   desc: 'Mutual Clique follows required for all members.' },
              { icon: Crown,  label: 'Gold tier and above', desc: 'Gold, Diamond & Platinum members only. Tier rules apply.' },
              { icon: MapPin, label: 'Charter class only',  desc: 'Private cabin — Sedan to Transit Bus. Never shared with strangers.' },
              { icon: Star,   label: 'Double loyalty',      desc: 'Every Cliqque Cruise earns 2× loyalty points for all members.' },
              { icon: Clock,  label: 'Acceptance windows',  desc: '3h (1–7 days out) · 24h (8–21 days) · 72h (22+ days).' },
            ].map(({ icon: Icon, label, desc }) => (
              <div key={label} className="flex items-start gap-3">
                <div className="w-7 h-7 rounded-lg bg-slate-800/60 flex items-center justify-center shrink-0 mt-0.5">
                  <Icon size={13} className="text-amber-500" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-300">{label}</p>
                  <p className="text-[11px] text-slate-500 leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

      </main>

      {showCreate && profile && (
        <CreateGroupModal
          profile={profile}
          onClose={() => setShowCreate(false)}
          onCreated={() => { setShowCreate(false); loadData(); }}
        />
      )}
    </div>
  );
}