"use client";

import React, {
  useState,
  useCallback,
  useMemo,
  useRef,
  useEffect,
} from "react";

// ─────────────────────────────────────────────────────────────
// TYPES & INTERFACES
// ─────────────────────────────────────────────────────────────

type Role = "SUPER_ADMIN" | "ADMIN" | "SUPPORT" | "VIEWER";
type UserStatus = "ACTIVE" | "SUSPENDED" | "PENDING" | "BANNED" | "OFFLINE";
type UserType = "PASSENGER" | "DRIVER" | "OPERATOR" | "STAFF";
type TaskState =
  | "TODO"
  | "IN_PROGRESS"
  | "BLOCKED"
  | "COMPLETED"
  | "CANCELLED";
type LoyaltyClass =
  | "BRONZE"
  | "SILVER"
  | "GOLD"
  | "DIAMOND"
  | "PLATINUM";
type TierTarget = LoyaltyClass | "ALL";
type ReminderWindow = "7_DAY" | "3_DAY" | "12_HOUR";
type DriverBadge = "ELITE" | "TRUSTED" | "STANDARD" | "PROBATION";
type TelemetrySeverity = "INFO" | "WARN" | "ERROR" | "CRITICAL";
type ChatStatus = "OPEN" | "RESOLVED" | "ESCALATED" | "WAITING";

interface TelemetryLog {
  id: string;
  timestamp: string;
  severity: TelemetrySeverity;
  event: string;
  userId?: string;
  meta?: Record<string, unknown>;
}

interface Task {
  id: string;
  title: string;
  assignedTo: string;
  state: TaskState;
  priority: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  dueDate: string;
  tags: string[];
}

interface ChatThread {
  id: string;
  userId: string;
  subject: string;
  status: ChatStatus;
  lastMessage: string;
  lastActivity: string;
  assignedAgent?: string;
}

interface DriverMeta {
  averageRating: number;          // 1.00 – 5.00
  totalTrips: number;
  feedbackItems: {
    positive: number;
    negative: number;
    neutral: number;
  };
  badge: DriverBadge;             // computed
  vehicleClass: "BUS" | "CAR";
  licenceVerified: boolean;
}

interface PlatformUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: Role;
  type: UserType;
  status: UserStatus;
  loyaltyClass: LoyaltyClass;
  loyaltyPoints: number;
  walletBalancePence: number;
  region: string;
  joinedAt: string;
  lastSeen: string;
  kycVerified: boolean;
  driverMeta?: DriverMeta;        // present only when type === 'DRIVER'
}

interface LoyaltyPerk {
  id: string;
  title: string;
  description: string;
  tierTargets: LoyaltyClass[];
  discountPercent: number;
  validFrom: string;
  validUntil: string;
  broadcastSent: boolean;
  broadcastAt?: string;
  active: boolean;
}

interface RetentionTemplate {
  id: string;
  window: ReminderWindow;
  subject: string;
  body: string;
  channel: "PUSH" | "SMS" | "EMAIL" | "IN_APP";
  tierTargets: TierTarget[];
  scheduledAt?: string;
  enabled: boolean;
  lastEdited: string;
}

interface AdminSession {
  userId: string;
  name: string;
  role: Role;
  region: string;
  token: string;
}

// ─────────────────────────────────────────────────────────────
// MOCK DATA
// ─────────────────────────────────────────────────────────────

const SESSION: AdminSession = {
  userId: "adm-001",
  name: "Adaeze Okonkwo",
  role: "SUPER_ADMIN",
  region: "NG-LA",
  token: "eyJhbGciOiJIUzI1NiJ9.mock",
};

function computeDriverBadge(meta: Omit<DriverMeta, "badge">): DriverBadge {
  const { averageRating, feedbackItems } = meta;
  const negRatio =
    feedbackItems.negative /
    Math.max(
      feedbackItems.positive + feedbackItems.negative + feedbackItems.neutral,
      1
    );
  if (averageRating >= 4.7 && negRatio < 0.05) return "ELITE";
  if (averageRating >= 4.2 && negRatio < 0.12) return "TRUSTED";
  if (averageRating >= 3.5) return "STANDARD";
  return "PROBATION";
}

const INITIAL_USERS: PlatformUser[] = [
  {
    id: "usr-001",
    name: "Chukwuemeka Adeyemi",
    email: "c.adeyemi@glydn.ng",
    phone: "+2348012345678",
    role: "SUPER_ADMIN",
    type: "STAFF",
    status: "ACTIVE",
    loyaltyClass: "PLATINUM",
    loyaltyPoints: 12400,
    walletBalancePence: 500000,
    region: "NG-LA",
    joinedAt: "2023-01-10",
    lastSeen: "2025-05-12T08:22:00Z",
    kycVerified: true,
  },
  {
    id: "usr-002",
    name: "Fatima Bello",
    email: "f.bello@glydn.ng",
    phone: "+2348087654321",
    role: "ADMIN",
    type: "STAFF",
    status: "ACTIVE",
    loyaltyClass: "GOLD",
    loyaltyPoints: 3800,
    walletBalancePence: 150000,
    region: "NG-AB",
    joinedAt: "2023-03-15",
    lastSeen: "2025-05-12T07:45:00Z",
    kycVerified: true,
  },
  {
    id: "usr-003",
    name: "Oluwaseun Fashola",
    email: "o.fashola@riders.glydn.ng",
    phone: "+2348055123456",
    role: "VIEWER",
    type: "PASSENGER",
    status: "ACTIVE",
    loyaltyClass: "SILVER",
    loyaltyPoints: 920,
    walletBalancePence: 75000,
    region: "NG-LA",
    joinedAt: "2023-06-01",
    lastSeen: "2025-05-11T21:10:00Z",
    kycVerified: true,
  },
  {
    id: "usr-004",
    name: "Emeka Okafor",
    email: "e.okafor@drivers.glydn.ng",
    phone: "+2348033987654",
    role: "VIEWER",
    type: "DRIVER",
    status: "ACTIVE",
    loyaltyClass: "GOLD",
    loyaltyPoints: 4200,
    walletBalancePence: 320000,
    region: "NG-LA",
    joinedAt: "2022-11-20",
    lastSeen: "2025-05-12T06:30:00Z",
    kycVerified: true,
    driverMeta: {
      averageRating: 4.85,
      totalTrips: 1243,
      feedbackItems: { positive: 1180, negative: 22, neutral: 41 },
      badge: computeDriverBadge({
        averageRating: 4.85,
        totalTrips: 1243,
        feedbackItems: { positive: 1180, negative: 22, neutral: 41 },
        vehicleClass: "CAR",
        licenceVerified: true,
      }),
      vehicleClass: "CAR",
      licenceVerified: true,
    },
  },
  {
    id: "usr-005",
    name: "Yetunde Abiodun",
    email: "y.abiodun@drivers.glydn.ng",
    phone: "+2348077654321",
    role: "VIEWER",
    type: "DRIVER",
    status: "ACTIVE",
    loyaltyClass: "BRONZE",
    loyaltyPoints: 210,
    walletBalancePence: 89000,
    region: "NG-LA",
    joinedAt: "2024-09-01",
    lastSeen: "2025-05-12T05:15:00Z",
    kycVerified: true,
    driverMeta: {
      averageRating: 3.4,
      totalTrips: 87,
      feedbackItems: { positive: 54, negative: 18, neutral: 15 },
      badge: computeDriverBadge({
        averageRating: 3.4,
        totalTrips: 87,
        feedbackItems: { positive: 54, negative: 18, neutral: 15 },
        vehicleClass: "BUS",
        licenceVerified: true,
      }),
      vehicleClass: "BUS",
      licenceVerified: true,
    },
  },
  {
    id: "usr-006",
    name: "Biodun Salami",
    email: "b.salami@riders.glydn.ng",
    phone: "+2348099887766",
    role: "VIEWER",
    type: "PASSENGER",
    status: "SUSPENDED",
    loyaltyClass: "BRONZE",
    loyaltyPoints: 45,
    walletBalancePence: 5000,
    region: "NG-KN",
    joinedAt: "2024-01-22",
    lastSeen: "2025-04-20T13:00:00Z",
    kycVerified: false,
  },
  {
    id: "usr-007",
    name: "Ngozi Ike",
    email: "n.ike@drivers.glydn.ng",
    phone: "+2348011223344",
    role: "VIEWER",
    type: "DRIVER",
    status: "ACTIVE",
    loyaltyClass: "DIAMOND",
    loyaltyPoints: 7800,
    walletBalancePence: 610000,
    region: "NG-LA",
    joinedAt: "2022-05-14",
    lastSeen: "2025-05-12T04:00:00Z",
    kycVerified: true,
    driverMeta: {
      averageRating: 4.6,
      totalTrips: 2890,
      feedbackItems: { positive: 2700, negative: 90, neutral: 100 },
      badge: computeDriverBadge({
        averageRating: 4.6,
        totalTrips: 2890,
        feedbackItems: { positive: 2700, negative: 90, neutral: 100 },
        vehicleClass: "BUS",
        licenceVerified: true,
      }),
      vehicleClass: "BUS",
      licenceVerified: true,
    },
  },
  {
    id: "usr-008",
    name: "Suleiman Musa",
    email: "s.musa@riders.glydn.ng",
    phone: "+2348055998877",
    role: "SUPPORT",
    type: "PASSENGER",
    status: "ACTIVE",
    loyaltyClass: "SILVER",
    loyaltyPoints: 1450,
    walletBalancePence: 200000,
    region: "NG-KN",
    joinedAt: "2023-08-30",
    lastSeen: "2025-05-10T18:30:00Z",
    kycVerified: true,
  },
];

const INITIAL_TASKS: Task[] = [
  {
    id: "tsk-001",
    title: "Onboard Kano depot drivers",
    assignedTo: "usr-002",
    state: "IN_PROGRESS",
    priority: "HIGH",
    dueDate: "2025-05-20",
    tags: ["drivers", "kano"],
  },
  {
    id: "tsk-002",
    title: "Audit escrow reconciliation June batch",
    assignedTo: "usr-001",
    state: "TODO",
    priority: "CRITICAL",
    dueDate: "2025-05-14",
    tags: ["finance", "escrow"],
  },
  {
    id: "tsk-003",
    title: "Update GDPR consent templates",
    assignedTo: "usr-008",
    state: "BLOCKED",
    priority: "MEDIUM",
    dueDate: "2025-05-25",
    tags: ["compliance"],
  },
  {
    id: "tsk-004",
    title: "Deploy loyalty tier webhook",
    assignedTo: "usr-001",
    state: "COMPLETED",
    priority: "HIGH",
    dueDate: "2025-05-10",
    tags: ["loyalty", "engineering"],
  },
  {
    id: "tsk-005",
    title: "Investigate route deviation report #2914",
    assignedTo: "usr-008",
    state: "TODO",
    priority: "HIGH",
    dueDate: "2025-05-13",
    tags: ["safety", "disputes"],
  },
];

const INITIAL_TELEMETRY: TelemetryLog[] = [
  {
    id: "tel-001",
    timestamp: "2025-05-12T08:01:12Z",
    severity: "INFO",
    event: "USER_LOGIN",
    userId: "usr-001",
    meta: { ip: "102.89.34.11", device: "Chrome/Windows" },
  },
  {
    id: "tel-002",
    timestamp: "2025-05-12T07:55:40Z",
    severity: "WARN",
    event: "ESCROW_HOLD_RETRY",
    userId: "usr-003",
    meta: { attempt: 2, bookingId: "bk-8821" },
  },
  {
    id: "tel-003",
    timestamp: "2025-05-12T07:44:22Z",
    severity: "ERROR",
    event: "KYC_VERIFICATION_FAILED",
    userId: "usr-006",
    meta: { reason: "BVN_MISMATCH" },
  },
  {
    id: "tel-004",
    timestamp: "2025-05-12T07:30:00Z",
    severity: "CRITICAL",
    event: "WALLET_OVERDRAFT_ATTEMPT",
    userId: "usr-006",
    meta: { attempted: 600000, available: 5000 },
  },
  {
    id: "tel-005",
    timestamp: "2025-05-12T07:10:00Z",
    severity: "INFO",
    event: "LOYALTY_TIER_UPGRADE",
    userId: "usr-007",
    meta: { from: "GOLD", to: "DIAMOND" },
  },
  {
    id: "tel-006",
    timestamp: "2025-05-12T06:58:00Z",
    severity: "INFO",
    event: "DRIVER_BADGE_RECOMPUTED",
    userId: "usr-004",
    meta: { badge: "ELITE" },
  },
];

const INITIAL_CHATS: ChatThread[] = [
  {
    id: "cht-001",
    userId: "usr-006",
    subject: "Account suspended unfairly",
    status: "ESCALATED",
    lastMessage: "I need this resolved ASAP",
    lastActivity: "2025-05-12T07:40:00Z",
    assignedAgent: "usr-008",
  },
  {
    id: "cht-002",
    userId: "usr-003",
    subject: "Incorrect fare charged",
    status: "OPEN",
    lastMessage: "The driver took a longer route",
    lastActivity: "2025-05-12T06:10:00Z",
  },
  {
    id: "cht-003",
    userId: "usr-005",
    subject: "Payment not reflected in wallet",
    status: "WAITING",
    lastMessage: "Topup done 2hrs ago, balance unchanged",
    lastActivity: "2025-05-11T22:00:00Z",
    assignedAgent: "usr-008",
  },
  {
    id: "cht-004",
    userId: "usr-004",
    subject: "Payout delay — May batch",
    status: "RESOLVED",
    lastMessage: "Payment processed, thank you",
    lastActivity: "2025-05-10T14:00:00Z",
    assignedAgent: "usr-008",
  },
];

const INITIAL_PERKS: LoyaltyPerk[] = [
  {
    id: "prk-001",
    title: "Platinum Priority Boarding",
    description:
      "Skip the queue — dedicated front-seat reservation on all Glydn Bus routes.",
    tierTargets: ["PLATINUM"],
    discountPercent: 15,
    validFrom: "2025-05-15",
    validUntil: "2025-06-15",
    broadcastSent: false,
    active: true,
  },
  {
    id: "prk-002",
    title: "Diamond & Gold Weekend Bonus",
    description:
      "20% off all weekend Charter bookings. Auto-applied at checkout.",
    tierTargets: ["DIAMOND", "GOLD"],
    discountPercent: 20,
    validFrom: "2025-05-17",
    validUntil: "2025-06-01",
    broadcastSent: true,
    broadcastAt: "2025-05-12T09:00:00Z",
    active: true,
  },
  {
    id: "prk-003",
    title: "Silver Double Points Fortnight",
    description: "Earn 2× loyalty points on every trip for 14 days.",
    tierTargets: ["SILVER"],
    discountPercent: 0,
    validFrom: "2025-05-20",
    validUntil: "2025-06-03",
    broadcastSent: false,
    active: false,
  },
];

const INITIAL_TEMPLATES: RetentionTemplate[] = [
  {
    id: "tpl-001",
    window: "7_DAY",
    subject: "We miss you on Glydn, {{firstName}}!",
    body: "Hey {{firstName}}, it's been 7 days since your last ride. Your {{tier}} perks are still waiting for you. Book now and earn double points this week!",
    channel: "EMAIL",
    tierTargets: ["ALL"],
    scheduledAt: "09:00",
    enabled: true,
    lastEdited: "2025-05-01T12:00:00Z",
  },
  {
    id: "tpl-002",
    window: "3_DAY",
    subject: "Your {{tier}} streak is at risk 🚌",
    body: "{{firstName}}, 3 days without a Glydn ride puts your {{tier}} status at risk. Jump back in — your next trip is on us (₦500 credit added).",
    channel: "PUSH",
    tierTargets: ["GOLD", "DIAMOND", "PLATINUM"],
    scheduledAt: "10:30",
    enabled: true,
    lastEdited: "2025-05-05T08:00:00Z",
  },
  {
    id: "tpl-003",
    window: "12_HOUR",
    subject: "Last chance to keep your {{tier}} perks active",
    body: "{{firstName}}, your {{tier}} benefits expire in 12 hours if you don't take a ride today. Open Glydn now.",
    channel: "SMS",
    tierTargets: ["SILVER", "GOLD", "DIAMOND", "PLATINUM"],
    scheduledAt: "08:00",
    enabled: false,
    lastEdited: "2025-04-28T15:00:00Z",
  },
];

// ─────────────────────────────────────────────────────────────
// CONSTANTS & HELPERS
// ─────────────────────────────────────────────────────────────

const LOYALTY_META: Record<
  LoyaltyClass,
  { color: string; bg: string; border: string; icon: string }
> = {
  BRONZE:   { color: "#92400e", bg: "#fef3c7", border: "#d97706", icon: "🥉" },
  SILVER:   { color: "#374151", bg: "#f3f4f6", border: "#9ca3af", icon: "🥈" },
  GOLD:     { color: "#92400e", bg: "#fffbeb", border: "#f59e0b", icon: "🥇" },
  DIAMOND:  { color: "#1e40af", bg: "#eff6ff", border: "#3b82f6", icon: "💎" },
  PLATINUM: { color: "#4c1d95", bg: "#f5f3ff", border: "#7c3aed", icon: "🔮" },
};

const DRIVER_BADGE_META: Record<
  DriverBadge,
  { label: string; color: string; bg: string }
> = {
  ELITE:     { label: "Elite Driver",  color: "#065f46", bg: "#d1fae5" },
  TRUSTED:   { label: "Trusted",       color: "#1e40af", bg: "#dbeafe" },
  STANDARD:  { label: "Standard",      color: "#374151", bg: "#f3f4f6" },
  PROBATION: { label: "Probation",     color: "#991b1b", bg: "#fee2e2" },
};

const STATUS_META: Record<UserStatus, { color: string; bg: string }> = {
  ACTIVE:    { color: "#065f46", bg: "#d1fae5" },
  SUSPENDED: { color: "#92400e", bg: "#fef3c7" },
  PENDING:   { color: "#1e40af", bg: "#dbeafe" },
  BANNED:    { color: "#991b1b", bg: "#fee2e2" },
  OFFLINE:   { color: "#6b7280", bg: "#f3f4f6" },
};

const TASK_STATE_META: Record<TaskState, { color: string; bg: string }> = {
  TODO:        { color: "#374151", bg: "#f3f4f6" },
  IN_PROGRESS: { color: "#1e40af", bg: "#dbeafe" },
  BLOCKED:     { color: "#991b1b", bg: "#fee2e2" },
  COMPLETED:   { color: "#065f46", bg: "#d1fae5" },
  CANCELLED:   { color: "#6b7280", bg: "#e5e7eb" },
};

const SEVERITY_META: Record<
  TelemetrySeverity,
  { color: string; bg: string }
> = {
  INFO:     { color: "#1e40af", bg: "#dbeafe" },
  WARN:     { color: "#92400e", bg: "#fef3c7" },
  ERROR:    { color: "#991b1b", bg: "#fee2e2" },
  CRITICAL: { color: "#7c3aed", bg: "#ede9fe" },
};

const CHAT_STATUS_META: Record<ChatStatus, { color: string; bg: string }> = {
  OPEN:      { color: "#065f46", bg: "#d1fae5" },
  RESOLVED:  { color: "#374151", bg: "#f3f4f6" },
  ESCALATED: { color: "#991b1b", bg: "#fee2e2" },
  WAITING:   { color: "#92400e", bg: "#fef3c7" },
};

const TIER_ORDER: LoyaltyClass[] = [
  "BRONZE",
  "SILVER",
  "GOLD",
  "DIAMOND",
  "PLATINUM",
];

function formatPence(pence: number, currency = "NGN"): string {
  const symbol: Record<string, string> = {
    NGN: "₦",
    GBP: "£",
    USD: "$",
    GHS: "₵",
    KES: "KSh",
  };
  const major = pence / 100;
  return `${symbol[currency] ?? ""}${major.toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

function canAccessLoyalty(role: Role): boolean {
  return role === "SUPER_ADMIN" || role === "ADMIN";
}

// ─────────────────────────────────────────────────────────────
// SUB-COMPONENTS
// ─────────────────────────────────────────────────────────────

function Badge({
  text,
  color,
  bg,
  border,
}: {
  text: string;
  color: string;
  bg: string;
  border?: string;
}) {
  return (
    <span
      style={{
        color,
        backgroundColor: bg,
        border: `1px solid ${border ?? color}`,
        padding: "2px 8px",
        borderRadius: 4,
        fontSize: 11,
        fontWeight: 700,
        letterSpacing: "0.04em",
        whiteSpace: "nowrap",
        display: "inline-block",
      }}
    >
      {text}
    </span>
  );
}

function LoyaltyBadge({ tier }: { tier: LoyaltyClass }) {
  const m = LOYALTY_META[tier];
  return (
    <Badge
      text={`${m.icon} ${tier}`}
      color={m.color}
      bg={m.bg}
      border={m.border}
    />
  );
}

function DriverBadgeChip({ badge }: { badge: DriverBadge }) {
  const m = DRIVER_BADGE_META[badge];
  return <Badge text={m.label} color={m.color} bg={m.bg} />;
}

function StarRating({ value }: { value: number }) {
  return (
    <span style={{ fontSize: 13, letterSpacing: 1 }}>
      {Array.from({ length: 5 }).map((_, i) => (
        <span
          key={i}
          style={{ color: i < Math.round(value) ? "#f59e0b" : "#d1d5db" }}
        >
          ★
        </span>
      ))}
      <span
        style={{
          marginLeft: 4,
          fontSize: 11,
          color: "#6b7280",
          fontWeight: 600,
        }}
      >
        {value.toFixed(2)}
      </span>
    </span>
  );
}

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label?: string;
}) {
  return (
    <label
      style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        cursor: "pointer",
        userSelect: "none",
      }}
    >
      <span
        onClick={() => onChange(!checked)}
        style={{
          display: "inline-block",
          width: 40,
          height: 22,
          borderRadius: 11,
          background: checked ? "#7c3aed" : "#d1d5db",
          position: "relative",
          transition: "background 0.2s",
          flexShrink: 0,
        }}
      >
        <span
          style={{
            position: "absolute",
            top: 3,
            left: checked ? 20 : 3,
            width: 16,
            height: 16,
            borderRadius: 8,
            background: "#fff",
            transition: "left 0.2s",
            boxShadow: "0 1px 4px rgba(0,0,0,0.2)",
          }}
        />
      </span>
      {label && (
        <span style={{ fontSize: 13, color: "#374151", fontWeight: 500 }}>
          {label}
        </span>
      )}
    </label>
  );
}

function SectionCard({
  title,
  children,
  headerRight,
}: {
  title: string;
  children: React.ReactNode;
  headerRight?: React.ReactNode;
}) {
  return (
    <div
      style={{
        background: "#fff",
        border: "1px solid #e5e7eb",
        borderRadius: 10,
        marginBottom: 24,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "14px 20px",
          borderBottom: "1px solid #f3f4f6",
          background: "#fafafa",
        }}
      >
        <span
          style={{
            fontWeight: 700,
            fontSize: 13,
            letterSpacing: "0.06em",
            color: "#111827",
            textTransform: "uppercase",
          }}
        >
          {title}
        </span>
        {headerRight}
      </div>
      <div style={{ padding: "0 20px 20px" }}>{children}</div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// TAB: USER MATRIX
// ─────────────────────────────────────────────────────────────

function UserMatrixTab({ session }: { session: AdminSession }) {
  const [users, setUsers] = useState<PlatformUser[]>(INITIAL_USERS);
  const [filterType, setFilterType] = useState<UserType | "ALL">("ALL");
  const [filterStatus, setFilterStatus] = useState<UserStatus | "ALL">("ALL");
  const [filterLoyalty, setFilterLoyalty] = useState<LoyaltyClass | "ALL">(
    "ALL"
  );
  const [search, setSearch] = useState("");

  const filtered = useMemo(
    () =>
      users.filter((u) => {
        if (filterType !== "ALL" && u.type !== filterType) return false;
        if (filterStatus !== "ALL" && u.status !== filterStatus) return false;
        if (filterLoyalty !== "ALL" && u.loyaltyClass !== filterLoyalty)
          return false;
        if (
          search &&
          !`${u.name} ${u.email} ${u.phone}`
            .toLowerCase()
            .includes(search.toLowerCase())
        )
          return false;
        return true;
      }),
    [users, filterType, filterStatus, filterLoyalty, search]
  );

  const sel = (
    value: string,
    onChange: (v: string) => void,
    options: string[]
  ) => (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      style={{
        padding: "5px 10px",
        border: "1px solid #d1d5db",
        borderRadius: 6,
        fontSize: 12,
        color: "#374151",
        background: "#fff",
        cursor: "pointer",
      }}
    >
      {options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  );

  return (
    <SectionCard
      title={`User Matrix (${filtered.length})`}
      headerRight={
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search users…"
            style={{
              padding: "5px 10px",
              border: "1px solid #d1d5db",
              borderRadius: 6,
              fontSize: 12,
              width: 180,
            }}
          />
          {sel(
            filterType,
            (v) => setFilterType(v as UserType | "ALL"),
            ["ALL", "PASSENGER", "DRIVER", "OPERATOR", "STAFF"]
          )}
          {sel(
            filterStatus,
            (v) => setFilterStatus(v as UserStatus | "ALL"),
            ["ALL", "ACTIVE", "SUSPENDED", "PENDING", "BANNED", "OFFLINE"]
          )}
          {sel(
            filterLoyalty,
            (v) => setFilterLoyalty(v as LoyaltyClass | "ALL"),
            ["ALL", ...TIER_ORDER]
          )}
        </div>
      }
    >
      <div style={{ overflowX: "auto", marginTop: 16 }}>
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            fontSize: 12.5,
          }}
        >
          <thead>
            <tr style={{ borderBottom: "2px solid #f3f4f6" }}>
              {[
                "Name / Loyalty",
                "Type",
                "Status",
                "Role",
                "Wallet",
                "Points",
                "KYC",
                "Driver Info",
                "Last Seen",
                "Region",
              ].map((h) => (
                <th
                  key={h}
                  style={{
                    padding: "8px 12px",
                    textAlign: "left",
                    fontWeight: 700,
                    color: "#6b7280",
                    letterSpacing: "0.04em",
                    fontSize: 11,
                    whiteSpace: "nowrap",
                  }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((u, i) => (
              <tr
                key={u.id}
                style={{
                  borderBottom: "1px solid #f9fafb",
                  background: i % 2 === 0 ? "#fff" : "#fafafa",
                }}
              >
                {/* Name + Loyalty Badge */}
                <td style={{ padding: "10px 12px", minWidth: 200 }}>
                  <div style={{ fontWeight: 700, color: "#111827", marginBottom: 4 }}>
                    {u.name}
                  </div>
                  <div style={{ marginBottom: 4 }}>
                    <LoyaltyBadge tier={u.loyaltyClass} />
                  </div>
                  <div style={{ color: "#9ca3af", fontSize: 11 }}>{u.email}</div>
                </td>

                <td style={{ padding: "10px 12px" }}>
                  <Badge
                    text={u.type}
                    color="#374151"
                    bg="#f3f4f6"
                    border="#e5e7eb"
                  />
                </td>

                <td style={{ padding: "10px 12px" }}>
                  <Badge
                    text={u.status}
                    color={STATUS_META[u.status].color}
                    bg={STATUS_META[u.status].bg}
                  />
                </td>

                <td style={{ padding: "10px 12px", color: "#374151" }}>
                  {u.role}
                </td>

                <td
                  style={{
                    padding: "10px 12px",
                    fontFamily: "monospace",
                    color: "#065f46",
                    fontWeight: 600,
                  }}
                >
                  {formatPence(u.walletBalancePence)}
                </td>

                <td
                  style={{
                    padding: "10px 12px",
                    fontWeight: 600,
                    color: "#7c3aed",
                  }}
                >
                  {u.loyaltyPoints.toLocaleString()} pts
                </td>

                <td style={{ padding: "10px 12px" }}>
                  {u.kycVerified ? (
                    <Badge text="✓ Verified" color="#065f46" bg="#d1fae5" />
                  ) : (
                    <Badge text="✗ Unverified" color="#991b1b" bg="#fee2e2" />
                  )}
                </td>

                {/* Driver-specific info */}
                <td style={{ padding: "10px 12px", minWidth: 160 }}>
                  {u.type === "DRIVER" && u.driverMeta ? (
                    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                      <DriverBadgeChip badge={u.driverMeta.badge} />
                      <StarRating value={u.driverMeta.averageRating} />
                      <div style={{ fontSize: 11, color: "#6b7280" }}>
                        {u.driverMeta.totalTrips.toLocaleString()} trips ·{" "}
                        <span style={{ color: "#065f46" }}>
                          +{u.driverMeta.feedbackItems.positive}
                        </span>
                        {" / "}
                        <span style={{ color: "#991b1b" }}>
                          −{u.driverMeta.feedbackItems.negative}
                        </span>
                      </div>
                      <span
                        style={{
                          fontSize: 10,
                          color: "#9ca3af",
                          textTransform: "uppercase",
                        }}
                      >
                        {u.driverMeta.vehicleClass} ·{" "}
                        {u.driverMeta.licenceVerified
                          ? "Lic. ✓"
                          : "Lic. ✗"}
                      </span>
                    </div>
                  ) : (
                    <span style={{ color: "#d1d5db" }}>—</span>
                  )}
                </td>

                <td
                  style={{ padding: "10px 12px", color: "#9ca3af", fontSize: 11 }}
                >
                  {relativeTime(u.lastSeen)}
                </td>

                <td
                  style={{ padding: "10px 12px", color: "#374151", fontSize: 11 }}
                >
                  {u.region}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div
            style={{
              textAlign: "center",
              padding: "40px 0",
              color: "#9ca3af",
              fontSize: 13,
            }}
          >
            No users match your filters.
          </div>
        )}
      </div>
    </SectionCard>
  );
}

// ─────────────────────────────────────────────────────────────
// TAB: TASK BOARD
// ─────────────────────────────────────────────────────────────

function TaskBoardTab() {
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);

  const grouped = useMemo(() => {
    const states: TaskState[] = [
      "TODO",
      "IN_PROGRESS",
      "BLOCKED",
      "COMPLETED",
      "CANCELLED",
    ];
    return states.map((s) => ({
      state: s,
      items: tasks.filter((t) => t.state === s),
    }));
  }, [tasks]);

  const cycleState = (id: string) => {
    const order: TaskState[] = [
      "TODO",
      "IN_PROGRESS",
      "BLOCKED",
      "COMPLETED",
      "CANCELLED",
    ];
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const idx = order.indexOf(t.state);
        return { ...t, state: order[(idx + 1) % order.length] };
      })
    );
  };

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
        gap: 16,
      }}
    >
      {grouped.map(({ state, items }) => {
        const m = TASK_STATE_META[state];
        return (
          <div
            key={state}
            style={{
              background: "#fafafa",
              border: "1px solid #e5e7eb",
              borderRadius: 8,
              padding: 12,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                marginBottom: 12,
              }}
            >
              <Badge text={state.replace("_", " ")} color={m.color} bg={m.bg} />
              <span
                style={{
                  marginLeft: "auto",
                  fontSize: 11,
                  color: "#6b7280",
                  fontWeight: 700,
                }}
              >
                {items.length}
              </span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {items.map((t) => (
                <div
                  key={t.id}
                  style={{
                    background: "#fff",
                    border: "1px solid #e5e7eb",
                    borderRadius: 6,
                    padding: "10px 12px",
                    cursor: "pointer",
                    transition: "box-shadow 0.15s",
                  }}
                  onClick={() => cycleState(t.id)}
                  title="Click to advance state"
                >
                  <div
                    style={{
                      fontWeight: 700,
                      fontSize: 12.5,
                      color: "#111827",
                      marginBottom: 6,
                      lineHeight: 1.3,
                    }}
                  >
                    {t.title}
                  </div>
                  <div
                    style={{
                      fontSize: 11,
                      color: "#9ca3af",
                      marginBottom: 6,
                    }}
                  >
                    Due {t.dueDate}
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                    {t.tags.map((tag) => (
                      <span
                        key={tag}
                        style={{
                          fontSize: 10,
                          padding: "1px 6px",
                          borderRadius: 3,
                          background: "#ede9fe",
                          color: "#5b21b6",
                          fontWeight: 600,
                        }}
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
              {items.length === 0 && (
                <div
                  style={{
                    fontSize: 11,
                    color: "#d1d5db",
                    textAlign: "center",
                    padding: "20px 0",
                  }}
                >
                  No tasks
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// TAB: TELEMETRY
// ─────────────────────────────────────────────────────────────

function TelemetryTab() {
  const [logs] = useState<TelemetryLog[]>(INITIAL_TELEMETRY);
  const [filter, setFilter] = useState<TelemetrySeverity | "ALL">("ALL");

  const visible = useMemo(
    () => (filter === "ALL" ? logs : logs.filter((l) => l.severity === filter)),
    [logs, filter]
  );

  return (
    <SectionCard
      title={`Telemetry Logs (${visible.length})`}
      headerRight={
        <select
          value={filter}
          onChange={(e) =>
            setFilter(e.target.value as TelemetrySeverity | "ALL")
          }
          style={{
            padding: "5px 10px",
            border: "1px solid #d1d5db",
            borderRadius: 6,
            fontSize: 12,
          }}
        >
          {["ALL", "INFO", "WARN", "ERROR", "CRITICAL"].map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      }
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 0, marginTop: 12 }}>
        {visible.map((log) => {
          const m = SEVERITY_META[log.severity];
          return (
            <div
              key={log.id}
              style={{
                display: "grid",
                gridTemplateColumns: "110px 80px 1fr auto",
                gap: 12,
                alignItems: "start",
                padding: "10px 0",
                borderBottom: "1px solid #f3f4f6",
                fontSize: 12,
              }}
            >
              <span style={{ color: "#9ca3af", fontFamily: "monospace" }}>
                {new Date(log.timestamp).toLocaleTimeString()}
              </span>
              <Badge text={log.severity} color={m.color} bg={m.bg} />
              <div>
                <div style={{ fontWeight: 700, color: "#111827" }}>
                  {log.event}
                </div>
                {log.userId && (
                  <div style={{ color: "#6b7280", fontSize: 11 }}>
                    uid:{log.userId}
                  </div>
                )}
                {log.meta && (
                  <div
                    style={{
                      fontFamily: "monospace",
                      fontSize: 10.5,
                      color: "#6b7280",
                      marginTop: 2,
                    }}
                  >
                    {JSON.stringify(log.meta)}
                  </div>
                )}
              </div>
              <span style={{ color: "#d1d5db", fontSize: 10 }}>{log.id}</span>
            </div>
          );
        })}
      </div>
    </SectionCard>
  );
}

// ─────────────────────────────────────────────────────────────
// TAB: CHAT SUPPORT
// ─────────────────────────────────────────────────────────────

function ChatSupportTab() {
  const [threads] = useState<ChatThread[]>(INITIAL_CHATS);
  const [active, setActive] = useState<ChatThread | null>(threads[0]);

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "300px 1fr",
        gap: 16,
        height: 480,
      }}
    >
      {/* Thread list */}
      <div
        style={{
          border: "1px solid #e5e7eb",
          borderRadius: 8,
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div
          style={{
            padding: "10px 14px",
            fontWeight: 700,
            fontSize: 12,
            borderBottom: "1px solid #f3f4f6",
            background: "#fafafa",
            color: "#111827",
            textTransform: "uppercase",
            letterSpacing: "0.05em",
          }}
        >
          Threads
        </div>
        <div style={{ overflowY: "auto", flex: 1 }}>
          {threads.map((t) => {
            const m = CHAT_STATUS_META[t.status];
            const isActive = active?.id === t.id;
            return (
              <div
                key={t.id}
                onClick={() => setActive(t)}
                style={{
                  padding: "12px 14px",
                  borderBottom: "1px solid #f3f4f6",
                  cursor: "pointer",
                  background: isActive ? "#f5f3ff" : "#fff",
                  borderLeft: isActive
                    ? "3px solid #7c3aed"
                    : "3px solid transparent",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: 4,
                  }}
                >
                  <span
                    style={{
                      fontWeight: 700,
                      fontSize: 12,
                      color: "#111827",
                    }}
                  >
                    {t.userId}
                  </span>
                  <Badge text={t.status} color={m.color} bg={m.bg} />
                </div>
                <div
                  style={{
                    fontSize: 12,
                    color: "#374151",
                    fontWeight: 600,
                    marginBottom: 2,
                  }}
                >
                  {t.subject}
                </div>
                <div
                  style={{
                    fontSize: 11,
                    color: "#9ca3af",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {t.lastMessage}
                </div>
                <div
                  style={{ fontSize: 10, color: "#d1d5db", marginTop: 4 }}
                >
                  {relativeTime(t.lastActivity)}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Thread detail */}
      <div
        style={{
          border: "1px solid #e5e7eb",
          borderRadius: 8,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
      >
        {active ? (
          <>
            <div
              style={{
                padding: "12px 18px",
                borderBottom: "1px solid #f3f4f6",
                background: "#fafafa",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div>
                <div
                  style={{ fontWeight: 700, fontSize: 14, color: "#111827" }}
                >
                  {active.subject}
                </div>
                <div style={{ fontSize: 11, color: "#6b7280", marginTop: 2 }}>
                  {active.id} · User {active.userId}
                  {active.assignedAgent
                    ? ` · Agent ${active.assignedAgent}`
                    : ""}
                </div>
              </div>
              <Badge
                text={active.status}
                color={CHAT_STATUS_META[active.status].color}
                bg={CHAT_STATUS_META[active.status].bg}
              />
            </div>
            <div
              style={{
                flex: 1,
                overflowY: "auto",
                padding: "20px 18px",
                display: "flex",
                flexDirection: "column",
                gap: 12,
              }}
            >
              <div
                style={{
                  alignSelf: "flex-start",
                  background: "#f3f4f6",
                  borderRadius: "4px 12px 12px 12px",
                  padding: "10px 14px",
                  maxWidth: "70%",
                  fontSize: 13,
                  color: "#111827",
                }}
              >
                {active.lastMessage}
              </div>
            </div>
            <div
              style={{
                padding: "10px 14px",
                borderTop: "1px solid #f3f4f6",
                display: "flex",
                gap: 8,
              }}
            >
              <input
                placeholder="Reply to user…"
                style={{
                  flex: 1,
                  padding: "8px 12px",
                  border: "1px solid #d1d5db",
                  borderRadius: 6,
                  fontSize: 13,
                }}
              />
              <button
                style={{
                  background: "#7c3aed",
                  color: "#fff",
                  border: "none",
                  borderRadius: 6,
                  padding: "8px 18px",
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Send
              </button>
            </div>
          </>
        ) : (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              height: "100%",
              color: "#9ca3af",
              fontSize: 13,
            }}
          >
            Select a thread to view
          </div>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// TAB: LOYALTY CAMPAIGN MANAGEMENT  (SUPER_ADMIN / ADMIN only)
// ─────────────────────────────────────────────────────────────

function LoyaltyCampaignTab({ session }: { session: AdminSession }) {
  // ── Perks state ──────────────────────────────────────────
  const [perks, setPerks] = useState<LoyaltyPerk[]>(INITIAL_PERKS);
  const [perkForm, setPerkForm] = useState<Partial<LoyaltyPerk>>({
    tierTargets: [],
    discountPercent: 0,
    active: true,
  });
  const [perkError, setPerkError] = useState("");
  const [perkSuccess, setPerkSuccess] = useState("");

  // ── Templates state ───────────────────────────────────────
  const [templates, setTemplates] =
    useState<RetentionTemplate[]>(INITIAL_TEMPLATES);
  const [editingTpl, setEditingTpl] = useState<RetentionTemplate | null>(null);
  const [tplSuccess, setTplSuccess] = useState("");

  // ── Perk handlers ─────────────────────────────────────────
  const handlePerkTierToggle = (tier: LoyaltyClass) => {
    setPerkForm((prev) => {
      const existing = prev.tierTargets ?? [];
      return {
        ...prev,
        tierTargets: existing.includes(tier)
          ? existing.filter((t) => t !== tier)
          : [...existing, tier],
      };
    });
  };

  const handlePerkSave = () => {
    if (!perkForm.title?.trim()) {
      setPerkError("Title is required.");
      return;
    }
    if (!perkForm.description?.trim()) {
      setPerkError("Description is required.");
      return;
    }
    if (!perkForm.tierTargets?.length) {
      setPerkError("Select at least one tier target.");
      return;
    }
    if (!perkForm.validFrom || !perkForm.validUntil) {
      setPerkError("Valid date range is required.");
      return;
    }
    setPerkError("");
    const newPerk: LoyaltyPerk = {
      id: `prk-${Date.now()}`,
      title: perkForm.title!,
      description: perkForm.description!,
      tierTargets: perkForm.tierTargets!,
      discountPercent: perkForm.discountPercent ?? 0,
      validFrom: perkForm.validFrom!,
      validUntil: perkForm.validUntil!,
      broadcastSent: false,
      active: perkForm.active ?? true,
    };
    setPerks((prev) => [newPerk, ...prev]);
    setPerkForm({ tierTargets: [], discountPercent: 0, active: true });
    setPerkSuccess("Perk saved successfully.");
    setTimeout(() => setPerkSuccess(""), 3000);
  };

  const handleBroadcast = (id: string) => {
    setPerks((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              broadcastSent: true,
              broadcastAt: new Date().toISOString(),
            }
          : p
      )
    );
  };

  const handleTogglePerkActive = (id: string) => {
    setPerks((prev) =>
      prev.map((p) => (p.id === id ? { ...p, active: !p.active } : p))
    );
  };

  // ── Template handlers ─────────────────────────────────────
  const handleTemplateSave = () => {
    if (!editingTpl) return;
    setTemplates((prev) =>
      prev.map((t) =>
        t.id === editingTpl.id
          ? { ...editingTpl, lastEdited: new Date().toISOString() }
          : t
      )
    );
    setTplSuccess("Template saved.");
    setTimeout(() => setTplSuccess(""), 3000);
    setEditingTpl(null);
  };

  const handleTierTargetToggle = (tier: TierTarget) => {
    if (!editingTpl) return;
    const cur = editingTpl.tierTargets;
    setEditingTpl({
      ...editingTpl,
      tierTargets: cur.includes(tier)
        ? cur.filter((t) => t !== tier)
        : [...cur, tier],
    });
  };

  const WINDOW_LABELS: Record<ReminderWindow, string> = {
    "7_DAY": "7-Day Reminder",
    "3_DAY": "3-Day Reminder",
    "12_HOUR": "12-Hour Reminder",
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {/* ── Perk Configuration ──────────────────────────────── */}
      <SectionCard title="Configure & Broadcast Tier Perks">
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 16,
            marginTop: 16,
          }}
        >
          {/* Form */}
          <div
            style={{
              border: "1px solid #e5e7eb",
              borderRadius: 8,
              padding: 18,
              background: "#fafafa",
            }}
          >
            <div
              style={{
                fontWeight: 700,
                fontSize: 12,
                color: "#374151",
                marginBottom: 14,
                textTransform: "uppercase",
                letterSpacing: "0.05em",
              }}
            >
              New Perk
            </div>

            {perkError && (
              <div
                style={{
                  background: "#fee2e2",
                  color: "#991b1b",
                  padding: "8px 12px",
                  borderRadius: 6,
                  fontSize: 12,
                  marginBottom: 12,
                }}
              >
                {perkError}
              </div>
            )}
            {perkSuccess && (
              <div
                style={{
                  background: "#d1fae5",
                  color: "#065f46",
                  padding: "8px 12px",
                  borderRadius: 6,
                  fontSize: 12,
                  marginBottom: 12,
                }}
              >
                {perkSuccess}
              </div>
            )}

            <label style={labelStyle}>Perk Title</label>
            <input
              value={perkForm.title ?? ""}
              onChange={(e) =>
                setPerkForm((p) => ({ ...p, title: e.target.value }))
              }
              placeholder="e.g. Platinum Weekend Bonus"
              style={inputStyle}
            />

            <label style={labelStyle}>Description</label>
            <textarea
              value={perkForm.description ?? ""}
              onChange={(e) =>
                setPerkForm((p) => ({ ...p, description: e.target.value }))
              }
              placeholder="Describe the perk…"
              rows={3}
              style={{ ...inputStyle, resize: "vertical" }}
            />

            <label style={labelStyle}>Discount %</label>
            <input
              type="number"
              min={0}
              max={100}
              value={perkForm.discountPercent ?? 0}
              onChange={(e) =>
                setPerkForm((p) => ({
                  ...p,
                  discountPercent: Number(e.target.value),
                }))
              }
              style={inputStyle}
            />

            <label style={labelStyle}>Tier Targets</label>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 12 }}>
              {TIER_ORDER.map((tier) => {
                const sel = (perkForm.tierTargets ?? []).includes(tier);
                const m = LOYALTY_META[tier];
                return (
                  <span
                    key={tier}
                    onClick={() => handlePerkTierToggle(tier)}
                    style={{
                      cursor: "pointer",
                      padding: "4px 10px",
                      borderRadius: 4,
                      fontSize: 12,
                      fontWeight: 700,
                      border: `2px solid ${sel ? m.border : "#e5e7eb"}`,
                      background: sel ? m.bg : "#fff",
                      color: sel ? m.color : "#9ca3af",
                      transition: "all 0.15s",
                    }}
                  >
                    {m.icon} {tier}
                  </span>
                );
              })}
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 10,
                marginBottom: 12,
              }}
            >
              <div>
                <label style={labelStyle}>Valid From</label>
                <input
                  type="date"
                  value={perkForm.validFrom ?? ""}
                  onChange={(e) =>
                    setPerkForm((p) => ({ ...p, validFrom: e.target.value }))
                  }
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>Valid Until</label>
                <input
                  type="date"
                  value={perkForm.validUntil ?? ""}
                  onChange={(e) =>
                    setPerkForm((p) => ({ ...p, validUntil: e.target.value }))
                  }
                  style={inputStyle}
                />
              </div>
            </div>

            <Toggle
              checked={perkForm.active ?? true}
              onChange={(v) => setPerkForm((p) => ({ ...p, active: v }))}
              label="Activate immediately"
            />

            <button
              onClick={handlePerkSave}
              style={{
                marginTop: 14,
                width: "100%",
                background: "#7c3aed",
                color: "#fff",
                border: "none",
                borderRadius: 6,
                padding: "10px 0",
                fontWeight: 700,
                fontSize: 13,
                cursor: "pointer",
                letterSpacing: "0.03em",
              }}
            >
              Save Perk
            </button>
          </div>

          {/* Perk list */}
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {perks.map((perk) => (
              <div
                key={perk.id}
                style={{
                  border: `1px solid ${perk.active ? "#ede9fe" : "#e5e7eb"}`,
                  borderRadius: 8,
                  padding: 14,
                  background: perk.active ? "#faf5ff" : "#fafafa",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    marginBottom: 6,
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontWeight: 700,
                        fontSize: 13,
                        color: "#111827",
                      }}
                    >
                      {perk.title}
                    </div>
                    <div
                      style={{
                        fontSize: 11.5,
                        color: "#6b7280",
                        marginTop: 3,
                      }}
                    >
                      {perk.description}
                    </div>
                  </div>
                  <Toggle
                    checked={perk.active}
                    onChange={() => handleTogglePerkActive(perk.id)}
                  />
                </div>

                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: 4,
                    marginBottom: 8,
                  }}
                >
                  {perk.tierTargets.map((tier) => (
                    <LoyaltyBadge key={tier} tier={tier} />
                  ))}
                  {perk.discountPercent > 0 && (
                    <Badge
                      text={`${perk.discountPercent}% off`}
                      color="#065f46"
                      bg="#d1fae5"
                      border="#6ee7b7"
                    />
                  )}
                </div>

                <div
                  style={{
                    fontSize: 11,
                    color: "#9ca3af",
                    marginBottom: 10,
                  }}
                >
                  {perk.validFrom} → {perk.validUntil}
                </div>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  {perk.broadcastSent ? (
                    <span
                      style={{
                        fontSize: 11,
                        color: "#065f46",
                        fontWeight: 700,
                      }}
                    >
                      ✓ Broadcast sent{" "}
                      {perk.broadcastAt
                        ? relativeTime(perk.broadcastAt)
                        : ""}
                    </span>
                  ) : (
                    <button
                      onClick={() => handleBroadcast(perk.id)}
                      disabled={!perk.active}
                      style={{
                        background: perk.active ? "#7c3aed" : "#e5e7eb",
                        color: perk.active ? "#fff" : "#9ca3af",
                        border: "none",
                        borderRadius: 5,
                        padding: "5px 14px",
                        fontSize: 11,
                        fontWeight: 700,
                        cursor: perk.active ? "pointer" : "not-allowed",
                      }}
                    >
                      📡 Broadcast Live
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </SectionCard>

      {/* ── Retention Templates ───────────────────────────────── */}
      <SectionCard title="Automated Retention Message Templates">
        {tplSuccess && (
          <div
            style={{
              background: "#d1fae5",
              color: "#065f46",
              padding: "8px 14px",
              borderRadius: 6,
              fontSize: 12,
              marginTop: 12,
            }}
          >
            {tplSuccess}
          </div>
        )}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 14,
            marginTop: 16,
          }}
        >
          {templates.map((tpl) => {
            const isEditing = editingTpl?.id === tpl.id;
            const cur = isEditing ? editingTpl! : tpl;
            return (
              <div
                key={tpl.id}
                style={{
                  border: `1px solid ${tpl.enabled ? "#dbeafe" : "#e5e7eb"}`,
                  borderRadius: 8,
                  padding: 16,
                  background: tpl.enabled ? "#eff6ff" : "#fafafa",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 10,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <Badge
                      text={WINDOW_LABELS[tpl.window]}
                      color="#1e40af"
                      bg="#dbeafe"
                      border="#93c5fd"
                    />
                    <Badge
                      text={tpl.channel}
                      color="#374151"
                      bg="#f3f4f6"
                      border="#e5e7eb"
                    />
                    <span
                      style={{
                        fontSize: 11,
                        color: "#9ca3af",
                      }}
                    >
                      Last edited {relativeTime(tpl.lastEdited)}
                    </span>
                  </div>
                  <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                    <Toggle
                      checked={
                        isEditing ? editingTpl!.enabled : tpl.enabled
                      }
                      onChange={(v) => {
                        if (isEditing) {
                          setEditingTpl({ ...editingTpl!, enabled: v });
                        } else {
                          setTemplates((prev) =>
                            prev.map((t) =>
                              t.id === tpl.id ? { ...t, enabled: v } : t
                            )
                          );
                        }
                      }}
                      label={
                        (isEditing ? editingTpl!.enabled : tpl.enabled)
                          ? "Enabled"
                          : "Disabled"
                      }
                    />
                    {isEditing ? (
                      <>
                        <button
                          onClick={handleTemplateSave}
                          style={saveBtnStyle}
                        >
                          Save
                        </button>
                        <button
                          onClick={() => setEditingTpl(null)}
                          style={cancelBtnStyle}
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => setEditingTpl({ ...tpl })}
                        style={editBtnStyle}
                      >
                        Edit
                      </button>
                    )}
                  </div>
                </div>

                {/* Subject */}
                <label style={labelStyle}>Subject</label>
                {isEditing ? (
                  <input
                    value={editingTpl!.subject}
                    onChange={(e) =>
                      setEditingTpl({ ...editingTpl!, subject: e.target.value })
                    }
                    style={inputStyle}
                  />
                ) : (
                  <div
                    style={{
                      fontSize: 13,
                      fontWeight: 600,
                      color: "#111827",
                      marginBottom: 10,
                    }}
                  >
                    {tpl.subject}
                  </div>
                )}

                {/* Body */}
                <label style={labelStyle}>Message Body</label>
                {isEditing ? (
                  <textarea
                    value={editingTpl!.body}
                    onChange={(e) =>
                      setEditingTpl({ ...editingTpl!, body: e.target.value })
                    }
                    rows={3}
                    style={{ ...inputStyle, resize: "vertical" }}
                  />
                ) : (
                  <div
                    style={{
                      fontSize: 12.5,
                      color: "#374151",
                      lineHeight: 1.6,
                      marginBottom: 10,
                    }}
                  >
                    {tpl.body}
                  </div>
                )}

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 12,
                  }}
                >
                  {/* Channel */}
                  <div>
                    <label style={labelStyle}>Channel</label>
                    {isEditing ? (
                      <select
                        value={editingTpl!.channel}
                        onChange={(e) =>
                          setEditingTpl({
                            ...editingTpl!,
                            channel: e.target.value as RetentionTemplate["channel"],
                          })
                        }
                        style={inputStyle}
                      >
                        {["PUSH", "SMS", "EMAIL", "IN_APP"].map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <span style={{ fontSize: 12, color: "#374151" }}>
                        {tpl.channel}
                      </span>
                    )}
                  </div>

                  {/* Scheduled Time */}
                  <div>
                    <label style={labelStyle}>Send Time (local)</label>
                    {isEditing ? (
                      <input
                        type="time"
                        value={editingTpl!.scheduledAt ?? ""}
                        onChange={(e) =>
                          setEditingTpl({
                            ...editingTpl!,
                            scheduledAt: e.target.value,
                          })
                        }
                        style={inputStyle}
                      />
                    ) : (
                      <span style={{ fontSize: 12, color: "#374151" }}>
                        {tpl.scheduledAt ?? "Not scheduled"}
                      </span>
                    )}
                  </div>
                </div>

                {/* Tier targets */}
                <label style={{ ...labelStyle, marginTop: 10 }}>
                  Tier Targets
                </label>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {(["ALL", ...TIER_ORDER] as TierTarget[]).map((tier) => {
                    const isSel = (isEditing ? editingTpl! : tpl).tierTargets.includes(tier);
                    const m = tier !== "ALL" ? LOYALTY_META[tier as LoyaltyClass] : null;
                    return (
                      <span
                        key={tier}
                        onClick={() =>
                          isEditing && handleTierTargetToggle(tier)
                        }
                        style={{
                          cursor: isEditing ? "pointer" : "default",
                          padding: "3px 10px",
                          borderRadius: 4,
                          fontSize: 11,
                          fontWeight: 700,
                          border: `2px solid ${
                            isSel
                              ? m
                                ? m.border
                                : "#7c3aed"
                              : "#e5e7eb"
                          }`,
                          background: isSel
                            ? m
                              ? m.bg
                              : "#ede9fe"
                            : "#fff",
                          color: isSel
                            ? m
                              ? m.color
                              : "#4c1d95"
                            : "#9ca3af",
                          transition: "all 0.15s",
                        }}
                      >
                        {tier === "ALL" ? "⬡ ALL" : `${m!.icon} ${tier}`}
                      </span>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </SectionCard>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SHARED STYLES
// ─────────────────────────────────────────────────────────────

const labelStyle: React.CSSProperties = {
  display: "block",
  fontSize: 11,
  fontWeight: 700,
  color: "#6b7280",
  marginBottom: 4,
  letterSpacing: "0.04em",
  textTransform: "uppercase",
};

const inputStyle: React.CSSProperties = {
  display: "block",
  width: "100%",
  padding: "7px 10px",
  border: "1px solid #d1d5db",
  borderRadius: 6,
  fontSize: 13,
  color: "#111827",
  marginBottom: 12,
  background: "#fff",
  boxSizing: "border-box",
};

const saveBtnStyle: React.CSSProperties = {
  background: "#7c3aed",
  color: "#fff",
  border: "none",
  borderRadius: 5,
  padding: "5px 14px",
  fontSize: 12,
  fontWeight: 700,
  cursor: "pointer",
};

const cancelBtnStyle: React.CSSProperties = {
  background: "#fff",
  color: "#6b7280",
  border: "1px solid #d1d5db",
  borderRadius: 5,
  padding: "5px 14px",
  fontSize: 12,
  fontWeight: 700,
  cursor: "pointer",
};

const editBtnStyle: React.CSSProperties = {
  background: "#fff",
  color: "#7c3aed",
  border: "1px solid #7c3aed",
  borderRadius: 5,
  padding: "5px 14px",
  fontSize: 12,
  fontWeight: 700,
  cursor: "pointer",
};

// ─────────────────────────────────────────────────────────────
// METRIC CARD
// ─────────────────────────────────────────────────────────────

function MetricCard({
  label,
  value,
  sub,
  accent,
}: {
  label: string;
  value: string | number;
  sub?: string;
  accent?: string;
}) {
  return (
    <div
      style={{
        background: "#fff",
        border: "1px solid #e5e7eb",
        borderRadius: 10,
        padding: "18px 20px",
        borderTop: `3px solid ${accent ?? "#7c3aed"}`,
      }}
    >
      <div
        style={{
          fontSize: 11,
          color: "#9ca3af",
          fontWeight: 700,
          textTransform: "uppercase",
          letterSpacing: "0.06em",
          marginBottom: 8,
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontSize: 26,
          fontWeight: 900,
          color: "#111827",
          lineHeight: 1,
          marginBottom: 4,
          fontFamily: "monospace",
        }}
      >
        {value}
      </div>
      {sub && (
        <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 4 }}>{sub}</div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// ROOT PAGE
// ─────────────────────────────────────────────────────────────

type Tab =
  | "USERS"
  | "TASKS"
  | "TELEMETRY"
  | "CHAT"
  | "LOYALTY";

export default function AdminPage() {
  const session: AdminSession = SESSION;
  const [activeTab, setActiveTab] = useState<Tab>("USERS");

  const tabs: { id: Tab; label: string; restricted?: boolean }[] = [
    { id: "USERS", label: "User Matrix" },
    { id: "TASKS", label: "Task Board" },
    { id: "TELEMETRY", label: "Telemetry" },
    { id: "CHAT", label: "Chat Support" },
    {
      id: "LOYALTY",
      label: "Loyalty Campaigns",
      restricted: true,
    },
  ];

  const visibleTabs = tabs.filter(
    (t) => !t.restricted || canAccessLoyalty(session.role)
  );

  const metrics = useMemo(() => {
    const users = INITIAL_USERS;
    const active = users.filter((u) => u.status === "ACTIVE").length;
    const drivers = users.filter((u) => u.type === "DRIVER").length;
    const totalWallet = users.reduce(
      (s, u) => s + u.walletBalancePence,
      0
    );
    const platinum = users.filter(
      (u) => u.loyaltyClass === "PLATINUM" || u.loyaltyClass === "DIAMOND"
    ).length;
    return { active, drivers, totalWallet, platinum, total: users.length };
  }, []);

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f9fafb",
        fontFamily:
          "'DM Sans', 'IBM Plex Sans', -apple-system, BlinkMacSystemFont, sans-serif",
      }}
    >
      {/* ── Top Bar ──────────────────────────────────────────── */}
      <div
        style={{
          background: "#111827",
          padding: "0 32px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          height: 56,
          position: "sticky",
          top: 0,
          zIndex: 100,
          borderBottom: "2px solid #7c3aed",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span
            style={{
              fontSize: 20,
              fontWeight: 900,
              color: "#fff",
              letterSpacing: "-0.03em",
            }}
          >
            GLYDN
          </span>
          <span
            style={{
              fontSize: 10,
              color: "#7c3aed",
              background: "#1f1040",
              padding: "2px 8px",
              borderRadius: 4,
              fontWeight: 800,
              letterSpacing: "0.08em",
              border: "1px solid #7c3aed",
            }}
          >
            ADMIN CONTROL
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ textAlign: "right" }}>
            <div
              style={{ fontSize: 13, fontWeight: 700, color: "#fff" }}
            >
              {session.name}
            </div>
            <div style={{ fontSize: 10, color: "#7c3aed", fontWeight: 700 }}>
              {session.role} · {session.region}
            </div>
          </div>
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: "50%",
              background: "#7c3aed",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#fff",
              fontWeight: 900,
              fontSize: 14,
            }}
          >
            {session.name[0]}
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 1440, margin: "0 auto", padding: "28px 32px" }}>
        {/* ── Metrics ─────────────────────────────────────────── */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
            gap: 16,
            marginBottom: 28,
          }}
        >
          <MetricCard
            label="Total Users"
            value={metrics.total}
            sub="across all regions"
            accent="#7c3aed"
          />
          <MetricCard
            label="Active Users"
            value={metrics.active}
            sub={`${Math.round((metrics.active / metrics.total) * 100)}% of total`}
            accent="#059669"
          />
          <MetricCard
            label="Drivers"
            value={metrics.drivers}
            sub="verified & active"
            accent="#f59e0b"
          />
          <MetricCard
            label="Total Wallet"
            value={formatPence(metrics.totalWallet)}
            sub="escrow + live balances"
            accent="#0ea5e9"
          />
          <MetricCard
            label="Diamond+ Users"
            value={metrics.platinum}
            sub="highest loyalty tiers"
            accent="#4f46e5"
          />
          <MetricCard
            label="Open Disputes"
            value={INITIAL_CHATS.filter((c) => c.status === "ESCALATED").length}
            sub="requires resolution"
            accent="#dc2626"
          />
        </div>

        {/* ── Tabs ────────────────────────────────────────────── */}
        <div
          style={{
            display: "flex",
            gap: 0,
            borderBottom: "2px solid #e5e7eb",
            marginBottom: 24,
          }}
        >
          {visibleTabs.map((t) => {
            const isActive = activeTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                style={{
                  padding: "10px 20px",
                  fontSize: 13,
                  fontWeight: isActive ? 800 : 500,
                  color: isActive ? "#7c3aed" : "#6b7280",
                  background: "transparent",
                  border: "none",
                  borderBottom: isActive
                    ? "2px solid #7c3aed"
                    : "2px solid transparent",
                  marginBottom: -2,
                  cursor: "pointer",
                  letterSpacing: "0.02em",
                  transition: "color 0.15s",
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                {t.label}
                {t.id === "LOYALTY" && (
                  <span
                    style={{
                      fontSize: 9,
                      background: "#7c3aed",
                      color: "#fff",
                      padding: "1px 5px",
                      borderRadius: 3,
                      fontWeight: 800,
                      letterSpacing: "0.05em",
                    }}
                  >
                    ADMIN
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* ── Tab Content ─────────────────────────────────────── */}
        {activeTab === "USERS" && <UserMatrixTab session={session} />}
        {activeTab === "TASKS" && <TaskBoardTab />}
        {activeTab === "TELEMETRY" && <TelemetryTab />}
        {activeTab === "CHAT" && <ChatSupportTab />}
        {activeTab === "LOYALTY" && canAccessLoyalty(session.role) && (
          <LoyaltyCampaignTab session={session} />
        )}
        {activeTab === "LOYALTY" && !canAccessLoyalty(session.role) && (
          <div
            style={{
              textAlign: "center",
              padding: "80px 0",
              color: "#9ca3af",
              fontSize: 14,
            }}
          >
            🔒 Access restricted to ADMIN and SUPER_ADMIN roles.
          </div>
        )}
      </div>
    </div>
  );
}