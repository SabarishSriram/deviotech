import { BadgePercent, Check, KeyRound, Video, Wallet, type LucideIcon } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"

import { FadeIn } from "@/components/fade-in"
import { Button } from "@/components/ui/button"
import { formatPrice, pricing, successPage } from "@/data/site"
import { priceAfterDiscount } from "@/lib/referrals"
import { findReferralCode } from "@/lib/referrals-server"

export const metadata: Metadata = {
  title: "Application received",
  robots: { index: false },
}

const stepIcons: LucideIcon[] = [KeyRound, Video, Wallet]

/** Confirms the referral discount. Looked up on the server, so editing the URL can't fake one. */
async function ReferralNote({ searchParams }: Pick<PageProps<"/apply/success">, "searchParams">) {
  const { ref } = await searchParams
  const referral = typeof ref === "string" ? await findReferralCode(ref) : null
  if (!referral) return null
  return (
    <p className="mt-6 flex items-start gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-700 dark:text-emerald-400">
      <BadgePercent className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <span>
        Referral code <strong className="font-mono">{referral.code}</strong> applied: {formatPrice(referral.discount)} off. If you
        continue, you&apos;ll pay {formatPrice(priceAfterDiscount(referral.discount))} instead of {formatPrice(pricing.price)}.
      </span>
    </p>
  )
}

export default function ApplySuccessPage({ searchParams }: PageProps<"/apply/success">) {
  return (
    <div className="relative isolate px-4 py-20 sm:px-6 sm:py-28">
      <div
        aria-hidden="true"
        className="absolute top-16 left-1/2 -z-10 h-56 w-[min(32rem,90vw)] -translate-x-1/2 rounded-full bg-brand/20 blur-3xl"
      />
      <FadeIn className="mx-auto max-w-lg text-center">
        <div className="mx-auto flex size-16 items-center justify-center rounded-full border border-brand/40 bg-brand/10 text-brand-text">
          <Check className="size-8" strokeWidth={2.5} aria-hidden="true" />
        </div>
        <h1 className="mt-8 text-4xl font-semibold tracking-tight sm:text-5xl">{successPage.title}</h1>
        <p className="mt-4 text-lg text-muted-foreground">{successPage.description}</p>
      </FadeIn>

      <FadeIn delay={0.1} className="mx-auto mt-12 max-w-lg rounded-2xl border bg-card p-6 sm:p-8">
        <h2 className="font-mono text-xs tracking-wide text-muted-foreground uppercase">{successPage.nextStepsTitle}</h2>
        <ol className="mt-6 space-y-6">
          {successPage.nextSteps.map((step, index) => {
            const Icon = stepIcons[index] ?? Check
            return (
              <li key={step.title} className="flex gap-4">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border bg-muted/50">
                  <Icon className="size-4 text-brand-text" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-medium">{step.title}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{step.description}</p>
                </div>
              </li>
            )
          })}
        </ol>
        <Suspense fallback={null}>
          <ReferralNote searchParams={searchParams} />
        </Suspense>
      </FadeIn>

      <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <Button asChild size="lg" className="h-11 rounded-full px-6">
          <Link href={successPage.cta.href}>{successPage.cta.label}</Link>
        </Button>
        <Button asChild variant="outline" size="lg" className="h-11 rounded-full px-6">
          <Link href={successPage.secondaryCta.href}>{successPage.secondaryCta.label}</Link>
        </Button>
      </div>
    </div>
  )
}
