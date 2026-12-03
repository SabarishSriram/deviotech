import { priceAfterDiscount } from "@/lib/referrals"
import { findReferralCode } from "@/lib/referrals-server"

/**
 * Live check for the apply form: /api/referral?code=RAHUL49
 * → { valid: true, code, discount, price } or { valid: false }.
 * Only says whether a code works; never who owns it.
 */
export async function GET(request: Request) {
  const input = new URL(request.url).searchParams.get("code") ?? ""
  const referral = await findReferralCode(input)
  const body = referral
    ? { valid: true, code: referral.code, discount: referral.discount, price: priceAfterDiscount(referral.discount) }
    : { valid: false }
  return Response.json(body, { headers: { "Cache-Control": "private, no-store" } })
}
