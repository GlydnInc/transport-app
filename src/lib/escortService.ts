// src/lib/escortService.ts

// ─── Types ────────────────────────────────────────────────────────────────────

export type ConsentStatus = "granted" | "denied" | "pending";
export type SessionStatus = "idle" | "active" | "instinct" | "closed" | "error";
export type SpeakerRole = "rider" | "driver" | "unknown";

export interface ConsentRecord {
  userId: string;
  role: SpeakerRole;
  status: ConsentStatus;
  grantedAt: string | null; // ISO timestamp
  ipAddress: string;
  deviceFingerprint: string;
}

export interface SpeakerChannel {
  channelIndex: number;
  speakerRole: SpeakerRole;
  userId: string;
  streamId: string;           // Unique per-channel audio stream identifier
  startedAt: string;          // ISO timestamp
  endedAt: string | null;
  durationSeconds: number | null;
  voiceSignatureHash: string; // SHA-256 hash of voice biometric reference
}

export interface DiarizationSegment {
  segmentId: string;
  channelIndex: number;
  speakerRole: SpeakerRole;
  startOffsetSeconds: number;
  endOffsetSeconds: number;
  transcriptSnippetHash: string | null; // Hash only — raw text never stored client-side
  confidenceScore: number;              // 0.0–1.0
}

export interface RecordingMetadata {
  sessionId: string;
  bookingId: string;
  assetId: string;
  status: SessionStatus;
  instinctMode: boolean;
  encryptionKeyRef: string;    // Reference to remote KMS key — never the key itself
  remoteStoragePath: string;   // Encrypted remote directory path
  channels: SpeakerChannel[];
  segments: DiarizationSegment[];
  consentLog: ConsentRecord[];
  initiatedAt: string;
  closedAt: string | null;
  lastEventAt: string;
  emergencyAlertSentAt: string | null;
  gpsSnapshotAtTrigger: { latitude: number; longitude: number } | null;
}

// ─── Ports ────────────────────────────────────────────────────────────────────

export interface EscortRepository {
  /** Persist a new or updated RecordingMetadata document */
  upsertSession(session: RecordingMetadata): Promise<void>;
  /** Retrieve session by ID */
  getSession(sessionId: string): Promise<RecordingMetadata | null>;
  /** Write consent record for a user on a session */
  upsertConsent(sessionId: string, consent: ConsentRecord): Promise<void>;
  /** Fetch both consent records for a session */
  getConsents(sessionId: string): Promise<ConsentRecord[]>;
  /** Push encrypted payload reference to remote encrypted store — bypasses local cache */
  pushToEncryptedRemote(
    sessionId: string,
    payload: InstinctPayload
  ): Promise<{ remotePath: string; keyRef: string }>;
  /** Dispatch emergency alert to control room and emergency contacts */
  dispatchEmergencyAlert(sessionId: string, bookingId: string): Promise<void>;
  /** Resolve current GPS fix for the asset */
  resolveAssetGps(
    assetId: string
  ): Promise<{ latitude: number; longitude: number } | null>;
}

export interface InstinctPayload {
  sessionId: string;
  bookingId: string;
  assetId: string;
  triggeredAt: string;
  gpsSnapshot: { latitude: number; longitude: number } | null;
  channelSnapshot: SpeakerChannel[];
  consentOverrideReason: "extreme_distress_instinct_mode";
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function nowISO(): string {
  return new Date().toISOString();
}

function uuid(): string {
  return crypto.randomUUID();
}

function buildEmptySession(
  bookingId: string,
  assetId: string
): RecordingMetadata {
  return {
    sessionId: uuid(),
    bookingId,
    assetId,
    status: "idle",
    instinctMode: false,
    encryptionKeyRef: "",
    remoteStoragePath: "",
    channels: [],
    segments: [],
    consentLog: [],
    initiatedAt: nowISO(),
    closedAt: null,
    lastEventAt: nowISO(),
    emergencyAlertSentAt: null,
    gpsSnapshotAtTrigger: null,
  };
}

// ─── Consent Engine ───────────────────────────────────────────────────────────

/**
 * Record or update a consent decision for one party.
 * Session does NOT activate until BOTH rider and driver have status "granted".
 */
export async function recordConsent(
  params: {
    sessionId: string;
    bookingId: string;
    assetId: string;
    userId: string;
    role: SpeakerRole;
    status: ConsentStatus;
    ipAddress: string;
    deviceFingerprint: string;
  },
  repo: EscortRepository
): Promise<RecordingMetadata> {
  let session = await repo.getSession(params.sessionId);

  if (!session) {
    session = buildEmptySession(params.bookingId, params.assetId);
    session.sessionId = params.sessionId;
  }

  if (session.status === "closed" || session.status === "instinct") {
    throw new Error(`Cannot modify consent on session in status: ${session.status}`);
  }

  const consent: ConsentRecord = {
    userId: params.userId,
    role: params.role,
    status: params.status,
    grantedAt: params.status === "granted" ? nowISO() : null,
    ipAddress: params.ipAddress,
    deviceFingerprint: params.deviceFingerprint,
  };

  const existing = session.consentLog.findIndex((c) => c.role === params.role);
  if (existing >= 0) {
    session.consentLog[existing] = consent;
  } else {
    session.consentLog.push(consent);
  }

  await repo.upsertConsent(params.sessionId, consent);

  const riderConsent = session.consentLog.find((c) => c.role === "rider");
  const driverConsent = session.consentLog.find((c) => c.role === "driver");
  const bothGranted =
    riderConsent?.status === "granted" && driverConsent?.status === "granted";

  if (bothGranted && session.status === "idle") {
    session.status = "active";
  } else if (
    (riderConsent?.status === "denied" || driverConsent?.status === "denied") &&
    session.status === "active"
  ) {
    session.status = "closed";
    session.closedAt = nowISO();
  }

  session.lastEventAt = nowISO();
  await repo.upsertSession(session);
  return session;
}

// ─── Channel & Diarization Management ────────────────────────────────────────

/**
 * Register a speaker channel once dual-consent is confirmed and streaming begins.
 */
export async function registerSpeakerChannel(
  params: {
    sessionId: string;
    channelIndex: number;
    speakerRole: SpeakerRole;
    userId: string;
    voiceSignatureHash: string;
  },
  repo: EscortRepository
): Promise<RecordingMetadata> {
  const session = await repo.getSession(params.sessionId);
  if (!session) throw new Error(`Session ${params.sessionId} not found`);
  if (session.status !== "active" && session.status !== "instinct") {
    throw new Error(`Cannot register channel on session in status: ${session.status}`);
  }

  const channel: SpeakerChannel = {
    channelIndex: params.channelIndex,
    speakerRole: params.speakerRole,
    userId: params.userId,
    streamId: uuid(),
    startedAt: nowISO(),
    endedAt: null,
    durationSeconds: null,
    voiceSignatureHash: params.voiceSignatureHash,
  };

  const idx = session.channels.findIndex(
    (c) => c.channelIndex === params.channelIndex
  );
  if (idx >= 0) {
    session.channels[idx] = channel;
  } else {
    session.channels.push(channel);
  }

  session.lastEventAt = nowISO();
  await repo.upsertSession(session);
  return session;
}

/**
 * Append a diarization segment from the ASR/diarization pipeline.
 */
export async function appendDiarizationSegment(
  params: {
    sessionId: string;
    channelIndex: number;
    speakerRole: SpeakerRole;
    startOffsetSeconds: number;
    endOffsetSeconds: number;
    transcriptSnippetHash: string | null;
    confidenceScore: number;
  },
  repo: EscortRepository
): Promise<void> {
  const session = await repo.getSession(params.sessionId);
  if (!session) throw new Error(`Session ${params.sessionId} not found`);
  if (session.status !== "active" && session.status !== "instinct") return;

  const segment: DiarizationSegment = {
    segmentId: uuid(),
    channelIndex: params.channelIndex,
    speakerRole: params.speakerRole,
    startOffsetSeconds: params.startOffsetSeconds,
    endOffsetSeconds: params.endOffsetSeconds,
    transcriptSnippetHash: params.transcriptSnippetHash,
    confidenceScore: Math.min(1, Math.max(0, params.confidenceScore)),
  };

  session.segments.push(segment);
  session.lastEventAt = nowISO();
  await repo.upsertSession(session);
}

/**
 * Close a specific speaker channel and record its duration.
 */
export async function closeSpeakerChannel(
  params: { sessionId: string; channelIndex: number },
  repo: EscortRepository
): Promise<void> {
  const session = await repo.getSession(params.sessionId);
  if (!session) throw new Error(`Session ${params.sessionId} not found`);

  const channel = session.channels.find(
    (c) => c.channelIndex === params.channelIndex
  );
  if (!channel) return;

  const endedAt = nowISO();
  channel.endedAt = endedAt;
  channel.durationSeconds =
    (new Date(endedAt).getTime() - new Date(channel.startedAt).getTime()) / 1000;

  session.lastEventAt = nowISO();
  await repo.upsertSession(session);
}

// ─── Instinct Mode ────────────────────────────────────────────────────────────

/**
 * Extreme-distress override.
 * Bypasses dual-consent gate. Bypasses local cache.
 * Pushes payload directly to encrypted remote store.
 * Dispatches emergency alert immediately.
 */
export async function triggerInstinctMode(
  params: {
    sessionId: string;
    bookingId: string;
    assetId: string;
  },
  repo: EscortRepository
): Promise<RecordingMetadata> {
  let session = await repo.getSession(params.sessionId);

  if (!session) {
    session = buildEmptySession(params.bookingId, params.assetId);
    session.sessionId = params.sessionId;
  }

  session.status = "instinct";
  session.instinctMode = true;
  session.lastEventAt = nowISO();

  const gps = await repo.resolveAssetGps(params.assetId);
  session.gpsSnapshotAtTrigger = gps;

  const triggeredAt = nowISO();

  const instinctPayload: InstinctPayload = {
    sessionId: session.sessionId,
    bookingId: session.bookingId,
    assetId: session.assetId,
    triggeredAt,
    gpsSnapshot: gps,
    channelSnapshot: [...session.channels],
    consentOverrideReason: "extreme_distress_instinct_mode",
  };

  const { remotePath, keyRef } = await repo.pushToEncryptedRemote(
    session.sessionId,
    instinctPayload
  );

  session.remoteStoragePath = remotePath;
  session.encryptionKeyRef = keyRef;
  session.emergencyAlertSentAt = triggeredAt;

  await repo.upsertSession(session);

  repo.dispatchEmergencyAlert(session.sessionId, session.bookingId).catch(() => {
    // Alert failure is logged server-side; insulated to prevent dropping session write
  });

  return session;
}

// ─── Session Close ────────────────────────────────────────────────────────────

export async function closeEscortSession(
  sessionId: string,
  repo: EscortRepository
): Promise<RecordingMetadata> {
  const session = await repo.getSession(sessionId);
  if (!session) throw new Error(`Session ${sessionId} not found`);

  if (session.status === "closed") return session;

  for (const channel of session.channels) {
    if (!channel.endedAt) {
      const endedAt = nowISO();
      channel.endedAt = endedAt;
      channel.durationSeconds =
        (new Date(endedAt).getTime() - new Date(channel.startedAt).getTime()) / 1000;
    }
  }

  session.status = "closed";
  session.closedAt = nowISO();
  session.lastEventAt = nowISO();
  await repo.upsertSession(session);
  return session;
}
