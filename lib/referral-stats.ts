import { hasPaid, type ApplicationRow, type ReferralCodeRow } from "@/lib/supabase/types"

export type ReferredApplication = Pick<
  ApplicationRow,
  "id" | "created_at" | "full_name" | "email" | "track" | "status" | "referral_code" | "discount"
>

export type ReferralStats = {
  /** Everyone who applied with the code */
  applied: number
  /** Of those, how many are Paid, Building or Certified */
  paid: number
  /** Rupees knocked off for the students who paid */
  discountGiven: number
  /** Rupees the owner has earned: reward × paid students */
  rewardEarned: number
}

/** Counts one code's applicants, using the discount each was promised when they applied. */
export function referralStats(referral: ReferralCodeRow, applications: ReferredApplication[]): ReferralStats {
  const mine = applications.filter((a) => a.referral_code === referral.code)
  const paid = mine.filter((a) => hasPaid(a.status))
  return {
    applied: mine.length,
    paid: paid.length,
    discountGiven: paid.reduce((sum, a) => sum + (a.discount ?? 0), 0),
    rewardEarned: paid.length * referral.reward,
  }
}
