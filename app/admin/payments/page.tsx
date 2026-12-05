import type { Metadata } from "next"
import { connection } from "next/server"
import { Suspense } from "react"

import { AdminShell } from "@/components/admin/admin-shell"
import { PaymentQrTool, type PaymentApplication } from "@/components/admin/payment-qr-tool"
import { getTrack, trackShortName } from "@/data/tracks"
import { requireAdmin } from "@/lib/admin-session"
import { createAdminClient } from "@/lib/supabase/admin"
import { isSupabaseAdminConfigured } from "@/lib/supabase/env"
import type { ApplicationRow } from "@/lib/supabase/types"
import { defaultUpiId } from "@/lib/upi"

export const metadata: Metadata = {
  title: "Payments",
  robots: { index: false, follow: false },
}

type PaymentsPageProps = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

export default function AdminPaymentsPage({ searchParams }: PaymentsPageProps) {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-muted-foreground">Loading…</p>}>
      <Payments searchParams={searchParams} />
    </Suspense>
  )
}

async function Payments({ searchParams }: PaymentsPageProps) {
  // Always per-request: the session check compares against the current time.
  await connection()
  await requireAdmin()

  const params = await searchParams
  const initialStudentId = typeof params.student === "string" ? params.student : null

  if (!isSupabaseAdminConfigured()) {
    return (
      <AdminShell>
        <p className="rounded-xl border bg-card p-6 text-muted-foreground">The database isn&apos;t connected.</p>
      </AdminShell>
    )
  }

  const { data, error } = await createAdminClient().from("applications").select("*").order("created_at", { ascending: false })
  const all = (data ?? []) as ApplicationRow[]

  // One tiny query tells us whether migrations/005_payments.sql has been run (it fails if the column is missing).
  const { error: recordsError } = await createAdminClient().from("applications").select("paid_at").limit(1)
  const recordsReady = !recordsError

  const applications: PaymentApplication[] = all.map((app) => {
    const track = getTrack(app.track)
    return {
      id: app.id,
      full_name: app.full_name,
      email: app.email,
      phone: app.phone,
      status: app.status,
      discount: app.discount ?? 0,
      referral_code: app.referral_code ?? null,
      trackName: track?.name ?? app.track,
      trackShort: track ? trackShortName(track) : app.track,
      created_at: app.created_at,
      paid_at: app.paid_at ?? null,
      amount_paid: app.amount_paid ?? null,
      upi_transaction_id: app.upi_transaction_id ?? null,
    }
  })

  return (
    <AdminShell>
      {error && (
        <p role="alert" className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-destructive">
          Couldn&apos;t load applications: {error.message}
        </p>
      )}
      {recordsError && (
        <p role="alert" className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-amber-700 dark:text-amber-400">
          Payment records aren&apos;t set up in the database yet. Paste <span className="font-mono">supabase/migrations/005_payments.sql</span>{" "}
          into Supabase → SQL Editor and run it. QR codes still work.
        </p>
      )}
      <PaymentQrTool
        applications={applications}
        initialUpiId={defaultUpiId}
        initialStudentId={initialStudentId}
        recordsReady={recordsReady}
      />
    </AdminShell>
  )
}
