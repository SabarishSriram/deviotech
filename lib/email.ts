import "server-only"

import nodemailer, { type Transporter } from "nodemailer"

import { site } from "@/data/site"
import { applicationReceivedEmail, portalCredentialsEmail, type ApplicationReceivedInput } from "@/lib/email-templates"

/*
 * Outgoing email over plain SMTP via Nodemailer. Works with any provider:
 * Gmail (smtp.gmail.com + an App Password) for free, or Brevo / Resend /
 * Zoho by changing the SMTP_* environment variables — no code changes.
 */

export function isEmailConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS)
}

let transporter: Transporter | null = null

function getTransporter() {
  if (!transporter) {
    const port = Number(process.env.SMTP_PORT || 465)
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    })
  }
  return transporter
}

async function send(message: { to: string; subject: string; text: string; html: string }) {
  await getTransporter().sendMail({
    from: process.env.MAIL_FROM || `${site.name} <${process.env.SMTP_USER}>`,
    // Replies go to the inbox people can actually answer from.
    replyTo: site.contactEmail,
    ...message,
  })
}

/** Sent right after someone applies. The wording and design live in lib/email-templates.ts. */
export async function sendApplicationReceived(input: ApplicationReceivedInput) {
  await send({ to: input.to, ...applicationReceivedEmail(input) })
}

/** Sent when an admin creates or resets a student's portal login. */
export async function sendPortalCredentials(input: { to: string; name: string; password: string }) {
  await send({ to: input.to, ...portalCredentialsEmail(input) })
}
