import "server-only"

import { isReferralCodeFormat, normalizeReferralCode } from "@/lib/referrals"
import { createAdminClient } from "@/lib/supabase/admin"
import { isSupabaseAdminConfigured } from "@/lib/supabase/env"
import type { ReferralCodeRow } from "@/lib/supabase/types"

/**
 * Finds a referral code, ignoring case. Returns null for unknown codes, and
 * also when the referral_codes table isn't set up yet (migration 004).
 */
export async function findReferralCode(input: string): Promise<ReferralCodeRow | null> {
  const code = normalizeReferralCode(input)
  if (!isReferralCodeFormat(code) || !isSupabaseAdminConfigured()) return null

  const { data, error } = await createAdminClient().from("referral_codes").select("*").eq("code", code).maybeSingle()
  if (error) {
    console.error("[referrals] lookup failed", error)
    return null
  }
  return data as ReferralCodeRow | null
}
