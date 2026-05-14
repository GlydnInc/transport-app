// ─── CORE ENUMS & TYPES ───
export type Role = "SUPER_ADMIN" | "ADMIN" | "SUPPORT" | "VIEWER";
export type UserStatus = "ACTIVE" | "SUSPENDED" | "PENDING" | "BANNED" | "OFFLINE";
export type UserType = "PASSENGER" | "DRIVER" | "OPERATOR" | "STAFF";
export type LoyaltyClass = "BRONZE" | "SILVER" | "GOLD" | "DIAMOND" | "PLATINUM";
export type TierTarget = LoyaltyClass | "ALL";
export type TelemetrySeverity = "INFO" | "WARN" | "ERROR" | "CRITICAL";

// ─── INTERFACES ───
export interface AdminSession {
  id: string;
  name: string;
  role: Role;
  region: string;
  avatar?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  type: UserType;
  status: UserStatus;
  loyaltyClass: LoyaltyClass;
  walletBalancePence: number;
  joinedDate: string;
  region: string;
}

export interface TelemetryLog {
  id: string;
  timestamp: string;
  severity: TelemetrySeverity;
  event: string;
  userId?: string;
  meta?: Record<string, unknown>;
}