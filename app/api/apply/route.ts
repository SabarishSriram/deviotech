import { after } from "next/server"

import { getTrack } from "@/data/tracks"
import { formatPrice } from "@/data/site"
import { isEmailConfigured, sendApplicationReceived } from "@/lib/email"
import { priceAfterDiscount } from "@/lib/referrals"
import { findReferralCode } from "@/lib/referrals-server"
import { provisionStudentLogin } from "@/lib/student-login"
import { createAdminClient } from "@/lib/supabase/admin"
import { isSupabaseAdminConfigured } from "@/lib/supabase/env"
import { applicationSchema } from "@/lib/validations/apply"

/** Validates an application and stores it in the Supabase `applications` table. */
export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return Response.json({ ok: false, error: "Invalid JSON body" }, { status: 400 })
  }

  const parsed = applicationSchema.safeParse(body)
  if (!parsed.success) {
    return Response.json(
      { ok: false, error: "Validation failed", issues: parsed.error.issues },
      { status: 400 }
    )
  }

  if (!isSupabaseAdminConfigured()) {
    console.error("[api/apply] SUPABASE_SECRET_KEY / URL missing — application not saved")
    return Response.json({ ok: false, error: "Applications are temporarily unavailable" }, { status: 503 })
  }

  const application = parsed.data
  const email = application.email.toLowerCase()
  const supabase = createAdminClient()

  // One application per person: refuse a new one while an earlier one is still
  // in progress (New through Certified). Only after a rejection can they apply again.
  const { data: existing, error: existingError } = await supabase
    .from("applications")
    .select("id")
    .eq("email", email)
    .neq("status", "rejected")
    .limit(1)
  if (existingError) {
    console.error("[api/apply] duplicate check failed", existingError)
    return Response.json({ ok: false, error: "Could not save application" }, { status: 500 })
  }
  if (existing.length > 0) {
    return Response.json(
      {
        ok: false,
        error: "Already applied",
        issues: [
          {
            path: ["email"],
            message: "You've already applied with this email. Log in to your student portal, or reply to your confirmation email if you need help.",
          },
        ],
      },
      { status: 409 }
    )
  }

  // An unknown code is an error on that field, so the applicant can fix or clear it.
  const referral = application.referralCode ? await findReferralCode(application.referralCode) : null
  if (application.referralCode && !referral) {
    return Response.json(
      {
        ok: false,
        error: "Validation failed",
        issues: [{ path: ["referralCode"], message: "That referral code isn't valid" }],
      },
      { status: 400 }
    )
  }

  const { data, error } = await supabase
    .from("applications")
    .insert({
      full_name: application.fullName,
      email,
      phone: application.phone,
      college: application.college,
      year: application.year,
      github: application.github,
      linkedin: application.linkedin || null,
      track: application.track,
      skill_level: application.skillLevel,
      // The form no longer asks this; the column is still required in the database.
      motivation: "",
      // Only sent with a code, so applying still works before migration 004 is run
      ...(referral && { referral_code: referral.code, discount: referral.discount }),
    })
    .select("id")
    .single()

  if (error) {
    console.error("[api/apply] insert failed", error)
    return Response.json({ ok: false, error: "Could not save application" }, { status: 500 })
  }

  if (isEmailConfigured()) {
    // Don't make the applicant wait on Supabase and SMTP: run once the response is out.
    // Only when email works, because a login nobody receives is no use.
    after(async () => {
      // Create their portal login. Someone applying again keeps their existing password.
      const login = await provisionStudentLogin(data.id, { resetExisting: false }).catch((error: unknown) => ({
        ok: false as const,
        error: error instanceof Error ? error.message : String(error),
      }))
      if (!login.ok) console.error("[api/apply] automatic login failed; send it from admin", login.error)

      try {
        await sendApplicationReceived({
          to: application.email,
          name: application.fullName,
          trackName: getTrack(application.track)?.name ?? application.track,
          login: login.ok ? (login.password ? { password: login.password } : "existing") : undefined,
          referral: referral
            ? { code: referral.code, price: formatPrice(priceAfterDiscount(referral.discount)), discount: formatPrice(referral.discount) }
            : undefined,
        })
      } catch (error) {
        console.error("[api/apply] confirmation email failed", error)
      }
    })
  }

  return Response.json({ ok: true, applicationId: data.id, referralCode: referral?.code ?? null }, { status: 200 })
}
