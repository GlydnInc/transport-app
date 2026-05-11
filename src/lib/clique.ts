/**
 * clique.ts — Social Riding Groups
 * Location: src/lib/clique.ts
 *
 * Riders form persistent "Cliques" — groups that ride together repeatedly.
 * Tracks shared history, generates ride-again suggestions, handles invite codes.
 */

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

// ─── Constants ───────────────────────────────

const MAX_CLIQUE_SIZE = 8;

export const MEMBER_COLOURS = [
  "#38bdf8","#34d399","#f59e0b","#a78bfa",
  "#f472b6","#fb923c","#22d3ee","#4ade80",
];

// ─── Utilities ───────────────────────────────

function genInviteCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from({ length: 6 }, () =>
    chars[Math.floor(Math.random() * chars.length)]
  ).join("");
}

export function getInitials(name: string): string {
  return name.split(" ").map((n) => n[0]).join("").substring(0, 2).toUpperCase();
}

// ─── Create ──────────────────────────────────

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

// ─── Join ────────────────────────────────────

export function joinClique(
  clique: Clique,
  p: { userId: string; displayName: string }
): JoinCliqueResult {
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

// ─── Record a ride ───────────────────────────

export function recordCliqueRide(
  clique: Clique,
  ride: Omit<CliqueRideRecord, "rideId">
): Clique {
  const record: CliqueRideRecord = { rideId: "RIDE-" + Date.now(), ...ride };
  return {
    ...clique,
    members: clique.members.map((m) =>
      ride.memberIds.includes(m.userId)
        ? { ...m, tripsWithClique: m.tripsWithClique + 1 }
        : m
    ),
    rideHistory: [record, ...clique.rideHistory],
    updatedAt: new Date().toISOString(),
  };
}

// ─── Ride-again suggestions ──────────────────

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

// ─── Leave / Archive ─────────────────────────

export function leaveClique(clique: Clique, userId: string): Clique {
  const member = clique.members.find((m) => m.userId === userId);
  if (!member) throw new Error("Not a member of this Clique.");
  if (member.role === "FOUNDER" && clique.members.length > 1)
    throw new Error("Transfer founder role before leaving.");
  const members = clique.members.filter((m) => m.userId !== userId);
  return { ...clique, members, status: members.length === 0 ? "ARCHIVED" : "OPEN", updatedAt: new Date().toISOString() };
}

export function archiveClique(clique: Clique): Clique {
  return { ...clique, status: "ARCHIVED", updatedAt: new Date().toISOString() };
}