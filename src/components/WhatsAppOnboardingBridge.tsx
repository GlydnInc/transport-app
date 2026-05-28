// Example formatting block to place in your Onboarding / Verification flow
const driverPhone = userProfile.phone_number; // e.g., "08051102782" or "+2348051102782"
let cleanPhone = driverPhone.replace(/\D/g, '');
if (cleanPhone.startsWith('0') && cleanPhone.length === 11) {
  cleanPhone = '234' + cleanPhone.substring(1);
}

// This is the direct link string you attach to your "Connect WhatsApp" button
const registrationWhatsAppUrl = `https://wa.me/2348051102782?text=VERIFY_GLYDN_ACCOUNT_${cleanPhone}`;