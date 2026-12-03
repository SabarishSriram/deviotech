import { BadgePercent, Gift, TicketPercent, Users, Wallet } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import { connection } from "next/server"
import { Suspense } from "react"

import { AdminShell } from "@/components/admin/admin-shell"
import { ReferralForm } from "@/components/admin/referral-form"
import { formatPrice } from "@/data/site"
import { requireAdmin } from "@/lib/admin-session"
import { referralStats, type ReferredApplication } from "@/lib/referral-stats"
import { createAdminClient } from "@/lib/supabase/admin"
import { isSupabaseAdminConfigured } from "@/lib/supabase/env"
import type { ReferralCodeRow } from "@/lib/supabase/types"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "Referrals",
  robots: { index: false, follow: false },
}

export default function AdminReferralsPage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-muted-foreground">Loading…</p>}>
      <Referrals />
    </Suspense>
  )
}

async function Referrals() {
  await connection()
  await requireAdmin()

  if (!isSupabaseAdminConfigured()) {
    return (
      <AdminShell>
        <p className="rounded-xl border bg-card p-6 text-muted-foreground">The database isn&apos;t connected.</p>
      </AdminShell>
    )
  }

  const supabase = createAdminClient()
  const [codesQuery, appsQuery] = await Promise.all([
    supabase.from("referral_codes").select("*").order("created_at", { ascending: false }),
    supabase
      .from("applications")
      .select("id, created_at, full_name, email, track, status, referral_code, discount")
      .not("referral_code", "is", null),
  ])

  if (codesQuery.error || appsQuery.error) {
    return (
      <AdminShell>
        <h1 className="text-2xl font-semibold tracking-tight">Referrals</h1>
        <p role="alert" className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-amber-700 dark:text-amber-400">
          Referrals aren&apos;t set up in the database yet. Paste supabase/migrations/004_referrals.sql into Supabase → SQL Editor and run it.
          <span className="mt-1 block text-xs opacity-80">{(codesQuery.error ?? appsQuery.error)?.message}</span>
        </p>
      </AdminShell>
    )
  }

  const codes = (codesQuery.data ?? []) as ReferralCodeRow[]
  const applications = (appsQuery.data ?? []) as ReferredApplication[]
  const rows = codes.map((referral) => ({ referral, stats: referralStats(referral, applications) }))
  const total = rows.reduce(
    (sum, { stats }) => ({
      applied: sum.applied + stats.applied,
      paid: sum.paid + stats.paid,
      discountGiven: sum.discountGiven + stats.discountGiven,
      rewardEarned: sum.rewardEarned + stats.rewardEarned,
    }),
    { applied: 0, paid: 0, discountGiven: 0, rewardEarned: 0 }
  )

  const summary = [
    { label: "Codes", value: String(codes.length), icon: TicketPercent, tone: "bg-muted text-foreground" },
    { label: "Applied with a code", value: String(total.applied), icon: Users, tone: "bg-sky-500/10 text-sky-600 dark:text-sky-400" },
    { label: "Of those, paid", value: String(total.paid), icon: Wallet, tone: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" },
    { label: "Discount given", value: formatPrice(total.discountGiven), icon: BadgePercent, tone: "bg-amber-500/10 text-amber-600 dark:text-amber-400" },
    { label: "Rewards earned by owners", value: formatPrice(total.rewardEarned), icon: Gift, tone: "bg-violet-500/10 text-violet-600 dark:text-violet-400" },
  ]

  return (
    <AdminShell>
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Referrals</h1>
        <p className="mt-1 text-muted-foreground">
          Applicants who enter a code get its discount. The code&apos;s owner earns its reward for each one who pays.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {summary.map(({ label, value, icon: Icon, tone }) => (
          <div key={label} className="rounded-xl border bg-card p-4 shadow-xs">
            <span className={cn("flex size-8 items-center justify-center rounded-lg", tone)}>
              <Icon className="size-4" aria-hidden="true" />
            </span>
            <p className="mt-3 text-2xl font-semibold tracking-tight tabular-nums">{value}</p>
            <p className="text-xs text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>

      <section className="space-y-4 rounded-xl border bg-card p-5 shadow-xs">
        <h2 className="font-semibold">New referral code</h2>
        <ReferralForm />
      </section>

      <div className="overflow-hidden rounded-xl border bg-card shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[52rem] border-collapse text-left">
            <thead className="bg-muted/40 text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
              <tr>
                <th className="px-4 py-2.5 font-medium">Code</th>
                <th className="px-4 py-2.5 font-medium">Owner</th>
                <th className="px-4 py-2.5 text-right font-medium">Discount</th>
                <th className="px-4 py-2.5 text-right font-medium">Reward</th>
                <th className="px-4 py-2.5 text-right font-medium">Applied</th>
                <th className="px-4 py-2.5 text-right font-medium">Paid</th>
                <th className="px-4 py-2.5 text-right font-medium">Discount given</th>
                <th className="px-4 py-2.5 text-right font-medium">Reward earned</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-16 text-center text-muted-foreground">
                    <TicketPercent className="mx-auto mb-2 size-6" aria-hidden="true" />
                    No referral codes yet. Create one above.
                  </td>
                </tr>
              )}
              {rows.map(({ referral, stats }) => (
                <tr key={referral.id} className="border-t transition-colors hover:bg-muted/30">
                  <td className="px-4 py-3">
                    <Link href={`/admin/referrals/${encodeURIComponent(referral.code)}`} className="font-mono font-medium hover:underline">
                      {referral.code}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    {referral.owner_name}
                    {referral.note && <span className="block max-w-64 truncate text-xs text-muted-foreground">{referral.note}</span>}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">{formatPrice(referral.discount)}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{formatPrice(referral.reward)}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{stats.applied}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{stats.paid}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{formatPrice(stats.discountGiven)}</td>
                  <td className="px-4 py-3 text-right font-medium tabular-nums">{formatPrice(stats.rewardEarned)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  )
}
