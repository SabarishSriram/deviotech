"use client"

import { BadgeCheck, ExternalLink, IndianRupee, QrCode, Search, Wallet } from "lucide-react"
import Link from "next/link"
import { useMemo, useState, useSyncExternalStore } from "react"

import { CopyButton } from "@/components/admin/copy-button"
import { PaymentRecord } from "@/components/admin/payment-record"
import { StatusSelect } from "@/components/admin/status-select"
import { initials, statusTone } from "@/components/admin/status-tone"
import { Button } from "@/components/ui/button"
import { formatPrice, pricing } from "@/data/site"
import { priceAfterDiscount } from "@/lib/referrals"
import { statusLabels, type ApplicationStatus } from "@/lib/supabase/types"
import { buildUpiUri, generateQrMatrix, isValidUpiId } from "@/lib/upi"
import { cn } from "@/lib/utils"

export type PaymentApplication = {
  id: string
  full_name: string
  email: string
  phone: string
  status: ApplicationStatus
  discount: number
  referral_code: string | null
  trackName: string
  trackShort: string
  created_at: string
  /** From migrations/005_payments.sql; null until a payment is recorded. */
  paid_at: string | null
  amount_paid: number | null
  upi_transaction_id: string | null
}

const STORAGE_KEY = "devvytech:upi-id"

function readStoredUpiId() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? ""
  } catch {
    return ""
  }
}

function saveStoredUpiId(value: string) {
  try {
    window.localStorage.setItem(STORAGE_KEY, value)
  } catch {
    // Storage can be unavailable in private browsing; the QR still works for this visit.
  }
}

/** Dark modules as one compact SVG path, so the QR stays a single DOM node. */
function qrPath(matrix: boolean[][]) {
  const size = matrix.length
  const parts: string[] = []
  for (let r = 0; r < size; r++) {
    let c = 0
    while (c < size) {
      if (!matrix[r][c]) {
        c++
        continue
      }
      const start = c
      while (c < size && matrix[r][c]) c++
      parts.push(`M${start} ${r}h${c - start}v1h-${c - start}z`)
    }
  }
  return parts.join("")
}

function QrImage({ value }: { value: string }) {
  const matrix = useMemo(() => {
    try {
      return generateQrMatrix(value)
    } catch {
      return null
    }
  }, [value])

  if (!matrix) {
    return (
      <p className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-700 dark:text-amber-400">
        This payment link is too long for a QR code. Shorten the student name or remove the note.
      </p>
    )
  }

  const size = matrix.length
  const path = qrPath(matrix)

  return (
    <svg
      role="img"
      aria-label="UPI payment QR code"
      viewBox={`-4 -4 ${size + 8} ${size + 8}`}
      shapeRendering="crispEdges"
      className="h-auto w-full max-w-[18rem] rounded-xl bg-white p-3"
    >
      <rect x={-4} y={-4} width={size + 8} height={size + 8} fill="#fff" />
      <path d={path} fill="#000" />
    </svg>
  )
}

/** Payment tab: pick a student, enter your UPI ID, and show the exact-amount QR. */
export function PaymentQrTool({
  applications,
  initialUpiId,
  initialStudentId,
  recordsReady = true,
}: {
  applications: PaymentApplication[]
  initialUpiId: string
  initialStudentId?: string | null
  /** False when migrations/005_payments.sql hasn't been run yet. */
  recordsReady?: boolean
}) {
  const [typedUpiId, setTypedUpiId] = useState<string | null>(null)
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState<"all" | "awaiting" | "paid">("all")
  const [selectedId, setSelectedId] = useState<string | null>(initialStudentId ?? null)

  // Remember the UPI ID in this browser so you don't retype it on every call.
  const storedUpiId = useSyncExternalStore(
    (onChange) => {
      window.addEventListener("storage", onChange)
      return () => window.removeEventListener("storage", onChange)
    },
    () => readStoredUpiId(),
    () => ""
  )
  const upiId = typedUpiId ?? (initialUpiId || storedUpiId)
  const updateUpiId = (value: string) => {
    setTypedUpiId(value)
    saveStoredUpiId(value.trim())
  }

  const amountOf = (app: PaymentApplication) => priceAfterDiscount(app.discount ?? 0)

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    const order: Record<ApplicationStatus, number> = {
      session_booked: 0,
      new: 1,
      contacted: 2,
      paid: 3,
      active: 4,
      completed: 5,
      rejected: 6,
    }
    return applications
      .filter((app) => {
        if (filter === "awaiting" && app.status !== "session_booked") return false
        if (filter === "paid" && !["paid", "active", "completed"].includes(app.status)) return false
        if (!q) return true
        return [app.full_name, app.email, app.phone, app.trackName].some((value) => value.toLowerCase().includes(q))
      })
      .sort((a, b) => order[a.status] - order[b.status] || a.full_name.localeCompare(b.full_name))
  }, [applications, filter, query])

  const selected = applications.find((app) => app.id === selectedId) ?? rows[0] ?? null

  const awaiting = applications.filter((app) => app.status === "session_booked")
  const paid = applications.filter((app) => ["paid", "active", "completed"].includes(app.status))
  const toCollect = awaiting.reduce((sum, app) => sum + amountOf(app), 0)
  // Use what was actually recorded once there is a record; before that, the expected fee.
  const collected = paid.reduce((sum, app) => sum + (app.amount_paid ?? amountOf(app)), 0)
  const missingReference = paid.filter((app) => !app.upi_transaction_id)

  const upiValid = isValidUpiId(upiId)
  const amount = selected ? amountOf(selected) : 0
  const note = selected ? `${selected.full_name} · ${selected.trackShort}` : ""
  const uri = selected && upiValid ? buildUpiUri({ upiId, amount, note }) : ""
  const paidAlready = selected ? ["paid", "active", "completed"].includes(selected.status) : false

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Payments</h1>
          <p className="mt-1 text-muted-foreground">Generate a UPI QR for the exact amount, then mark the student Paid.</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: "Awaiting payment", value: String(awaiting.length), icon: QrCode, tone: "bg-sky-500/10 text-sky-600 dark:text-sky-400" },
          { label: "To collect", value: formatPrice(toCollect), icon: IndianRupee, tone: "bg-amber-500/10 text-amber-600 dark:text-amber-400" },
          { label: "Paid students", value: String(paid.length), icon: Wallet, tone: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" },
          { label: "Collected", value: formatPrice(collected), icon: BadgeCheck, tone: "bg-violet-500/10 text-violet-600 dark:text-violet-400" },
        ].map(({ label, value, icon: Icon, tone }) => (
          <div key={label} className="rounded-xl border bg-card p-4 shadow-xs">
            <span className={cn("flex size-8 items-center justify-center rounded-lg", tone)}>
              <Icon className="size-4" aria-hidden="true" />
            </span>
            <p className="mt-3 text-2xl font-semibold tracking-tight tabular-nums">{value}</p>
            <p className="text-xs text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>

      {missingReference.length > 0 && (
        <p className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-amber-700 dark:text-amber-400">
          {missingReference.length} paid {missingReference.length === 1 ? "student has" : "students have"} no UPI reference recorded. Open{" "}
          {missingReference.length === 1 ? "them" : "each one"} and add it from your bank or UPI app.
        </p>
      )}

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_24rem]">
        {/* Student picker */}
        <div className="overflow-hidden rounded-xl border bg-card shadow-xs">
          <div className="flex flex-wrap items-center gap-2 border-b p-3">
            <label className="relative min-w-48 flex-1">
              <span className="sr-only">Search students</span>
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search name, email, phone, track…"
                className="h-9 w-full rounded-lg border bg-background pr-3 pl-9 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              />
            </label>
            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value as typeof filter)}
              aria-label="Filter by payment state"
              className="h-9 rounded-lg border bg-background px-2"
            >
              <option value="all">All applications</option>
              <option value="awaiting">Awaiting payment</option>
              <option value="paid">Paid</option>
            </select>
            <span className="ml-auto text-xs text-muted-foreground">{rows.length} shown</span>
          </div>

          <div className="max-h-[34rem] divide-y overflow-y-auto">
            {rows.length === 0 && (
              <p className="px-4 py-16 text-center text-muted-foreground">
                <QrCode className="mx-auto mb-2 size-6" aria-hidden="true" />
                No students match.
              </p>
            )}
            {rows.map((app) => {
              const active = selected?.id === app.id
              const isPaid = ["paid", "active", "completed"].includes(app.status)
              return (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => setSelectedId(app.id)}
                  className={cn(
                    "flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/40",
                    active && "bg-muted/60"
                  )}
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold">
                    {initials(app.full_name)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2 font-medium">
                      {app.full_name}
                      <span className={cn("rounded-full border px-2 py-0.5 text-[11px] font-medium", statusTone[app.status])}>
                        {statusLabels[app.status]}
                      </span>
                      {isPaid && !app.upi_transaction_id && <span className="text-[11px] text-amber-600 dark:text-amber-400">no reference</span>}
                    </span>
                    <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                      {app.email} · {app.trackShort}
                    </span>
                  </span>
                  <span className={cn("shrink-0 text-right text-sm font-semibold tabular-nums", isPaid && "text-emerald-600 dark:text-emerald-400")}>
                    {formatPrice(amountOf(app))}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* QR panel */}
        <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          <section className="space-y-3 rounded-xl border bg-card p-4 shadow-xs">
            <h2 className="text-xs text-muted-foreground">Your UPI ID (VPA)</h2>
            <input
              value={upiId}
              onChange={(event) => updateUpiId(event.target.value)}
              placeholder="yourname@okaxis"
              spellCheck={false}
              autoComplete="off"
              aria-invalid={upiId.length > 0 && !upiValid}
              className="h-9 w-full rounded-lg border bg-background px-3 font-mono text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive"
            />
            {upiId.length > 0 && !upiValid ? (
              <p className="text-xs text-destructive">That doesn&apos;t look like a UPI ID. Try something like name@okicici.</p>
            ) : (
              <p className="text-xs text-muted-foreground">
                Set <span className="font-mono">NEXT_PUBLIC_UPI_ID</span> to prefill this. It is saved only in this browser.
              </p>
            )}
          </section>

          {!selected ? (
            <section className="rounded-xl border bg-card p-6 text-sm text-muted-foreground shadow-xs">
              Pick a student to generate their payment QR.
            </section>
          ) : (
            <>
              <section className="space-y-3 rounded-xl border bg-card p-4 shadow-xs">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="truncate font-semibold">{selected.full_name}</h2>
                    <p className="truncate text-xs text-muted-foreground">{selected.email}</p>
                    <p className="truncate text-xs text-muted-foreground">{selected.trackName}</p>
                  </div>
                  <Button asChild variant="ghost" size="icon-sm" aria-label="Open application">
                    <Link href={`/admin/applications/${selected.id}`} target="_blank">
                      <ExternalLink aria-hidden="true" />
                    </Link>
                  </Button>
                </div>
                <div className="flex items-center justify-between gap-2 border-t pt-3">
                  <span className="text-xs text-muted-foreground">Status</span>
                  <StatusSelect id={selected.id} status={selected.status} />
                </div>
                <div className="flex items-end justify-between gap-2 border-t pt-3">
                  <div>
                    <p className="text-xs text-muted-foreground">{selected.amount_paid !== null ? "Fee" : "Amount to collect"}</p>
                    <p className="text-2xl font-semibold tracking-tight tabular-nums">{formatPrice(amount)}</p>
                  </div>
                  {selected.discount > 0 && (
                    <p className="text-right text-xs text-muted-foreground">
                      {formatPrice(pricing.price)} − {formatPrice(selected.discount)} off
                      {selected.referral_code && (
                        <span className="mt-0.5 block font-mono">{selected.referral_code}</span>
                      )}
                    </p>
                  )}
                </div>
              </section>

              <section className="space-y-3 rounded-xl border bg-card p-4 shadow-xs">
                {paidAlready ? (
                  <p className="text-sm text-muted-foreground">
                    Payment received, so the QR is hidden. Change the status above if this is a new payment.
                  </p>
                ) : !upiValid ? (
                  <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-700 dark:text-amber-400">
                    Add your UPI ID above to generate the QR.
                  </div>
                ) : amount <= 0 ? (
                  <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-sm text-emerald-700 dark:text-emerald-400">
                    No payment is due — the referral discount covers the full fee.
                  </div>
                ) : (
                  <>
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-xs text-muted-foreground">Scan with any UPI app</h2>
                      <span className="font-mono text-xs text-muted-foreground">{formatPrice(amount)}</span>
                    </div>
                    <div className="flex justify-center rounded-xl bg-white p-2">
                      <QrImage value={uri} />
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <CopyButton text={uri} label="Copy payment link" />
                      <CopyButton text={upiId.trim()} label="Copy UPI ID" />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      The student can scan this from your screen, or you can send them the payment link.
                    </p>
                  </>
                )}
              </section>

              <section className="rounded-xl border bg-card p-4 shadow-xs">
                <PaymentRecord
                  applicationId={selected.id}
                  expectedAmount={amount}
                  status={selected.status}
                  paidAt={selected.paid_at}
                  amountPaid={selected.amount_paid}
                  upiReference={selected.upi_transaction_id}
                  ready={recordsReady}
                />
              </section>

              {!paidAlready && (
                <p className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 text-xs text-amber-700 dark:text-amber-400">
                  A payment screenshot can be faked. Check your own bank or UPI app before recording a payment.
                </p>
              )}
            </>
          )}
        </aside>
      </div>
    </div>
  )
}
