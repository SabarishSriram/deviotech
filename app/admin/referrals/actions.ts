"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { z } from "zod"

import { formatPrice, pricing } from "@/data/site"
import { requireAdmin } from "@/lib/admin-session"
import { generateReferralCode, isReferralCodeFormat, normalizeReferralCode } from "@/lib/referrals"
import { createAdminClient } from "@/lib/supabase/admin"

export type ReferralFormState = { error: string } | { saved: true } | undefined

const rupees = (label: string, max: number) =>
  z.coerce
    .number({ error: `${label} must be a number` })
    .int(`${label} must be a whole number of rupees`)
    .min(0, `${label} can't be negative`)
    .max(max, `${label} can be at most ${formatPrice(max)}`)

const referralSchema = z.object({
  ownerName: z.string().trim().min(1, "Enter who the code belongs to").max(100, "Owner name is too long"),
  note: z.string().trim().max(300, "Keep the note under 300 characters"),
  // A discount bigger than the price would make the program free or negative.
  discount: rupees("Discount", pricing.price),
  reward: rupees("Reward", 100_000),
})

function readForm(formData: FormData) {
  return referralSchema.safeParse({
    ownerName: formData.get("ownerName") ?? "",
    note: formData.get("note") ?? "",
    discount: formData.get("discount") ?? "",
    reward: formData.get("reward") ?? "",
  })
}

/**
 * Creates a referral code, then opens its page (with the share link).
 * Leave the code empty to have one generated, e.g. 7KQ2XM.
 */
export async function createReferralCode(_: ReferralFormState, formData: FormData): Promise<ReferralFormState> {
  await requireAdmin()

  const typed = normalizeReferralCode(String(formData.get("code") ?? ""))
  if (typed && !isReferralCodeFormat(typed)) return { error: "Codes are 3–30 letters, numbers or hyphens, e.g. RAHUL49." }
  const parsed = readForm(formData)
  if (!parsed.success) return { error: parsed.error.issues[0].message }

  // A generated code could clash with an existing one, so try a few times.
  let code = typed || generateReferralCode()
  for (let attempt = 1; ; attempt++) {
    const { error } = await createAdminClient().from("referral_codes").insert({
      code,
      owner_name: parsed.data.ownerName,
      note: parsed.data.note || null,
      discount: parsed.data.discount,
      reward: parsed.data.reward,
    })
    if (!error) break
    // 23505 = unique violation: the code is taken.
    if (error.code === "23505") {
      if (typed) return { error: `${code} already exists. Pick another code.` }
      if (attempt < 5) {
        code = generateReferralCode()
        continue
      }
    }
    console.error("[admin] referral create failed", error)
    return { error: `Couldn't save: ${error.message}` }
  }

  revalidatePath("/admin/referrals", "layout")
  redirect(`/admin/referrals/${encodeURIComponent(code)}`)
}

/**
 * Changes a code's owner, note, discount or reward. The code itself can't change,
 * because people may already be sharing it. Applicants who already applied keep
 * the discount they were shown.
 */
export async function updateReferralCode(_: ReferralFormState, formData: FormData): Promise<ReferralFormState> {
  await requireAdmin()

  const code = normalizeReferralCode(String(formData.get("code") ?? ""))
  const parsed = readForm(formData)
  if (!parsed.success) return { error: parsed.error.issues[0].message }

  const { error } = await createAdminClient()
    .from("referral_codes")
    .update({
      owner_name: parsed.data.ownerName,
      note: parsed.data.note || null,
      discount: parsed.data.discount,
      reward: parsed.data.reward,
    })
    .eq("code", code)
  if (error) {
    console.error("[admin] referral update failed", error)
    return { error: `Couldn't save: ${error.message}` }
  }

  revalidatePath("/admin/referrals", "layout")
  return { saved: true }
}
