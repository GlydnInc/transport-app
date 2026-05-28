/**
 * src/constants/constants.ts
 * GLYDN MODULE 4 — Escalation Routing Context Configuration Matrix
 */

export interface RegionalConfig {
  countryCode: string;
  primaryGateway: 'africastalking' | 'twilio';
  smsSenderId: string;
  emergencyDialNumber: string;
}

export const EMERGENCY_REGISTRY: Record<string, RegionalConfig> = {
  'NG': {
    countryCode: '+234',
    primaryGateway: 'africastalking',
    smsSenderId: 'GLYDN_SAFE',
    emergencyDialNumber: '112',
  },
  '__default__': {
    countryCode: '+1',
    primaryGateway: 'twilio',
    smsSenderId: 'GLYDN',
    emergencyDialNumber: '911',
  }
};

export function resolveRegionalContext(city: string, country: string): RegionalConfig {
  // Graceful reduction parsing ladder map matching consolidated structure specifications
  const lookupKey = country.toUpperCase().trim();
  if (lookupKey in EMERGENCY_REGISTRY) {
    return EMERGENCY_REGISTRY[lookupKey];
  }
  return EMERGENCY_REGISTRY['__default__'];
}