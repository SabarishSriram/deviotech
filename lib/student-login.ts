import "server-only"

import { randomBytes } from "node:crypto"

import { createAdminClient } from "@/lib/supabase/admin"

/** Readable, random temporary password, e.g. "devvy-k3Fp9xQ2wZ". */
function temporaryPassword() {
  return `devvy-${randomBytes(8).toString("base64url").slice(0, 10)}`
}

/** Supabase has no "get user by email", so page through the users (fine at this size). */
async function findUserIdByEmail(email: string): Promise<string | null> {
  const supabase = createAdminClient()
  const target = email.toLowerCase()
  for (let page = 1; page <= 50; page++) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 1000 })
    if (error) return null
    const match = data.users.find((user) => user.email?.toLowerCase() === target)
    if (match) return match.id
    if (data.users.length < 1000) return null
  }
  return null
}

export type StudentLoginResult =
  /** A new temporary password was set; email it to the student. */
  | { ok: true; email: string; fullName: string; password: string }
  /** They already had a login and `resetExisting` was false: nothing to send but a reminder. */
  | { ok: true; email: string; fullName: string; password: null }
  | { ok: false; error: string }

/**
 * Gives an application a student portal login.
 *
 * - No login yet: creates one with a temporary password (changed on first login).
 * - Already has one (e.g. they applied twice): links this application to it. The
 *   password is only replaced when `resetExisting` is true, so applying again
 *   never locks someone out of a login they're using.
 */
export async function provisionStudentLogin(applicationId: string, { resetExisting }: { resetExisting: boolean }): Promise<StudentLoginResult> {
  const supabase = createAdminClient()

  const { data: application } = await supabase
    .from("applications")
    .select("id, email, full_name, user_id")
    .eq("id", applicationId)
    .single()
  if (!application) return { ok: false, error: "Application not found." }

  let userId: string | null = application.user_id

  // Someone who applied twice already has a login from their other application.
  if (!userId) {
    const { data: sibling } = await supabase
      .from("applications")
      .select("user_id")
      .eq("email", application.email.toLowerCase())
      .not("user_id", "is", null)
      .limit(1)
      .maybeSingle()
    userId = sibling?.user_id ?? null
  }

  let password: string | null = null
  if (userId) {
    if (resetExisting) {
      password = temporaryPassword()
      // The emailed password is temporary: the student must replace it on next login.
      const { error } = await supabase.auth.admin.updateUserById(userId, {
        password,
        app_metadata: { must_change_password: true },
      })
      if (error) return { ok: false, error: error.message }
    }
  } else {
    password = temporaryPassword()
    const { data, error } = await supabase.auth.admin.createUser({
      email: application.email,
      password,
      email_confirm: true,
      user_metadata: { full_name: application.full_name },
      app_metadata: { must_change_password: true },
    })
    if (data.user) {
      userId = data.user.id
    } else if (error?.code === "email_exists" || error?.code === "user_already_exists") {
      // A leftover login with no application linked to it (e.g. the application
      // was deleted). It can't open the portal on its own, so it's safe to give
      // it a fresh password and link it to this application.
      const existingId = await findUserIdByEmail(application.email)
      if (!existingId) return { ok: false, error: error.message }
      const { error: updateError } = await supabase.auth.admin.updateUserById(existingId, {
        password,
        app_metadata: { must_change_password: true },
      })
      if (updateError) return { ok: false, error: updateError.message }
      userId = existingId
    } else {
      return { ok: false, error: error?.message ?? "Could not create the login." }
    }
  }

  const { error } = await supabase.from("applications").update({ user_id: userId }).eq("id", applicationId)
  if (error) return { ok: false, error: error.message }

  return { ok: true, email: application.email, fullName: application.full_name, password }
}
