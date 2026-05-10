/**
 * kyc.ts
 * KYC (Know Your Customer) & KYB (Know Your Business) Engine
 *
 * Location: src/lib/kyc.ts
 *
 * Handles:
 *  - Individual rider & driver identity verification
 *  - Business/operator registration (KYB)
 *  - Document upload validation (type, size, format)
 *  - Verification status state machine
 *  - Audit log entries
 */

// ─────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────

export type UserRole = "RIDER" | "DRIVER" | "OPERATOR";

export type VerificationStatus =
  | "UNVERIFIED"
  | "DOCUMENTS_SUBMITTED"
  | "UNDER_REVIEW"
  | "VERIFIED"
  | "REJECTED"
  | "SUSPENDED";

export type DocumentType =
  | "NATIONAL_ID"
  | "PASSPORT"
  | "DRIVERS_LICENSE"
  | "PROOF_OF_ADDRESS"
  | "VEHICLE_REGISTRATION"
  | "VEHICLE_INSURANCE"
  | "BUSINESS_REGISTRATION"
  | "TAX_CERTIFICATE"
  | "SELFIE_WITH_ID";

export type DocumentStatus =
  | "PENDING"
  | "ACCEPTED"
  | "REJECTED"
  | "EXPIRED";

export interface UploadedDocument {
  id: string;
  type: DocumentType;
  /** File name as uploaded */
  fileName: string;
  /** MIME type — must be in ALLOWED_MIME_TYPES */
  mimeType: string;
  /** File size in bytes */
  sizeBytes: number;
  /** S3 object key or local path (never expose full S3 URL to client) */
  storageKey: string;
  status: DocumentStatus;
  uploadedAt: string;
  reviewedAt?: string;
  rejectionReason?: string;
  /** ISO date — document expiry (e.g. passport expiry) */
  expiresAt?: string;
}

export interface KYCProfile {
  userId: string;
  role: UserRole;
  status: VerificationStatus;
  firstName: string;
  lastName: string;
  dateOfBirth: string; // ISO 8601
  nationality: string;
  email: string;
  phoneNumber: string;
  documents: UploadedDocument[];
  createdAt: string;
  updatedAt: string;
  verifiedAt?: string;
  rejectionReasons?: string[];
  auditLog: AuditEntry[];
}

export interface KYBProfile {
  businessId: string;
  operatorUserId: string; // links to a KYCProfile
  status: VerificationStatus;
  businessName: string;
  registrationNumber: string;
  taxId: string;
  businessAddress: string;
  contactEmail: string;
  contactPhone: string;
  documents: UploadedDocument[];
  createdAt: string;
  updatedAt: string;
  verifiedAt?: string;
  auditLog: AuditEntry[];
}

export interface AuditEntry {
  timestamp: string;
  action: string;
  performedBy: "SYSTEM" | "REVIEWER" | "USER";
  details?: string;
}

// ─────────────────────────────────────────────
// CONSTANTS
// ─────────────────────────────────────────────

/** Maximum file size: 10 MB */
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;

/** Accepted MIME types for document uploads */
const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
]);

/** Required documents per role */
const REQUIRED_DOCUMENTS: Record<UserRole, DocumentType[]> = {
  RIDER: ["NATIONAL_ID", "SELFIE_WITH_ID"],
  DRIVER: [
    "NATIONAL_ID",
    "SELFIE_WITH_ID",
    "DRIVERS_LICENSE",
    "VEHICLE_REGISTRATION",
    "VEHICLE_INSURANCE",
  ],
  OPERATOR: [
    "NATIONAL_ID",
    "BUSINESS_REGISTRATION",
    "TAX_CERTIFICATE",
  ],
};

/** Valid status transitions */
const KYC_TRANSITIONS: Record<VerificationStatus, VerificationStatus[]> = {
  UNVERIFIED: ["DOCUMENTS_SUBMITTED"],
  DOCUMENTS_SUBMITTED: ["UNDER_REVIEW", "REJECTED"],
  UNDER_REVIEW: ["VERIFIED", "REJECTED"],
  VERIFIED: ["SUSPENDED"],
  REJECTED: ["DOCUMENTS_SUBMITTED"], // User can re-submit
  SUSPENDED: ["VERIFIED", "REJECTED"],
};

// ─────────────────────────────────────────────
// UTILITY: GENERATE IDs
// ─────────────────────────────────────────────

function generateId(prefix: string): string {
  const rand = Math.random().toString(36).substring(2, 10).toUpperCase();
  return `${prefix}-${rand}`;
}

// ─────────────────────────────────────────────
// UTILITY: AUDIT LOG
// ─────────────────────────────────────────────

function createAuditEntry(
  action: string,
  performedBy: AuditEntry["performedBy"],
  details?: string
): AuditEntry {
  return {
    timestamp: new Date().toISOString(),
    action,
    performedBy,
    details,
  };
}

// ─────────────────────────────────────────────
// DOCUMENT: VALIDATE UPLOAD
// ─────────────────────────────────────────────

export interface DocumentValidationResult {
  valid: boolean;
  errors: string[];
}

export function validateDocumentUpload(
  fileName: string,
  mimeType: string,
  sizeBytes: number
): DocumentValidationResult {
  const errors: string[] = [];

  if (!ALLOWED_MIME_TYPES.has(mimeType)) {
    errors.push(
      `File type "${mimeType}" is not accepted. ` +
        `Please upload a JPEG, PNG, WebP, or PDF.`
    );
  }

  if (sizeBytes > MAX_FILE_SIZE_BYTES) {
    const sizeMB = (sizeBytes / 1024 / 1024).toFixed(1);
    errors.push(
      `File "${fileName}" is ${sizeMB}MB. Maximum allowed size is 10MB.`
    );
  }

  if (sizeBytes === 0) {
    errors.push(`File "${fileName}" appears to be empty.`);
  }

  // Basic filename sanity check
  const ext = fileName.split(".").pop()?.toLowerCase();
  const allowedExtensions = ["jpg", "jpeg", "png", "webp", "pdf"];
  if (!ext || !allowedExtensions.includes(ext)) {
    errors.push(
      `File extension ".${ext}" is not recognised. ` +
        `Use: ${allowedExtensions.join(", ")}`
    );
  }

  return { valid: errors.length === 0, errors };
}

// ─────────────────────────────────────────────
// DOCUMENT: CREATE UPLOADED DOCUMENT
// ─────────────────────────────────────────────

export function createUploadedDocument(
  type: DocumentType,
  fileName: string,
  mimeType: string,
  sizeBytes: number,
  storageKey: string,
  expiresAt?: string
): UploadedDocument {
  const validation = validateDocumentUpload(fileName, mimeType, sizeBytes);
  if (!validation.valid) {
    throw new Error(
      `Document validation failed:\n${validation.errors.join("\n")}`
    );
  }

  return {
    id: generateId("DOC"),
    type,
    fileName,
    mimeType,
    sizeBytes,
    storageKey,
    status: "PENDING",
    uploadedAt: new Date().toISOString(),
    expiresAt,
  };
}

// ─────────────────────────────────────────────
// KYC: CREATE PROFILE
// ─────────────────────────────────────────────

export function createKYCProfile(params: {
  userId: string;
  role: UserRole;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  nationality: string;
  email: string;
  phoneNumber: string;
}): KYCProfile {
  const now = new Date().toISOString();
  return {
    ...params,
    status: "UNVERIFIED",
    documents: [],
    createdAt: now,
    updatedAt: now,
    auditLog: [
      createAuditEntry(
        "PROFILE_CREATED",
        "SYSTEM",
        `${params.role} profile created for ${params.email}`
      ),
    ],
  };
}

// ─────────────────────────────────────────────
// KYC: ADD DOCUMENT TO PROFILE
// ─────────────────────────────────────────────

export function addDocumentToProfile(
  profile: KYCProfile,
  document: UploadedDocument
): KYCProfile {
  // Replace if same document type already exists (re-submission)
  const filtered = profile.documents.filter((d) => d.type !== document.type);

  return {
    ...profile,
    documents: [...filtered, document],
    updatedAt: new Date().toISOString(),
    auditLog: [
      ...profile.auditLog,
      createAuditEntry(
        "DOCUMENT_UPLOADED",
        "USER",
        `${document.type} uploaded: ${document.fileName}`
      ),
    ],
  };
}

// ─────────────────────────────────────────────
// KYC: CHECK REQUIRED DOCUMENTS
// ─────────────────────────────────────────────

export interface DocumentCompletenessResult {
  complete: boolean;
  missing: DocumentType[];
  accepted: DocumentType[];
  pending: DocumentType[];
  rejected: DocumentType[];
}

export function checkDocumentCompleteness(
  profile: KYCProfile
): DocumentCompletenessResult {
  const required = REQUIRED_DOCUMENTS[profile.role];
  const uploadedByType = new Map(profile.documents.map((d) => [d.type, d]));

  const missing: DocumentType[] = [];
  const accepted: DocumentType[] = [];
  const pending: DocumentType[] = [];
  const rejected: DocumentType[] = [];

  for (const docType of required) {
    const doc = uploadedByType.get(docType);
    if (!doc) {
      missing.push(docType);
    } else if (doc.status === "ACCEPTED") {
      accepted.push(docType);
    } else if (doc.status === "REJECTED") {
      rejected.push(docType);
    } else {
      pending.push(docType);
    }
  }

  return {
    complete: missing.length === 0 && rejected.length === 0,
    missing,
    accepted,
    pending,
    rejected,
  };
}

// ─────────────────────────────────────────────
// KYC: SUBMIT FOR REVIEW
// ─────────────────────────────────────────────

export function submitKYCForReview(profile: KYCProfile): KYCProfile {
  const completeness = checkDocumentCompleteness(profile);

  if (!completeness.complete) {
    throw new Error(
      `Cannot submit for review. Missing documents: ${completeness.missing.join(", ")}. ` +
        (completeness.rejected.length > 0
          ? `Documents needing re-upload: ${completeness.rejected.join(", ")}.`
          : "")
    );
  }

  const allowed = KYC_TRANSITIONS[profile.status];
  if (!allowed.includes("DOCUMENTS_SUBMITTED")) {
    throw new Error(
      `Cannot submit from current status: ${profile.status}`
    );
  }

  return {
    ...profile,
    status: "DOCUMENTS_SUBMITTED",
    updatedAt: new Date().toISOString(),
    auditLog: [
      ...profile.auditLog,
      createAuditEntry(
        "SUBMITTED_FOR_REVIEW",
        "USER",
        "All required documents submitted."
      ),
    ],
  };
}

// ─────────────────────────────────────────────
// KYC: APPROVE / REJECT (Reviewer actions)
// ─────────────────────────────────────────────

export function approveKYC(
  profile: KYCProfile,
  reviewerNote?: string
): KYCProfile {
  const allowed = KYC_TRANSITIONS[profile.status];
  if (!allowed.includes("VERIFIED")) {
    throw new Error(
      `Cannot approve from status: ${profile.status}`
    );
  }
  const now = new Date().toISOString();
  return {
    ...profile,
    status: "VERIFIED",
    verifiedAt: now,
    updatedAt: now,
    auditLog: [
      ...profile.auditLog,
      createAuditEntry(
        "KYC_APPROVED",
        "REVIEWER",
        reviewerNote ?? "Identity verification passed."
      ),
    ],
  };
}

export function rejectKYC(
  profile: KYCProfile,
  reasons: string[]
): KYCProfile {
  const allowed = KYC_TRANSITIONS[profile.status];
  if (!allowed.includes("REJECTED")) {
    throw new Error(
      `Cannot reject from status: ${profile.status}`
    );
  }
  const now = new Date().toISOString();
  return {
    ...profile,
    status: "REJECTED",
    updatedAt: now,
    rejectionReasons: reasons,
    auditLog: [
      ...profile.auditLog,
      createAuditEntry(
        "KYC_REJECTED",
        "REVIEWER",
        `Reasons: ${reasons.join("; ")}`
      ),
    ],
  };
}

// ─────────────────────────────────────────────
// KYB: CREATE BUSINESS PROFILE
// ─────────────────────────────────────────────

export function createKYBProfile(params: {
  operatorUserId: string;
  businessName: string;
  registrationNumber: string;
  taxId: string;
  businessAddress: string;
  contactEmail: string;
  contactPhone: string;
}): KYBProfile {
  const now = new Date().toISOString();
  return {
    businessId: generateId("BIZ"),
    ...params,
    status: "UNVERIFIED",
    documents: [],
    createdAt: now,
    updatedAt: now,
    auditLog: [
      createAuditEntry(
        "BUSINESS_PROFILE_CREATED",
        "SYSTEM",
        `KYB profile created for ${params.businessName}`
      ),
    ],
  };
}

// ─────────────────────────────────────────────
// EXPORTS: CONSTANTS (for UI)
// ─────────────────────────────────────────────

export const KYC_REQUIRED_DOCUMENTS = REQUIRED_DOCUMENTS;
export const DOCUMENT_MAX_SIZE_MB = MAX_FILE_SIZE_BYTES / 1024 / 1024;
export const ACCEPTED_FILE_TYPES = Array.from(ALLOWED_MIME_TYPES);

export const DOCUMENT_LABELS: Record<DocumentType, string> = {
  NATIONAL_ID: "National ID Card",
  PASSPORT: "Passport",
  DRIVERS_LICENSE: "Driver's Licence",
  PROOF_OF_ADDRESS: "Proof of Address",
  VEHICLE_REGISTRATION: "Vehicle Registration",
  VEHICLE_INSURANCE: "Vehicle Insurance",
  BUSINESS_REGISTRATION: "Business Registration Certificate",
  TAX_CERTIFICATE: "Tax Certificate",
  SELFIE_WITH_ID: "Selfie Holding Your ID",
};

export const VERIFICATION_STATUS_LABELS: Record<VerificationStatus, string> = {
  UNVERIFIED: "Not Started",
  DOCUMENTS_SUBMITTED: "Documents Submitted",
  UNDER_REVIEW: "Under Review",
  VERIFIED: "Verified",
  REJECTED: "Action Required",
  SUSPENDED: "Suspended",
};