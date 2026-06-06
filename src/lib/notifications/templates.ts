// src/lib/notifications/templates.ts
// All notification templates — email HTML + WhatsApp plain text + in-app copy

const BRAND_DARK  = '#090d16';
const BRAND_AMBER = '#f59e0b';
const SLATE_100   = '#f1f5f9';
const SLATE_400   = '#94a3b8';

function emailShell(title: string, body: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<meta name="color-scheme" content="light dark"/>
<style>
body{margin:0;padding:24px;font-family:ui-sans-serif,system-ui,sans-serif;background:#f8fafc;}
.wrap{max-width:520px;margin:0 auto;background:#fff;border:1px solid #e2e8f0;border-radius:6px;overflow:hidden;}
.hd{background:${BRAND_DARK};padding:24px 28px;}
.hd-word{font-size:22px;font-weight:900;letter-spacing:.2em;color:${BRAND_AMBER};text-transform:uppercase;}
.hd-sub{font-size:10px;letter-spacing:.3em;color:${SLATE_400};text-transform:uppercase;margin-top:2px;}
.bd{padding:28px;}
.bd p{color:#334155;font-size:14px;line-height:1.7;margin:0 0 16px;}
.btn{display:inline-block;background:${BRAND_AMBER};color:${BRAND_DARK};font-weight:700;
font-size:12px;letter-spacing:.1em;text-transform:uppercase;padding:12px 24px;
text-decoration:none;border-radius:4px;}
.ft{padding:16px 28px;border-top:1px solid #e2e8f0;font-size:11px;color:#94a3b8;text-align:center;}
@media(prefers-color-scheme:dark){
body{background:${BRAND_DARK}!important;}
.wrap{background:#0f172a!important;border-color:#1e293b!important;}
.bd p{color:${SLATE_100}!important;}
}
</style>
</head>
<body>
<div class="wrap">
  <div class="hd">
    <div class="hd-word">GLYDN</div>
    <div class="hd-sub">${title}</div>
  </div>
  <div class="bd">${body}</div>
  <div class="ft">© ${new Date().getFullYear()} GLYDN · glydn.live · You are receiving this because you hold an account on the GLYDN platform.</div>
</div>
</body>
</html>`;
}

// ── Template definitions ───────────────────────────────────────────────────────

export interface BookingConfirmedVars {
  riderName:       string;
  operatorName:    string;
  pickupAddress:   string;
  dropoffAddress:  string;
  scheduledAt:     string;
  fareNaira:       string;
  bookingRef:      string;
}

export function tplBookingConfirmed(v: BookingConfirmedVars) {
  const body = `
    <p>Hi <strong>${v.riderName}</strong>,</p>
    <p>Your Cruise has been confirmed and your Operator is assigned.</p>
    <table style="width:100%;border-collapse:collapse;font-size:13px;margin-bottom:16px;">
      <tr><td style="padding:6px 0;color:#64748b;">Operator</td><td style="padding:6px 0;font-weight:600;">${v.operatorName}</td></tr>
      <tr><td style="padding:6px 0;color:#64748b;">From</td><td style="padding:6px 0;">${v.pickupAddress}</td></tr>
      <tr><td style="padding:6px 0;color:#64748b;">To</td><td style="padding:6px 0;">${v.dropoffAddress}</td></tr>
      <tr><td style="padding:6px 0;color:#64748b;">Scheduled</td><td style="padding:6px 0;">${v.scheduledAt}</td></tr>
      <tr><td style="padding:6px 0;color:#64748b;">Fare</td><td style="padding:6px 0;font-weight:700;color:${BRAND_AMBER};">${v.fareNaira}</td></tr>
      <tr><td style="padding:6px 0;color:#64748b;">Ref</td><td style="padding:6px 0;font-family:monospace;">${v.bookingRef}</td></tr>
    </table>`;
  return {
    subject: `Cruise Confirmed — ${v.bookingRef}`,
    html:    emailShell('Cruise Confirmed', body),
    whatsapp: `GLYDN: Your Cruise is confirmed!\nOperator: ${v.operatorName}\nFrom: ${v.pickupAddress}\nTo: ${v.dropoffAddress}\nScheduled: ${v.scheduledAt}\nFare: ${v.fareNaira}\nRef: ${v.bookingRef}`,
    inApp: { title: 'Cruise Confirmed', body: `${v.operatorName} is your Operator for ${v.pickupAddress} → ${v.dropoffAddress}` },
  };
}

export interface BookingCancelledVars {
  riderName:  string;
  bookingRef: string;
  reason?:    string;
}

export function tplBookingCancelled(v: BookingCancelledVars) {
  const body = `
    <p>Hi <strong>${v.riderName}</strong>,</p>
    <p>Your Cruise booking <strong>${v.bookingRef}</strong> has been cancelled.${v.reason ? ` Reason: ${v.reason}.` : ''}</p>
    <p>Any escrow held will be released to your wallet within 24 hours.</p>`;
  return {
    subject: `Cruise Cancelled — ${v.bookingRef}`,
    html:    emailShell('Cruise Cancelled', body),
    whatsapp: `GLYDN: Cruise ${v.bookingRef} cancelled.${v.reason ? ` Reason: ${v.reason}.` : ''} Escrow released within 24h.`,
    inApp: { title: 'Cruise Cancelled', body: `Booking ${v.bookingRef} was cancelled.${v.reason ? ` ${v.reason}` : ''}` },
  };
}

export interface SOSVars {
  contactName:  string;
  riderName:    string;
  trackingUrl:  string;
  coordinates?: string;
}

export function tplSOS(v: SOSVars) {
  const body = `
    <p style="color:#dc2626;font-weight:700;font-size:16px;">⚠ EMERGENCY ALERT</p>
    <p>Hi <strong>${v.contactName}</strong>,</p>
    <p><strong>${v.riderName}</strong> has triggered an emergency SOS on the GLYDN platform.</p>
    ${v.coordinates ? `<p>Last known position: <strong>${v.coordinates}</strong></p>` : ''}
    <p style="text-align:center;margin:24px 0;"><a class="btn" href="${v.trackingUrl}">Open Live Tracking</a></p>
    <p style="font-size:12px;color:#94a3b8;">If this was a test or accidental activation, please confirm with the rider directly.</p>`;
  return {
    subject: `🚨 GLYDN SOS — ${v.riderName} needs help`,
    html:    emailShell('Emergency SOS', body),
    whatsapp: `🚨 GLYDN EMERGENCY: ${v.riderName} has triggered SOS. Open live tracking: ${v.trackingUrl}`,
    inApp: { title: '🚨 SOS Activated', body: `Emergency broadcast sent to your contacts.` },
  };
}

export interface WalletFundedVars {
  riderName:    string;
  amountNaira:  string;
  newBalance:   string;
}

export function tplWalletFunded(v: WalletFundedVars) {
  const body = `
    <p>Hi <strong>${v.riderName}</strong>,</p>
    <p>Your GLYDN wallet has been credited.</p>
    <table style="width:100%;border-collapse:collapse;font-size:13px;">
      <tr><td style="padding:6px 0;color:#64748b;">Amount Credited</td><td style="padding:6px 0;font-weight:700;color:#10b981;">${v.amountNaira}</td></tr>
      <tr><td style="padding:6px 0;color:#64748b;">New Balance</td><td style="padding:6px 0;font-weight:700;">${v.newBalance}</td></tr>
    </table>`;
  return {
    subject: `Wallet Credited — ${v.amountNaira}`,
    html:    emailShell('Wallet Funded', body),
    whatsapp: `GLYDN: Your wallet has been credited ${v.amountNaira}. New balance: ${v.newBalance}.`,
    inApp: { title: 'Wallet Funded', body: `${v.amountNaira} added. Balance: ${v.newBalance}` },
  };
}

export interface OTPVars {
  name: string;
  otp:  string;
}

export function tplOTP(v: OTPVars) {
  const body = `
    <p>Hi <strong>${v.name}</strong>,</p>
    <p>Your GLYDN one-time access code is:</p>
    <p style="text-align:center;font-size:36px;font-weight:900;letter-spacing:.2em;color:${BRAND_AMBER};margin:24px 0;">${v.otp}</p>
    <p style="font-size:12px;color:#94a3b8;">This code expires in 10 seconds. Do not share it with anyone.</p>`;
  return {
    subject: 'Your GLYDN Access Code',
    html:    emailShell('Access Code', body),
    whatsapp: `GLYDN access code: ${v.otp}. Expires in 10 seconds. Do not share.`,
    inApp: { title: 'Access Code Sent', body: `Check your email for your one-time code.` },
  };
}

export interface LoyaltyTierVars {
  riderName: string;
  newTier:   string;
  oldTier:   string;
}

export function tplLoyaltyTier(v: LoyaltyTierVars) {
  const upgraded = ['GOLD','DIAMOND','PLATINUM'].indexOf(v.newTier) > ['GOLD','DIAMOND','PLATINUM'].indexOf(v.oldTier);
  const body = `
    <p>Hi <strong>${v.riderName}</strong>,</p>
    <p>Your loyalty tier has ${upgraded ? 'been upgraded' : 'changed'}.</p>
    <p style="text-align:center;font-size:28px;font-weight:900;color:${BRAND_AMBER};margin:20px 0;">${v.newTier}</p>
    ${upgraded ? `<p>You now have access to exclusive Cliqque circles and premium Cruise benefits.</p>` : `<p>Keep riding to maintain or restore your tier.</p>`}`;
  return {
    subject: `Your GLYDN Tier is now ${v.newTier}`,
    html:    emailShell('Loyalty Tier Update', body),
    whatsapp: `GLYDN: Your loyalty tier is now ${v.newTier}. ${upgraded ? 'Congratulations!' : 'Keep riding to maintain your status.'}`,
    inApp: { title: `Tier ${upgraded ? 'Upgrade' : 'Update'}: ${v.newTier}`, body: `Your loyalty tier changed from ${v.oldTier} to ${v.newTier}.` },
  };
}

export interface CliqqueInviteVars {
  inviteeName:  string;
  inviterName:  string;
  groupName:    string;
  groupTag:     string;
  inviteUrl:    string;
}

export function tplCliqqueInvite(v: CliqqueInviteVars) {
  const body = `
    <p>Hi <strong>${v.inviteeName}</strong>,</p>
    <p><strong>${v.inviterName}</strong> has invited you to join their exclusive Cliqque circle.</p>
    <table style="width:100%;border-collapse:collapse;font-size:13px;margin-bottom:16px;">
      <tr><td style="padding:6px 0;color:#64748b;">Group</td><td style="padding:6px 0;font-weight:600;">${v.groupName}</td></tr>
      <tr><td style="padding:6px 0;color:#64748b;">Tag</td><td style="padding:6px 0;font-family:monospace;color:${BRAND_AMBER};">#${v.groupTag}</td></tr>
    </table>
    <p style="text-align:center;margin:24px 0;"><a class="btn" href="${v.inviteUrl}">Accept Invitation</a></p>`;
  return {
    subject: `${v.inviterName} invited you to Cliqque — #${v.groupTag}`,
    html:    emailShell('Cliqque Invitation', body),
    whatsapp: `GLYDN Cliqque: ${v.inviterName} invited you to join "${v.groupName}" (#${v.groupTag}). Accept here: ${v.inviteUrl}`,
    inApp: { title: 'Cliqque Invitation', body: `${v.inviterName} invited you to #${v.groupTag}` },
  };
}

export interface OperatorAssignedVars {
  riderName:     string;
  operatorName:  string;
  vehicleModel:  string;
  plateNumber:   string;
  eta:           string;
  bookingRef:    string;
}

export function tplOperatorAssigned(v: OperatorAssignedVars) {
  const body = `
    <p>Hi <strong>${v.riderName}</strong>,</p>
    <p>Your Operator is on the way.</p>
    <table style="width:100%;border-collapse:collapse;font-size:13px;margin-bottom:16px;">
      <tr><td style="padding:6px 0;color:#64748b;">Operator</td><td style="padding:6px 0;font-weight:600;">${v.operatorName}</td></tr>
      <tr><td style="padding:6px 0;color:#64748b;">Vehicle</td><td style="padding:6px 0;">${v.vehicleModel}</td></tr>
      <tr><td style="padding:6px 0;color:#64748b;">Plate</td><td style="padding:6px 0;font-family:monospace;">${v.plateNumber}</td></tr>
      <tr><td style="padding:6px 0;color:#64748b;">ETA</td><td style="padding:6px 0;font-weight:700;color:${BRAND_AMBER};">${v.eta}</td></tr>
    </table>`;
  return {
    subject: `Your Operator is en route — ${v.bookingRef}`,
    html:    emailShell('Operator En Route', body),
    whatsapp: `GLYDN: ${v.operatorName} is on the way in a ${v.vehicleModel} (${v.plateNumber}). ETA: ${v.eta}. Ref: ${v.bookingRef}`,
    inApp: { title: 'Operator En Route', body: `${v.operatorName} · ${v.vehicleModel} · ${v.plateNumber} · ETA ${v.eta}` },
  };
}