import { ArrowLeft, Inbox } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { connection } from "next/server"
import { Suspense } from "react"

import { AdminShell } from "@/components/admin/admin-shell"
import { CopyButton } from "@/components/admin/copy-button"
import { ReferralForm } from "@/components/admin/referral-form"
import { initials, statusTone } from "@/components/admin/status-tone"
import { formatPrice, site } from "@/data/site"
import { getTrack, trackShortName } from "@/data/tracks"
import { requireAdmin } from "@/lib/admin-session"
import { referralStats, type ReferredApplication } from "@/lib/referral-stats"
import { normalizeReferralCode, priceAfterDiscount, referralLink } from "@/lib/referrals"
import { createAdminClient } from "@/lib/supabase/admin"
import { hasPaid, statusLabels, type ReferralCodeRow } from "@/lib/supabase/types"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "Referral code",
  robots: { index: false, follow: false },
}

const dateFormat = new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Kolkata" })

export default function ReferralPage({ params }: PageProps<"/admin/referrals/[code]">) {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-muted-foreground">Loading…</p>}>
      <ReferralDetail params={params} />
    </Suspense>
  )
}

async function ReferralDetail({ params }: Pick<PageProps<"/admin/referrals/[code]">, "params">) {
  await connection()
  await requireAdmin()

  const code = normalizeReferralCode(decodeURIComponent((await params).code))
  const supabase = createAdminClient()
  const [codeQuery, appsQuery] = await Promise.all([
    supabase.from("referral_codes").select("*").eq("code", code).maybeSingle(),
    supabase
      .from("applications")
      .select("id, created_at, full_name, email, track, status, referral_code, discount")
      .eq("referral_code", code)
      .order("created_at", { ascending: false }),
  ])
  if (!codeQuery.data) notFound()

  const referral = codeQuery.data as ReferralCodeRow
  const applications = (appsQuery.data ?? []) as ReferredApplication[]
  const stats = referralStats(referral, applications)
  const link = referralLink(site.url, referral.code)
  const shareMessage = `Apply to ${site.name} with my code ${referral.code} and get ${formatPrice(referral.discount)} off: ${link}`

  const cards = [
    { label: "Applied", value: String(stats.applied) },
    { label: "Paid", value: String(stats.paid) },
    { label: "Discount given", value: formatPrice(stats.discountGiven) },
    { label: `Reward earned (${formatPrice(referral.reward)} × ${stats.paid})`, value: formatPrice(stats.rewardEarned) },
  ]

  return (
    <AdminShell>
      <Link href="/admin/referrals" className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" aria-hidden="true" />
        All referral codes
      </Link>

      <div className="flex flex-wrap items-center gap-4 rounded-xl border bg-card p-5 shadow-xs">
        <div className="min-w-0 flex-1">
          <h1 className="font-mono text-xl font-semibold tracking-tight">{referral.code}</h1>
          <p className="text-muted-foreground">
            {referral.owner_name} · created {dateFormat.format(new Date(referral.created_at))}
            {referral.note && ` · ${referral.note}`}
          </p>
        </div>
        <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
          {formatPrice(referral.discount)} off → pays {formatPrice(priceAfterDiscount(referral.discount))}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="rounded-xl border bg-card p-4 shadow-xs">
            <p className="text-2xl font-semibold tracking-tight tabular-nums">{card.value}</p>
            <p className="text-xs text-muted-foreground">{card.label}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="space-y-3 rounded-xl border bg-card p-5 shadow-xs">
          <h2 className="font-semibold">Share link</h2>
          <p className="rounded-lg border bg-muted/40 px-3 py-2 font-mono text-xs break-all">{link}</p>
          <div className="flex flex-wrap gap-2">
            <CopyButton text={link} label="Copy link" />
            <CopyButton text={shareMessage} label="Copy as message" />
          </div>
          <p className="text-xs text-muted-foreground">The link fills the code in on the apply form. People can also type the code themselves.</p>
        </section>

        <section className="space-y-3 rounded-xl border bg-card p-5 shadow-xs">
          <h2 className="font-semibold">Settings</h2>
          <ReferralForm referral={referral} />
        </section>
      </div>

      <div className="overflow-hidden rounded-xl border bg-card shadow-xs">
        <h2 className="border-b px-4 py-3 font-semibold">People who used {referral.code}</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[40rem] border-collapse text-left">
            <thead className="bg-muted/40 text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
              <tr>
                <th className="px-4 py-2.5 font-medium">Applicant</th>
                <th className="px-4 py-2.5 font-medium">Track</th>
                <th className="px-4 py-2.5 font-medium">Applied</th>
                <th className="px-4 py-2.5 text-right font-medium">Pays</th>
                <th className="px-4 py-2.5 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {applications.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-muted-foreground">
                    <Inbox className="mx-auto mb-2 size-6" aria-hidden="true" />
                    Nobody has applied with this code yet.
                  </td>
                </tr>
              )}
              {applications.map((a) => {
                const track = getTrack(a.track)
                return (
                  <tr key={a.id} className="border-t transition-colors hover:bg-muted/30">
                    <td className="px-4 py-3">
                      <Link href={`/admin/applications/${a.id}`} className="group flex items-center gap-3">
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold">
                          {initials(a.full_name)}
                        </span>
                        <span className="min-w-0">
                          <span className="block font-medium group-hover:underline">{a.full_name}</span>
                          <span className="block truncate text-xs text-muted-foreground">{a.email}</span>
                        </span>
                      </Link>
                    </td>
                    <td className="px-4 py-3">{track ? trackShortName(track) : a.track}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-muted-foreground tabular-nums">{dateFormat.format(new Date(a.created_at))}</td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      {formatPrice(priceAfterDiscount(a.discount ?? 0))}
                      {hasPaid(a.status) && <span className="block text-xs text-emerald-600 dark:text-emerald-400">paid</span>}
                    </td>
                    <td className="px-4 py-3">
                      <span className={cn("rounded-full border px-2.5 py-1 text-xs font-medium", statusTone[a.status])}>{statusLabels[a.status]}</span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  )
}
