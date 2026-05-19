import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * 1. STYLING HELPER (Existing)
 * This allows your dashboard components to look correct.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * 2. MONEY HELPER (New)
 * This converts Kobo (database) to Naira (display).
 * Example: 50000 becomes ₦500.00
 */
export function formatNaira(kobo: number): string {
  const naira = kobo / 100;
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 2,
  }).format(naira);
}
// Add this to the existing import at the top of utils.ts
import { Role } from "@/types/index"; 

// ... keep your existing cn and formatNaira functions ...

/**
 * 3. ALIAS FOR ADMIN (New)
 * Maps formatPence to formatNaira so the Admin code works without changes.
 */
export const formatPence = formatNaira;

/**
 * 4. PERMISSION HELPER (New)
 * Shared rule for accessing sensitive admin tabs.
 */
export const canAccessLoyalty = (role: Role): boolean => {
  return role === "ADMIN" || role === "SUPER_ADMIN";
};