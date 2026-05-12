// src/lib/kyc.ts

export type KYCLevel = 'none' | 'basic' | 'standard' | 'enhanced';
export type KYCStepStatus = 'pending' | 'submitted' | 'verified' | 'rejected';

export interface KYCStep {
  id: string;
  label: string;
  status: KYCStepStatus;
  requiredForLevel: KYCLevel;
  submittedAt?: Date;
  verifiedAt?: Date;
  rejectionReason?: string;
}

export interface KYCProfile {
  userId: string;
  level: KYCLevel;
  overallStatus: 'incomplete' | 'pending_review' | 'approved' | 'rejected';
  steps: KYCStep[];
  canBook: boolean;
  canAccessWallet: boolean;
  nextRequiredStep: KYCStep | null;
  lastUpdated: Date;
}

export const KYC_REQUIRED_DOCUMENTS: string[] = [
  'email_verification',
  'phone_verification',
  'profile_completion',
  'government_id',
  'selfie_check',
  'address_proof',
  'financial_screening',
];

export const DOCUMENT_LABELS: Record<string, string> = {
  email_verification: 'Email Verification',
  phone_verification: 'Phone Verification',
  profile_completion: 'Profile Completion',
  government_id: 'Government ID Upload',
  selfie_check: 'Selfie / Liveness Check',
  address_proof: 'Proof of Address',
  financial_screening: 'Financial Screening',
};

const STEP_DEFINITIONS: Omit<
  KYCStep,
  'status' | 'submittedAt' | 'verifiedAt' | 'rejectionReason'
>[] = KYC_REQUIRED_DOCUMENTS.map((id) => ({
  id,
  label: DOCUMENT_LABELS[id],
  requiredForLevel: ((): KYCLevel => {
    if (id === 'email_verification' || id === 'phone_verification') return 'basic';
    if (id === 'address_proof' || id === 'financial_screening') return 'enhanced';
    return 'standard';
  })(),
}));

function deriveLevel(steps: KYCStep[]): KYCLevel {
  const allVerified = (ids: string[]) =>
    ids.every((id) => steps.find((s) => s.id === id)?.status === 'verified');

  if (allVerified(KYC_REQUIRED_DOCUMENTS)) return 'enhanced';

  if (
    allVerified([
      'email_verification',
      'phone_verification',
      'profile_completion',
      'government_id',
      'selfie_check',
    ])
  )
    return 'standard';

  if (allVerified(['email_verification', 'phone_verification'])) return 'basic';

  return 'none';
}

function deriveOverallStatus(steps: KYCStep[]): KYCProfile['overallStatus'] {
  if (steps.some((s) => s.status === 'rejected')) return 'rejected';
  if (steps.some((s) => s.status === 'submitted')) return 'pending_review';
  if (steps.every((s) => s.status === 'verified')) return 'approved';
  return 'incomplete';
}

export async function getKYCStatus(userId: string): Promise<KYCProfile> {
  const mockStepStatuses: Record<string, KYCStepStatus> = {
    email_verification: 'verified',
    phone_verification: 'verified',
    profile_completion: 'pending',
    government_id: 'pending',
    selfie_check: 'pending',
    address_proof: 'pending',
    financial_screening: 'pending',
  };

  const steps: KYCStep[] = STEP_DEFINITIONS.map((def) => ({
    ...def,
    status: mockStepStatuses[def.id] ?? 'pending',
  }));

  const level = deriveLevel(steps);
  const overallStatus = deriveOverallStatus(steps);
  const nextRequiredStep =
    steps.find((s) => s.status === 'pending' || s.status === 'rejected') ?? null;

  const levelRank: Record<KYCLevel, number> = {
    none: 0,
    basic: 1,
    standard: 2,
    enhanced: 3,
  };

  return {
    userId,
    level,
    overallStatus,
    steps,
    canBook: levelRank[level] >= levelRank['basic'],
    canAccessWallet: levelRank[level] >= levelRank['standard'],
    nextRequiredStep,
    lastUpdated: new Date(),
  };
}
