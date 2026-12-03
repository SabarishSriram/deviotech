"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

import { checkAdminCredentials, endAdminSession, requireAdmin, startAdminSession } from "@/lib/admin-session"
import { isTrackProject } from "@/data/docs"
import { isEmailConfigured, sendPortalCredentials } from "@/lib/email"
import { createAdminClient } from "@/lib/supabase/admin"
import { isApplicationStatus } from "@/lib/supabase/types"
import { provisionStudentLogin } from "@/lib/student-login"

export type AdminLoginState = { error: string } | { redirectTo: string } | undefined

export async function adminLogin(_: AdminLoginState, formData: FormData): Promise<AdminLoginState> {
  const username = String(formData.get("username") ?? "")
  const password = String(formData.get("password") ?? "")

  if (!checkAdminCredentials(username, password)) {
    // Slow down password guessing
    await new Promise((resolve) => setTimeout(resolve, 800))
    return { error: "Wrong username or password." }
  }

  await startAdminSession()
  // Full page load to /admin (see LoginForm), same reason as the student login.
  return { redirectTo: "/admin" }
}

export async function adminLogout() {
  await endAdminSession()
  revalidatePath("/", "layout")
  redirect("/admin/login")
}

export async function updateApplicationStatus(formData: FormData) {
  await requireAdmin()
  const id = String(formData.get("id") ?? "")
  const status = formData.get("status")
  if (!id || !isApplicationStatus(status)) return

  const { error } = await createAdminClient().from("applications").update({ status }).eq("id", id)
  if (error) console.error("[admin] status update failed", error)
  revalidatePath("/admin", "layout")
}

export async function updateApplicationProject(formData: FormData) {
  await requireAdmin()
  const id = String(formData.get("id") ?? "")
  const project = String(formData.get("project") ?? "")
  if (!id) return

  const supabase = createAdminClient()
  const { data: application } = await supabase.from("applications").select("track").eq("id", id).single()
  // Empty clears the assignment; anything else must be one of the track's projects.
  if (!application || (project && !isTrackProject(application.track, project))) return

  const { error } = await supabase.from("applications").update({ project: project || null }).eq("id", id)
  if (error) console.error("[admin] project update failed", error)
  revalidatePath("/admin", "layout")
}

export type StudentLoginState =
  | { email: string; password: string; emailed: boolean; emailError?: string }
  | { error: string }
  | undefined

/**
 * Creates (or resets) the student's portal login for an application, emails
 * the credentials when SMTP is configured, and returns them once as a fallback.
 * New applicants get one automatically when they apply (see /api/apply); this
 * is for resending or resetting by hand.
 */
export async function createStudentLogin(_: StudentLoginState, formData: FormData): Promise<StudentLoginState> {
  await requireAdmin()
  const id = String(formData.get("id") ?? "")

  const login = await provisionStudentLogin(id, { resetExisting: true })
  if (!login.ok) return { error: login.error }
  // resetExisting always sets a new password.
  const password = login.password!

  const supabase = createAdminClient()
  const { data: application } = await supabase.from("applications").select("status").eq("id", id).single()
  if (application?.status === "new") await supabase.from("applications").update({ status: "contacted" }).eq("id", id)
  const email = login.email

  let emailed = false
  let emailError: string | undefined
  if (isEmailConfigured()) {
    try {
      await sendPortalCredentials({ to: email, name: login.fullName, password })
      emailed = true
    } catch (error) {
      console.error("[admin] credentials email failed", error)
      emailError = error instanceof Error ? error.message : "Email failed"
    }
  }

  revalidatePath("/admin", "layout")
  return { email, password, emailed, emailError }
}
