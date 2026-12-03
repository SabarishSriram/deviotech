"use client"

import { BadgePercent, Check, Loader2 } from "lucide-react"
import { useEffect, useState } from "react"
import { useWatch, type Control } from "react-hook-form"

import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { formatPrice, pricing } from "@/data/site"
import { checkReferralCode, type ReferralCheck } from "@/lib/applications"
import { isReferralCodeFormat, normalizeReferralCode } from "@/lib/referrals"
import type { ApplicationInput } from "@/lib/validations/apply"

/** Optional referral code with a live "₹49 off" check as the applicant types. */
export function ReferralCodeField({ control }: { control: Control<ApplicationInput> }) {
  const value = useWatch({ control, name: "referralCode" }) ?? ""
  const code = normalizeReferralCode(value)
  const checkable = isReferralCodeFormat(code)

  // The latest answer from the server, tagged with the code it was for.
  const [check, setCheck] = useState<{ code: string; result: ReferralCheck } | null>(null)

  useEffect(() => {
    if (!checkable) return
    const controller = new AbortController()
    // Wait until they stop typing for a moment before asking the server.
    const timer = setTimeout(() => {
      checkReferralCode(code, controller.signal)
        .then((result) => setCheck({ code, result }))
        .catch(() => {})
    }, 400)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [code, checkable])

  const result = checkable && check?.code === code ? check.result : null

  return (
    <FormField
      control={control}
      name="referralCode"
      render={({ field }) => (
        <FormItem>
          <FormLabel>
            Referral code <span className="font-normal text-muted-foreground">(optional)</span>
          </FormLabel>
          <FormControl>
            <Input
              autoCapitalize="characters"
              autoComplete="off"
              spellCheck={false}
              placeholder="e.g. RAHUL49"
              className="h-11 font-mono uppercase placeholder:font-sans placeholder:normal-case"
              {...field}
              value={field.value ?? ""}
            />
          </FormControl>
          <div aria-live="polite" className="text-xs">
            {!checkable ? (
              <FormDescription className="flex items-center gap-1.5 text-xs">
                <BadgePercent className="size-3.5" aria-hidden="true" />
                Got a code from a friend? Enter it for a discount.
              </FormDescription>
            ) : result === null ? (
              <p className="flex items-center gap-1.5 text-muted-foreground">
                <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                Checking code…
              </p>
            ) : result.valid ? (
              <p className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                <Check className="size-3.5" aria-hidden="true" />
                {formatPrice(result.discount)} off. If you continue after your 1:1, you&apos;ll pay {formatPrice(result.price)}{" "}
                instead of {formatPrice(pricing.price)}.
              </p>
            ) : (
              <p className="text-destructive">That referral code isn&apos;t valid. Check it, or leave this empty.</p>
            )}
          </div>
          <FormMessage />
        </FormItem>
      )}
    />
  )
}
