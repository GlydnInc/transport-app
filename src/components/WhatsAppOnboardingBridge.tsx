// src/components/WhatsAppOnboardingBridge.tsx
'use client';

import { useState, useCallback } from 'react';

// ── Constants ────────────────────────────────────────────────────────────────
const GLYDN_WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_BUSINESS_NUMBER ?? '2348051102782';
const GLYDN_VERIFY_KEYWORD  = 'VERIFY_GLYDN_ACCOUNT';

// ── Phone normaliser (NG-first: 0XXXXXXXXXX → 234XXXXXXXXX) ─────────────────
function normalisePhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('0') && digits.length === 11) {
    return '234' + digits.substring(1);
  }
  // already carries country code
  return digits;
}

function buildWhatsAppUrl(normalisedPhone: string): string {
  const text = encodeURIComponent(`${GLYDN_VERIFY_KEYWORD}_${normalisedPhone}`);
  return `https://wa.me/${GLYDN_WHATSAPP_NUMBER}?text=${text}`;
}

// ── Hook ─────────────────────────────────────────────────────────────────────
interface UseWhatsAppBridgeOptions {
  phoneNumber: string;
}

interface UseWhatsAppBridgeReturn {
  normalisedPhone: string;
  whatsAppUrl:     string;
  handleConnect:   () => void;
  isReady:         boolean;
  error:           string | null;
}

export function useWhatsAppBridge({ phoneNumber }: UseWhatsAppBridgeOptions): UseWhatsAppBridgeReturn {
  const [error, setError] = useState<string | null>(null);

  const normalisedPhone = normalisePhone(phoneNumber);
  const isReady         = normalisedPhone.length >= 10 && GLYDN_WHATSAPP_NUMBER.length > 0;
  const whatsAppUrl     = isReady ? buildWhatsAppUrl(normalisedPhone) : '';

  const handleConnect = useCallback(() => {
    if (!isReady) {
      setError('Phone number is invalid or WhatsApp configuration is missing.');
      return;
    }
    setError(null);
    window.open(whatsAppUrl, '_blank', 'noopener,noreferrer');
  }, [isReady, whatsAppUrl]);

  return { normalisedPhone, whatsAppUrl, handleConnect, isReady, error };
}

// ── Component ─────────────────────────────────────────────────────────────────
interface WhatsAppOnboardingBridgeProps {
  phoneNumber:  string;
  driverName?:  string;
  className?:   string;
}

export default function WhatsAppOnboardingBridge({
  phoneNumber,
  driverName,
  className = '',
}: WhatsAppOnboardingBridgeProps) {
  const { normalisedPhone, handleConnect, isReady, error } = useWhatsAppBridge({ phoneNumber });

  return (
    <div
      className={`w-full rounded-xl border border-slate-800 bg-[#0f172a] p-6 ${className}`}
      style={{ background: 'linear-gradient(135deg, #0f172a 0%, #090D16 100%)' }}
    >
      {/* Header */}
      <div className="mb-4 flex items-center gap-3">
        {/* WhatsApp icon — inline SVG, no external dependency */}
        <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-[#25D366]/10">
          <svg
            viewBox="0 0 24 24"
            fill="currentColor"
            className="h-5 w-5 text-[#25D366]"
            aria-hidden="true"
          >
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
          </svg>
        </span>
        <div>
          <p className="font-mono text-sm font-500 text-slate-300">WhatsApp Verification</p>
          {driverName && (
            <p className="font-mono text-xs text-slate-400">{driverName}</p>
          )}
        </div>
      </div>

      {/* Normalised number display */}
      <div className="mb-5 rounded-lg border border-slate-700 bg-[#090D16] px-4 py-3">
        <p className="mb-1 font-mono text-xs text-slate-500">Registered number</p>
        <p className="font-mono text-sm text-slate-300">
          {isReady ? `+${normalisedPhone}` : <span className="text-red-400">Invalid number</span>}
        </p>
      </div>

      {/* Error state */}
      {error && (
        <div className="mb-4 rounded-lg border border-red-800/50 bg-red-950/30 px-4 py-3">
          <p className="font-mono text-xs text-red-400">{error}</p>
        </div>
      )}

      {/* CTA */}
      <button
        type="button"
        onClick={handleConnect}
        disabled={!isReady}
        className={[
          'w-full rounded-lg px-4 py-3 font-mono text-sm font-500 transition-all duration-200',
          isReady
            ? 'bg-amber-500 text-[#090D16] hover:bg-amber-400 active:scale-[0.98]'
            : 'cursor-not-allowed bg-slate-800 text-slate-600',
        ].join(' ')}
      >
        Connect via WhatsApp
      </button>

      <p className="mt-3 text-center font-mono text-xs text-slate-500">
        You will be redirected to WhatsApp to complete verification
      </p>
    </div>
  );
}