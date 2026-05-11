/**
 * comms.ts — In-App Communication & Ratings
 * Location: src/lib/comms.ts
 *
 * Handles:
 *  - In-app text messages between rider and driver (mock transport layer)
 *  - Masked phone call initiation (production: Twilio Proxy or AWS Connect)
 *  - Post-ride ratings: rider rates driver, driver rates rider
 *  - Running average rating calculation
 */

// ─── Types ───────────────────────────────────

export type MessageSender = "RIDER" | "DRIVER" | "SYSTEM";
export type MessageStatus = "SENT" | "DELIVERED" | "READ";
export type CallStatus = "INITIATED" | "RINGING" | "CONNECTED" | "ENDED" | "FAILED";

export interface ChatMessage {
  id: string;
  conversationId: string;
  sender: MessageSender;
  senderName: string;
  body: string;
  status: MessageStatus;
  sentAt: string;
  readAt?: string;
}

export interface Conversation {
  id: string;
  bookingRef: string;
  riderId: string;
  driverId: string;
  messages: ChatMessage[];
  createdAt: string;
  /** Conversations auto-close 2 hours after ride completion */
  closedAt?: string;
}

export interface CallSession {
  id: string;
  bookingRef: string;
  initiatedBy: MessageSender;
  /** Masked number shown to both parties — real numbers never exposed */
  maskedNumber: string;
  status: CallStatus;
  startedAt: string;
  endedAt?: string;
  durationSeconds?: number;
}

export type RatingCategory =
  | "PUNCTUALITY"
  | "CLEANLINESS"
  | "COMMUNICATION"
  | "SAFETY"
  | "OVERALL";

export interface RatingCategoryScore {
  category: RatingCategory;
  score: 1 | 2 | 3 | 4 | 5;
}

export interface Rating {
  id: string;
  bookingRef: string;
  /** Who is being rated */
  subjectId: string;
  subjectRole: "RIDER" | "DRIVER";
  /** Who gave the rating */
  raterId: string;
  scores: RatingCategoryScore[];
  overallScore: number;
  comment?: string;
  ratedAt: string;
  /** Ratings can be flagged for review */
  flagged: boolean;
}

export interface RatingSummary {
  userId: string;
  role: "RIDER" | "DRIVER";
  totalRatings: number;
  averageOverall: number;
  averageByCategory: Record<RatingCategory, number>;
  recentComments: string[];
}

// ─── Constants ───────────────────────────────

/** Quick-reply templates shown in the chat UI */
export const QUICK_REPLIES: Record<MessageSender, string[]> = {
  RIDER: [
    "I'm at the pickup point.",
    "Running 2 minutes late.",
    "Can you call me?",
    "Please wait — I'm almost there.",
    "On my way down now.",
  ],
  DRIVER: [
    "I've arrived at your location.",
    "I'm 2 minutes away.",
    "Look for a silver vehicle.",
    "I'll wait 3 more minutes.",
    "Please confirm your name.",
  ],
  SYSTEM: [],
};

const MASKED_NUMBER_POOL = [
  "+44 7700 900123",
  "+44 7700 900456",
  "+44 7700 900789",
];

// ─── Conversation ────────────────────────────

export function createConversation(p: {
  bookingRef: string;
  riderId: string;
  driverId: string;
}): Conversation {
  return {
    id: "CONV-" + Math.random().toString(36).substring(2, 10).toUpperCase(),
    bookingRef: p.bookingRef,
    riderId: p.riderId,
    driverId: p.driverId,
    messages: [
      systemMessage(
        "CONV-INIT",
        p.bookingRef,
        `Your ride (${p.bookingRef}) is confirmed. You can message your driver here. ` +
          "Messages are deleted 2 hours after ride completion."
      ),
    ],
    createdAt: new Date().toISOString(),
  };
}

function systemMessage(
  convId: string,
  bookingRef: string,
  body: string
): ChatMessage {
  return {
    id: "MSG-SYS-" + Date.now(),
    conversationId: convId,
    sender: "SYSTEM",
    senderName: "TransportSystem",
    body,
    status: "DELIVERED",
    sentAt: new Date().toISOString(),
  };
}

export function sendMessage(
  conversation: Conversation,
  p: {
    sender: MessageSender;
    senderName: string;
    body: string;
  }
): Conversation {
  if (conversation.closedAt) {
    throw new Error(
      "This conversation has been closed. Messages cannot be sent after ride completion."
    );
  }
  if (!p.body.trim()) throw new Error("Message body cannot be empty.");

  const msg: ChatMessage = {
    id: "MSG-" + Date.now(),
    conversationId: conversation.id,
    sender: p.sender,
    senderName: p.senderName,
    body: p.body.trim(),
    status: "SENT",
    sentAt: new Date().toISOString(),
  };

  return { ...conversation, messages: [...conversation.messages, msg] };
}

export function markMessagesRead(
  conversation: Conversation,
  readerRole: MessageSender
): Conversation {
  const now = new Date().toISOString();
  return {
    ...conversation,
    messages: conversation.messages.map((m) =>
      m.sender !== readerRole && m.status !== "READ"
        ? { ...m, status: "READ", readAt: now }
        : m
    ),
  };
}

export function closeConversation(conversation: Conversation): Conversation {
  return { ...conversation, closedAt: new Date().toISOString() };
}

export function getUnreadCount(conversation: Conversation, role: MessageSender): number {
  return conversation.messages.filter(
    (m) => m.sender !== role && m.status !== "READ"
  ).length;
}

// ─── Calls ───────────────────────────────────

export function initiateCall(p: {
  bookingRef: string;
  initiatedBy: MessageSender;
}): CallSession {
  const maskedNumber =
    MASKED_NUMBER_POOL[Math.floor(Math.random() * MASKED_NUMBER_POOL.length)];
  return {
    id: "CALL-" + Date.now(),
    bookingRef: p.bookingRef,
    initiatedBy: p.initiatedBy,
    maskedNumber,
    status: "INITIATED",
    startedAt: new Date().toISOString(),
  };
}

export function endCall(session: CallSession): CallSession {
  const endedAt = new Date().toISOString();
  const durationSeconds = Math.round(
    (new Date(endedAt).getTime() - new Date(session.startedAt).getTime()) / 1000
  );
  return { ...session, status: "ENDED", endedAt, durationSeconds };
}

// ─── Ratings ─────────────────────────────────

export function createRating(p: {
  bookingRef: string;
  subjectId: string;
  subjectRole: "RIDER" | "DRIVER";
  raterId: string;
  scores: RatingCategoryScore[];
  comment?: string;
}): Rating {
  if (p.scores.length === 0) throw new Error("At least one score is required.");

  const overallScore =
    Math.round(
      (p.scores.reduce((s, r) => s + r.score, 0) / p.scores.length) * 10
    ) / 10;

  return {
    id: "RTG-" + Date.now(),
    bookingRef: p.bookingRef,
    subjectId: p.subjectId,
    subjectRole: p.subjectRole,
    raterId: p.raterId,
    scores: p.scores,
    overallScore,
    comment: p.comment?.trim(),
    ratedAt: new Date().toISOString(),
    flagged: false,
  };
}

export function buildRatingSummary(
  userId: string,
  role: "RIDER" | "DRIVER",
  ratings: Rating[]
): RatingSummary {
  const userRatings = ratings.filter(
    (r) => r.subjectId === userId && !r.flagged
  );

  if (userRatings.length === 0) {
    return {
      userId,
      role,
      totalRatings: 0,
      averageOverall: 5.0,
      averageByCategory: {
        PUNCTUALITY: 5,
        CLEANLINESS: 5,
        COMMUNICATION: 5,
        SAFETY: 5,
        OVERALL: 5,
      },
      recentComments: [],
    };
  }

  const avgOverall =
    Math.round(
      (userRatings.reduce((s, r) => s + r.overallScore, 0) / userRatings.length) * 10
    ) / 10;

  const categories: RatingCategory[] = [
    "PUNCTUALITY", "CLEANLINESS", "COMMUNICATION", "SAFETY", "OVERALL",
  ];

  const avgByCategory = {} as Record<RatingCategory, number>;
  for (const cat of categories) {
    const catScores = userRatings.flatMap((r) =>
      r.scores.filter((s) => s.category === cat).map((s) => s.score)
    );
    avgByCategory[cat] =
      catScores.length > 0
        ? Math.round((catScores.reduce((a, b) => a + b, 0) / catScores.length) * 10) / 10
        : 5;
  }

  const recentComments = userRatings
    .filter((r) => r.comment)
    .slice(-5)
    .map((r) => r.comment!);

  return { userId, role, totalRatings: userRatings.length, averageOverall: avgOverall, averageByCategory: avgByCategory, recentComments };
}

export function flagRating(rating: Rating): Rating {
  return { ...rating, flagged: true };
}

/** Star display helper: returns array of filled/empty indicators */
export function starsFromScore(score: number): ("full" | "half" | "empty")[] {
  return [1, 2, 3, 4, 5].map((i) => {
    if (score >= i) return "full";
    if (score >= i - 0.5) return "half";
    return "empty";
  });
}