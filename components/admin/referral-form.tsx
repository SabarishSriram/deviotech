"use client"

import { Check, Loader2, Plus, Shuffle } from "lucide-react"
import { useActionState, useState } from "react"

import { createReferralCode, updateReferralCode } from "@/app/admin/referrals/actions"
import { Button } from "@/components/ui/button"
import { formatPrice, pricing } from "@/data/site"
import { generateReferralCode } from "@/lib/referrals"
import type { ReferralCodeRow } from "@/lib/supabase/types"

const inputClass = "h-9 w-full rounded-lg border bg-background px-2.5 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"

/** Creates a code, or edits one when `referral` is given (the code itself can't change). */
export function ReferralForm({ referral }: { referral?: ReferralCodeRow }) {
  const [state, formAction, pending] = useActionState(referral ? updateReferralCode : createReferralCode, undefined)
  const [code, setCode] = useState("")

  return (
    <form action={formAction} className="grid gap-3 sm:grid-cols-2">
      {referral ? (
        <input type="hidden" name="code" value={referral.code} />
      ) : (
        <div className="space-y-1">
          <label htmlFor="referral-code" className="text-xs text-muted-foreground">
            Code <span className="opacity-70">(type one, generate one, or leave empty to generate on save)</span>
          </label>
          <div className="flex gap-2">
            <input
              id="referral-code"
              name="code"
              value={code}
              onChange={(event) => setCode(event.target.value)}
              minLength={3}
              maxLength={30}
              pattern="[A-Za-z0-9\-]{3,30}"
              title="3–30 letters, numbers or hyphens"
              placeholder="7KQ2XM"
              autoCapitalize="characters"
              spellCheck={false}
              className={`${inputClass} font-mono uppercase placeholder:normal-case`}
            />
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-9 shrink-0"
              onClick={() => setCode(generateReferralCode())}
            >
              <Shuffle aria-hidden="true" />
              Generate
            </Button>
          </div>
        </div>
      )}
      <label className="space-y-1">
        <span className="text-xs text-muted-foreground">Owner (who shares it)</span>
        <input name="ownerName" required maxLength={100} defaultValue={referral?.owner_name} placeholder="Rahul Verma" className={inputClass} />
      </label>
      <label className="space-y-1">
        <span className="text-xs text-muted-foreground">Discount for the applicant (₹ off {formatPrice(pricing.price)})</span>
        <input
          name="discount"
          type="number"
          required
          min={0}
          max={pricing.price}
          step={1}
          defaultValue={referral?.discount ?? pricing.defaultReferralDiscount}
          className={`${inputClass} tabular-nums`}
        />
      </label>
      <label className="space-y-1">
        <span className="text-xs text-muted-foreground">Owner&apos;s reward per paid student (₹)</span>
        <input name="reward" type="number" required min={0} step={1} defaultValue={referral?.reward ?? 0} className={`${inputClass} tabular-nums`} />
      </label>
      <label className={referral ? "space-y-1 sm:col-span-2" : "space-y-1"}>
        <span className="text-xs text-muted-foreground">Note (optional, only you see it)</span>
        <input name="note" maxLength={300} defaultValue={referral?.note ?? ""} placeholder="e.g. Batch 1 student, Instagram post" className={inputClass} />
      </label>

      <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
        <Button type="submit" size="sm" disabled={pending}>
          {pending ? <Loader2 className="animate-spin" aria-hidden="true" /> : referral ? <Check aria-hidden="true" /> : <Plus aria-hidden="true" />}
          {referral ? "Save changes" : "Create code"}
        </Button>
        <p aria-live="polite" className="text-xs">
          {state && "error" in state && <span className="text-destructive">{state.error}</span>}
          {state && "saved" in state && <span className="text-emerald-600 dark:text-emerald-400">Saved.</span>}
        </p>
      </div>
      {referral && (
        <p className="text-xs text-muted-foreground sm:col-span-2">
          A new discount only applies to people who apply from now on. Rewards are worked out from the current reward, for every paid student.
        </p>
      )}
    </form>
  )
}
