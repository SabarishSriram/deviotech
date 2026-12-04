import type { ApplicationInput } from "@/lib/validations/apply"

export type SubmitApplicationResponse = {
  ok: true
  applicationId: string
  /** The referral code that was applied, in capitals, or null */
  referralCode: string | null
}

/** Thrown when the server rejects a field, e.g. an unknown referral code. */
export class ApplicationFieldError extends Error {
  constructor(
    public field: keyof ApplicationInput,
    message: string
  ) {
    super(message)
  }
}

/** Sends the application to the /api/apply route handler. */
export async function submitApplication(data: ApplicationInput): Promise<SubmitApplicationResponse> {
  const res = await fetch("/api/apply", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })

  if (!res.ok) {
    // 400 = a field the server rejected, 409 = already applied with this email.
    if (res.status === 400 || res.status === 409) {
      const body = await res.json().catch(() => null)
      const issue = body?.issues?.[0]
      const field = issue?.path?.[0]
      if (field === "referralCode" || field === "email") throw new ApplicationFieldError(field, issue.message)
    }
    throw new Error(`Application submit failed with status ${res.status}`)
  }

  return res.json()
}

export type ReferralCheck = { valid: true; code: string; discount: number; price: number } | { valid: false }

/** Asks the server whether a referral code works and what it takes off. */
export async function checkReferralCode(code: string, signal?: AbortSignal): Promise<ReferralCheck> {
  const res = await fetch(`/api/referral?code=${encodeURIComponent(code)}`, { signal })
  if (!res.ok) return { valid: false }
  return res.json()
}
