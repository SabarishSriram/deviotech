import { ArrowRight, Clock, Mail } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"

import { SectionHeading } from "@/components/section"
import { contactPage, site } from "@/data/site"
export const metadata: Metadata = {
  title: contactPage.title,
  description: contactPage.description,
  alternates: { canonical: "/contact" },
}

export default function ContactPage() {
  return (
    <div className="relative isolate px-4 py-16 sm:px-6 sm:py-24">
      <div
        aria-hidden="true"
        className="bg-grid absolute inset-x-0 top-0 -z-10 h-96 mask-[linear-gradient(to_bottom,#000,transparent)]"
      />
      <SectionHeading
        as="h1"
        eyebrow={contactPage.eyebrow}
        title={contactPage.title}
        description={contactPage.description}
        className="mb-10 sm:mb-12"
      />

      <div className="mx-auto grid max-w-3xl gap-4 sm:grid-cols-2">
        {/* Email — the main channel */}
        <section className="rounded-2xl border bg-card p-6 sm:col-span-2">
          <p className="flex items-center gap-2 font-mono text-xs tracking-wide text-brand-text">
            <Mail className="size-3.5" aria-hidden="true" />
            {contactPage.emailLabel}
          </p>
          <a
            href={`mailto:${site.contactEmail}`}
            className="mt-2 block font-mono text-lg font-semibold tracking-tight hover:underline sm:text-xl"
          >
            {site.contactEmail}
          </a>
          <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
            <Clock className="size-3.5" aria-hidden="true" />
            {contactPage.emailNote}
          </p>
        </section>

        {contactPage.cards.map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className="group rounded-2xl border bg-card p-6 transition-colors hover:border-brand/40"
          >
            <p className="font-semibold tracking-tight">{card.title}</p>
            <p className="mt-1.5 text-sm text-pretty text-muted-foreground">{card.description}</p>
            <p className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-brand-text">
              {card.linkLabel}
              <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </p>
          </Link>
        ))}
      </div>
    </div>
  )
}
