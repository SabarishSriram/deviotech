import { pricing } from "@/data/site"

/** Codes are 3–30 capital letters, digits or hyphens, e.g. "RAHUL49". */
export const REFERRAL_CODE_PATTERN = /^[A-Z0-9-]{3,30}$/

/** Applicants can type a code in any case and with stray spaces. */
export function normalizeReferralCode(value: string) {
  return value.trim().toUpperCase()
}

export function isReferralCodeFormat(value: string) {
  return REFERRAL_CODE_PATTERN.test(value)
}

/** What the applicant pays after a discount, never below ₹0. */
export function priceAfterDiscount(discount: number) {
  return Math.max(0, pricing.price - discount)
}

/** Shareable apply link that fills the code in, e.g. https://devvytech.in/apply?ref=RAHUL49 */
export function referralLink(siteUrl: string, code: string) {
  return `${siteUrl}/apply?ref=${encodeURIComponent(code)}`
}

// No 0/O or 1/I/L, so codes are easy to read out and type correctly.
const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"

/** Makes a new code: 6 random capitals and digits, e.g. "7KQ2XM". */
export function generateReferralCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(6))
  return Array.from(bytes, (b) => CODE_ALPHABET[b % CODE_ALPHABET.length]).join("")
}
