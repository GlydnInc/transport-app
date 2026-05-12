// ─── CLIQUE CORE (ORIGINAL — UNCHANGED) ──────────────────────────────────────

export type CliqueRole = "FOUNDER" | "MEMBER";
export type CliqueStatus = "OPEN" | "FULL" | "ARCHIVED";

export interface CliqueMember {
  userId: string;
  displayName: string;
  avatarInitials: string;
  colour: string;
  role: CliqueRole;
  joinedAt: string;
  tripsWithClique: number;
  peerRating: number;
}

export interface CliqueRideRecord {
  rideId: string;
  bookingRef: string;
  date: string;
  originName: string;
  destinationName: string;
  memberIds: string[];
}

export interface Clique {
  id: string;
  name: string;
  inviteCode: string;
  status: CliqueStatus;
  maxMembers: number;
  members: CliqueMember[];
  rideHistory: CliqueRideRecord[];
  createdAt: string;
  updatedAt: string;
}

export interface JoinCliqueResult {
  success: boolean;
  clique?: Clique;
  error?: string;
}

export interface RideAgainSuggestion {
  clique: Clique;
  lastRide: CliqueRideRecord;
  suggestedOrigin: string;
  suggestedDestination: string;
  memberCount: number;
}

const MAX_CLIQUE_SIZE = 8;

export const MEMBER_COLOURS = [
  "#38bdf8", "#34d399", "#f59e0b", "#a78bfa",
  "#f472b6", "#fb923c", "#22d3ee", "#4ade80",
];

function genInviteCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
}

export function getInitials(name: string): string {
  return name.split(" ").map((n) => n[0]).join("").substring(0, 2).toUpperCase();
}

export function createClique(p: {
  founderUserId: string;
  founderDisplayName: string;
  cliqueName: string;
  maxMembers?: number;
}): Clique {
  const now = new Date().toISOString();
  const max = Math.min(p.maxMembers ?? MAX_CLIQUE_SIZE, MAX_CLIQUE_SIZE);
  return {
    id: "CLQ-" + Math.random().toString(36).substring(2, 9).toUpperCase(),
    name: p.cliqueName,
    inviteCode: genInviteCode(),
    status: "OPEN",
    maxMembers: max,
    members: [{
      userId: p.founderUserId,
      displayName: p.founderDisplayName,
      avatarInitials: getInitials(p.founderDisplayName),
      colour: MEMBER_COLOURS[0],
      role: "FOUNDER",
      joinedAt: now,
      tripsWithClique: 0,
      peerRating: 5.0,
    }],
    rideHistory: [],
    createdAt: now,
    updatedAt: now,
  };
}

export function joinClique(clique: Clique, p: { userId: string; displayName: string }): JoinCliqueResult {
  if (clique.status === "ARCHIVED") return { success: false, error: "This Clique has been archived." };
  if (clique.members.length >= clique.maxMembers) return { success: false, error: `Clique is full (${clique.maxMembers}/${clique.maxMembers}).` };
  if (clique.members.find((m) => m.userId === p.userId)) return { success: false, error: "You are already in this Clique." };
  const idx = clique.members.length % MEMBER_COLOURS.length;
  const updated: Clique = {
    ...clique,
    members: [...clique.members, {
      userId: p.userId,
      displayName: p.displayName,
      avatarInitials: getInitials(p.displayName),
      colour: MEMBER_COLOURS[idx],
      role: "MEMBER",
      joinedAt: new Date().toISOString(),
      tripsWithClique: 0,
      peerRating: 5.0,
    }],
    status: clique.members.length + 1 >= clique.maxMembers ? "FULL" : "OPEN",
    updatedAt: new Date().toISOString(),
  };
  return { success: true, clique: updated };
}

export function recordCliqueRide(clique: Clique, ride: Omit<CliqueRideRecord, "rideId">): Clique {
  const record: CliqueRideRecord = { rideId: "RIDE-" + Date.now(), ...ride };
  return {
    ...clique,
    members: clique.members.map((m) =>
      ride.memberIds.includes(m.userId) ? { ...m, tripsWithClique: m.tripsWithClique + 1 } : m
    ),
    rideHistory: [record, ...clique.rideHistory],
    updatedAt: new Date().toISOString(),
  };
}

export function getRideAgainSuggestions(cliques: Clique[]): RideAgainSuggestion[] {
  return cliques
    .filter((c) => c.rideHistory.length > 0 && c.status !== "ARCHIVED")
    .map((c) => ({
      clique: c,
      lastRide: c.rideHistory[0],
      suggestedOrigin: c.rideHistory[0].originName,
      suggestedDestination: c.rideHistory[0].destinationName,
      memberCount: c.members.length,
    }));
}

export function leaveClique(clique: Clique, userId: string): Clique {
  const member = clique.members.find((m) => m.userId === userId);
  if (!member) throw new Error("Not a member of this Clique.");
  if (member.role === "FOUNDER" && clique.members.length > 1) throw new Error("Transfer founder role before leaving.");
  const members = clique.members.filter((m) => m.userId !== userId);
  return {
    ...clique,
    members,
    status: members.length === 0 ? "ARCHIVED" : "OPEN",
    updatedAt: new Date().toISOString(),
  };
}

export function archiveClique(clique: Clique): Clique {
  return { ...clique, status: "ARCHIVED", updatedAt: new Date().toISOString() };
}

// ─── EXTENDED SOCIAL TYPES ────────────────────────────────────────────────────

export type LoyaltyClass = "BRONZE" | "SILVER" | "GOLD" | "DIAMOND" | "PLATINUM";

export interface SocialProfile {
  userId: string;
  verificationBadgeColor: string;
  loyaltyClass: LoyaltyClass;
  followersCount: number;
  followingCount: number;
  /** userIds present in BOTH this user's followers AND following lists */
  mutualFollowers: string[];
}

export const MAX_COMMUNITY_CHANNEL_MEMBERS = 1_000;

export interface CliqueChannel {
  id: string;
  name: string;
  /** Enforced hard cap: MAX_COMMUNITY_CHANNEL_MEMBERS (1,000) */
  memberCount: number;
  adminIds: string[];
  moderatorIds: string[];
}

export interface PostMetrics {
  likes: number;
  reposts: number;
  comments: number;
  quotes: number;
  reachCount: number;
}

// ─── MESSAGING GUARD-RAIL ─────────────────────────────────────────────────────

/**
 * Returns true ONLY when riderA exists in riderB's mutualFollowers
 * AND riderB exists in riderA's mutualFollowers (strict bidirectional mutual-follow).
 */
export function canDirectMessage(riderA: SocialProfile, riderB: SocialProfile): boolean {
  return (
    riderA.mutualFollowers.includes(riderB.userId) &&
    riderB.mutualFollowers.includes(riderA.userId)
  );
}

// ─── 30-DAY LOYALTY EVALUATION ENGINE ────────────────────────────────────────

type RideCategory = "economy" | "business" | "first" | "premium";

interface RideEntry {
  category: RideCategory;
}

interface LoyaltyEvaluation {
  tier: LoyaltyClass;
  badgeColor: string;
  expiresAt: string;
}

const LOYALTY_BADGE_COLORS: Record<LoyaltyClass, string> = {
  BRONZE:   "#cd7f32",
  SILVER:   "#c0c0c0",
  GOLD:     "#ffd700",
  DIAMOND:  "#b9f2ff",
  PLATINUM: "#e5e4e2",
};

/**
 * Evaluates a rider's previous 30-day ride pool against aviation-tier thresholds.
 *
 * Precedence (highest first):
 *   PLATINUM : 100% first-class AND 100% premium
 *   DIAMOND  : ≥50% first-class AND ≥50% premium
 *   GOLD     : 100% business-class AND ≥25% first-class
 *   SILVER   : ≥50% business-class
 *   BRONZE   : Default fallback
 *
 * expiresAt = 30 days from evaluation moment (UTC ISO string).
 */
export function calculateRiderLoyaltyTier(
  previousMonthRides: RideEntry[]
): LoyaltyEvaluation {
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();

  const assign = (tier: LoyaltyClass): LoyaltyEvaluation => ({
    tier,
    badgeColor: LOYALTY_BADGE_COLORS[tier],
    expiresAt,
  });

  const total = previousMonthRides.length;
  if (total === 0) return assign("BRONZE");

  const pct = (cat: RideCategory): number =>
    previousMonthRides.filter((r) => r.category === cat).length / total;

  const pctFirst    = pct("first");
  const pctPremium  = pct("premium");
  const pctBusiness = pct("business");

  if (pctFirst >= 1.0 && pctPremium >= 1.0) return assign("PLATINUM");
  if (pctFirst >= 0.5  && pctPremium >= 0.5)  return assign("DIAMOND");
  if (pctBusiness >= 1.0 && pctFirst >= 0.25) return assign("GOLD");
  if (pctBusiness >= 0.5)                     return assign("SILVER");

  return assign("BRONZE");
}

// ─── RETENTION REMINDER MILESTONES ───────────────────────────────────────────

interface RetentionMilestone {
  /** Milliseconds before expiresAt at which the automated warning payload fires. */
  offsetMs: number;
  label: string;
  action: string;
}

export const LOYALTY_RETENTION_MILESTONES: Record<"day7" | "day3" | "hour12", RetentionMilestone> = {
  day7: {
    offsetMs: 7 * 24 * 60 * 60 * 1000,
    label: "7-day warning",
    action: "Dispatch push notification + email: 'Your loyalty tier expires in 7 days. Book a ride to maintain your status.'",
  },
  day3: {
    offsetMs: 3 * 24 * 60 * 60 * 1000,
    label: "3-day warning",
    action: "Dispatch push notification + in-app banner: 'Only 3 days left to keep your loyalty tier. Ride now.'",
  },
  hour12: {
    offsetMs: 12 * 60 * 60 * 1000,
    label: "12-hour final warning",
    action: "Dispatch urgent push + SMS + in-app modal: 'Final 12 hours — complete a qualifying ride to preserve your tier.'",
  },
};

/**
 * Converts a tier expiresAt ISO string into the precise UTC timestamps
 * at which each retention warning payload should fire.
 */
export function getRetentionFireTimes(
  expiresAt: string
): Record<"day7" | "day3" | "hour12", string> {
  const expMs = new Date(expiresAt).getTime();
  return {
    day7:   new Date(expMs - LOYALTY_RETENTION_MILESTONES.day7.offsetMs).toISOString(),
    day3:   new Date(expMs - LOYALTY_RETENTION_MILESTONES.day3.offsetMs).toISOString(),
    hour12: new Date(expMs - LOYALTY_RETENTION_MILESTONES.hour12.offsetMs).toISOString(),
  };
}