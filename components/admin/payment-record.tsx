"use client"

import { Check, Loader2, Receipt, TriangleAlert } from "lucide-react"
import { useActionState, useState } from "react"

import { recordPayment } from "@/app/admin/actions"
import { Button } from "@/components/ui/button"
import { formatPrice } from "@/data/site"
import { hasPaid, statusLabels, type ApplicationStatus } from "@/lib/supabase/types"

const dateFormat = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" })

export type PaymentRecordProps = {
  applicationId: string
  /** What the student should pay now: the fee minus their referral discount. */
  expectedAmount: number
  status: ApplicationStatus
  paidAt: string | null
  amountPaid: number | null
  upiReference: string | null
  /** False when migrations/005_payments.sql hasn't been run yet. */
  ready: boolean
}

/** Shows a student's payment record, or a small form to add the UPI reference. */
export function PaymentRecord({
  applicationId,
  expectedAmount,
  status,
  paidAt,
  amountPaid,
  upiReference,
  ready,
}: PaymentRecordProps) {
  const [state, formAction, pending] = useActionState(recordPayment, undefined)
  const [editing, setEditing] = useState(upiReference === null)

  const showForm = editing || upiReference === null

  return (
    <div className="space-y-3">
      {!ready && (
        <p className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-700 dark:text-amber-400">
          Payment records aren&apos;t set up in the database yet. Paste <span className="font-mono">supabase/migrations/005_payments.sql</span>{" "}
          into Supabase → SQL Editor and run it.
        </p>
      )}

      {paidAt && (
        <div className="rounded-xl border bg-muted/40 p-3">
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Receipt className="size-3.5" aria-hidden="true" />
            Payment record
          </p>
          <p className="mt-1 text-sm">
            <span className="font-semibold tabular-nums">{formatPrice(amountPaid ?? expectedAmount)}</span> recorded on{" "}
            {dateFormat.format(new Date(paidAt))}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            UPI reference:{" "}
            {upiReference ? (
              <span className="font-mono text-foreground">{upiReference}</span>
            ) : (
              <span className="text-amber-600 dark:text-amber-400">not recorded yet</span>
            )}
          </p>
          {!hasPaid(status) && (
            <p className="mt-1 text-xs text-amber-600 dark:text-amber-400">
              Status is currently {statusLabels[status]}. The record is kept for your accounts.
            </p>
          )}
        </div>
      )}

      {showForm ? (
        <form action={formAction} className="space-y-2">
          <input type="hidden" name="id" value={applicationId} />
          <label className="block">
            <span className="text-xs text-muted-foreground">UPI reference from your bank or UPI app</span>
            <input
              name="upiReference"
              required
              minLength={4}
              maxLength={60}
              defaultValue={upiReference ?? ""}
              placeholder="e.g. 438712096531"
              autoComplete="off"
              spellCheck={false}
              className="mt-1 h-9 w-full rounded-lg border bg-background px-3 font-mono text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            />
          </label>
          <Button type="submit" size="sm" disabled={pending || !ready} className="w-full">
            {pending ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Check aria-hidden="true" />}
            {paidAt ? "Save reference" : `Record ${formatPrice(expectedAmount)} payment`}
          </Button>
          {state?.error && <p className="text-xs text-destructive">{state.error}</p>}
          {state?.saved && !state.error && <p className="text-xs text-emerald-600 dark:text-emerald-400">Saved.</p>}
        </form>
      ) : (
        <button type="button" onClick={() => setEditing(true)} className="text-xs text-muted-foreground hover:text-foreground">
          Correct the reference
        </button>
      )}

      {!paidAt && (
        <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
          <TriangleAlert className="mt-0.5 size-3.5 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
          <span>Use this after the money shows in your bank app. It also marks the student Paid.</span>
        </p>
      )}
    </div>
  )
}
