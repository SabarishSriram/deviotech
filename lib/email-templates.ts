import { formatPrice, pricing, site } from "@/data/site"

/*
 * Email templates. Pure functions that return { subject, text, html }, so they
 * can be previewed without sending anything (lib/email.ts does the sending).
 *
 * Email apps are strict: layout uses tables and every style is inline, because
 * Gmail and Outlook ignore <style> blocks and most modern CSS.
 */

export type EmailContent = { subject: string; text: string; html: string }

const BRAND = "#e11d2a"
const INK = "#0a0a0a"
const BODY = "#52525b"
const MUTED = "#a1a1aa"
const LINE = "#ececee"
const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif"
const MONO = "ui-monospace,SFMono-Regular,Menlo,Consolas,monospace"

const domain = site.url.replace(/^https?:\/\//, "")
const loginUrl = `${site.url}/portal/login`

export function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!)
}

/* ------------------------------------------------------------------ */
/* Building blocks                                                     */
/* ------------------------------------------------------------------ */

function paragraph(html: string) {
  return `<p style="margin:0 0 16px;font-size:15px;line-height:1.65;color:${BODY}">${html}</p>`
}

/** A real button that works in every email app, including Outlook. */
function button(label: string, href: string) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 4px">
    <tr><td style="border-radius:10px;background:${BRAND}">
      <a href="${href}" style="display:inline-block;padding:13px 26px;font-family:${FONT};font-size:15px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:10px">${label} &rarr;</a>
    </td></tr>
  </table>`
}

/** The login details card. */
function credentials(email: string, password: string) {
  const row = (label: string, value: string, big = false) => `
    <tr><td style="padding:14px 18px;${label === "Password" ? `border-top:1px solid ${LINE};` : ""}">
      <div style="font-family:${FONT};font-size:11px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:${MUTED}">${label}</div>
      <div style="margin-top:4px;font-family:${MONO};font-size:${big ? "17px" : "14px"};color:${INK};word-break:break-all">${value}</div>
    </td></tr>`
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:4px 0 20px;border:1px solid ${LINE};border-radius:12px;background:#fafafa">
    ${row("Email", escapeHtml(email))}
    ${row("Password", escapeHtml(password), true)}
  </table>`
}

/** A highlighted note, e.g. the referral discount. */
function callout(html: string) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 20px">
    <tr><td style="padding:14px 16px;border-radius:12px;background:#ecfdf3;border:1px solid #c6f0d8;font-family:${FONT};font-size:14px;line-height:1.55;color:#166534">${html}</td></tr>
  </table>`
}

/** Numbered "what happens next" steps. */
function steps(items: { title: string; text: string }[]) {
  const rows = items
    .map(
      (item, i) => `
    <tr>
      <td valign="top" style="width:28px;padding:0 12px 16px 0">
        <div style="width:26px;height:26px;border-radius:13px;background:${i === 0 ? BRAND : "#f4f4f5"};color:${i === 0 ? "#ffffff" : INK};font-family:${FONT};font-size:12px;font-weight:700;line-height:26px;text-align:center">${i + 1}</div>
      </td>
      <td valign="top" style="padding:2px 0 16px;font-family:${FONT}">
        <div style="font-size:14px;font-weight:600;color:${INK}">${item.title}</div>
        <div style="margin-top:2px;font-size:14px;line-height:1.5;color:${BODY}">${item.text}</div>
      </td>
    </tr>`
    )
    .join("")
  return `<div style="margin:28px 0 8px;font-family:${FONT};font-size:11px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:${MUTED}">What happens next</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}</table>`
}

/** The page every email sits in: brand header, white card, friendly footer. */
function layout({ preheader, heading, body }: { preheader: string; heading: string; body: string }) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="color-scheme" content="light only">
  <meta name="supported-color-schemes" content="light">
  <title>${heading}</title>
</head>
<body style="margin:0;padding:0;background:#f4f4f5;-webkit-font-smoothing:antialiased">
  <!-- Preview text shown next to the subject in the inbox -->
  <div style="display:none;max-height:0;overflow:hidden;opacity:0">${preheader}&#8199;&#65279;&#847;&#8199;&#65279;&#847;&#8199;&#65279;&#847;</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f5">
    <tr><td align="center" style="padding:40px 16px">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px">

        <!-- Brand -->
        <tr><td style="padding:0 4px 20px">
          <table role="presentation" cellpadding="0" cellspacing="0"><tr>
            <td style="width:32px;height:32px;border-radius:9px;background:${BRAND};color:#ffffff;font:700 14px/32px ${MONO};text-align:center">&gt;_</td>
            <td style="padding-left:10px;font-family:${FONT};font-size:16px;font-weight:700;letter-spacing:-0.01em;color:${INK}">${site.name}</td>
          </tr></table>
        </td></tr>

        <!-- Card -->
        <tr><td style="background:#ffffff;border:1px solid ${LINE};border-radius:16px;overflow:hidden">
          <div style="height:4px;background:${BRAND};border-radius:16px 16px 0 0"></div>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
            <tr><td style="padding:32px 32px 16px;font-family:${FONT}">
              <h1 style="margin:0 0 16px;font-size:24px;line-height:1.25;font-weight:700;letter-spacing:-0.02em;color:${INK}">${heading}</h1>
              ${body}
            </td></tr>
          </table>
        </td></tr>

        <!-- Footer -->
        <tr><td style="padding:24px 4px 0;font-family:${FONT};font-size:13px;line-height:1.6;color:${MUTED};text-align:center">
          Questions? Just reply to this email, or write to <a href="mailto:${site.contactEmail}" style="color:${BODY};text-decoration:underline">${site.contactEmail}</a>.<br>
          <a href="${site.url}" style="color:${BODY};text-decoration:none;font-weight:600">${domain}</a>
          <div style="margin-top:12px;font-size:12px;color:#c4c4c8">You're getting this because you applied at ${domain}.</div>
        </td></tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`
}

/* ------------------------------------------------------------------ */
/* Emails                                                              */
/* ------------------------------------------------------------------ */

export type ApplicationReceivedInput = {
  to: string
  name: string
  trackName: string
  /** The new temporary password, "existing" if they already have a login, or omitted if none was made */
  login?: { password: string } | "existing"
  /** Set when they applied with a referral code; amounts are formatted, e.g. "₹450" */
  referral?: { code: string; price: string; discount: string }
}

/** Sent right after someone applies, with their portal login. */
export function applicationReceivedEmail({ to, name, trackName, login, referral }: ApplicationReceivedInput): EmailContent {
  const first = name.trim().split(/\s+/)[0]
  const price = referral?.price ?? formatPrice(pricing.price)

  let loginHtml = ""
  let loginText = ""
  if (login === "existing") {
    loginHtml = paragraph(
      `You already have a student portal account with this email, so <strong style="color:${INK}">log in with your existing password</strong>. Forgot it? Reply to this email and we'll send you a new one.`
    )
    loginText = `You already have a student portal account with this email, so log in with your existing password: ${loginUrl}\nForgot it? Reply to this email and we'll send you a new one.`
  } else if (login) {
    loginHtml = paragraph("Your student portal is ready. Here's your login:") + credentials(to, login.password)
    loginText = `Your student portal is ready. Here's your login:\n\nEmail: ${to}\nPassword: ${login.password}\n\nLog in at ${loginUrl}. You'll choose your own password the first time.`
  }

  const referralHtml = referral
    ? callout(
        `<strong>Referral code ${escapeHtml(referral.code)} applied.</strong> You get ${escapeHtml(referral.discount)} off, so if you continue you'll pay <strong>${escapeHtml(referral.price)}</strong> instead of ${formatPrice(pricing.price)}.`
      )
    : ""
  const referralText = referral
    ? `\n\nReferral code ${referral.code} applied: ${referral.discount} off, so if you continue you'll pay ${referral.price}.`
    : ""

  const nextSteps = [
    {
      title: login === "existing" ? "Log in to your portal" : "Log in and set your password",
      text: "Have a look around and start with the Welcome page.",
    },
    { title: "We'll call you", text: "To fix a time for your free 1:1 session with a mentor." },
    { title: "Decide, then pay", text: `Like it? Pay ${escapeHtml(price)} and your four weeks begin. If not, you owe nothing.` },
  ]

  const html = layout({
    preheader: login && login !== "existing" ? "Your student portal login is inside." : "Here's what happens next.",
    heading: `We got your application, ${escapeHtml(first)}`,
    body:
      paragraph(`Thanks for applying to the <strong style="color:${INK}">${escapeHtml(trackName)}</strong> track. Applying is free.`) +
      loginHtml +
      (login ? button("Log in to your portal", loginUrl) : "") +
      `<div style="height:8px"></div>` +
      referralHtml +
      steps(nextSteps),
  })

  const text = [
    `Hi ${first},`,
    `Thanks for applying to the ${trackName} track at ${site.name}. Applying is free.`,
    loginText,
    `What happens next:\n1. Log in at ${loginUrl}\n2. We'll call you to fix a time for your free 1:1 session with a mentor.\n3. Like it? Pay ${price} and your four weeks begin. If not, you owe nothing.${referralText}`,
    `Questions? Just reply to this email.\n\n— ${site.name}`,
  ]
    .filter(Boolean)
    .join("\n\n")

  return { subject: `We got your application, ${first}`, text, html }
}

/** Sent when an admin creates or resets a student's portal login. */
export function portalCredentialsEmail({ to, name, password }: { to: string; name: string; password: string }): EmailContent {
  const first = name.trim().split(/\s+/)[0]

  const html = layout({
    preheader: "Your new student portal password is inside.",
    heading: `Your portal login, ${escapeHtml(first)}`,
    body:
      paragraph("Here's your student portal login. This password is temporary.") +
      credentials(to, password) +
      button("Log in to your portal", loginUrl) +
      `<p style="margin:16px 0 8px;font-size:13px;line-height:1.6;color:${MUTED}">When you log in, you'll be asked to choose your own password. Any older password no longer works.</p>`,
  })

  const text = `Hi ${first},\n\nHere's your student portal login. This password is temporary.\n\nEmail: ${to}\nPassword: ${password}\n\nLog in at ${loginUrl}. You'll be asked to choose your own password. Any older password no longer works.\n\nQuestions? Just reply to this email.\n\n— ${site.name}`

  return { subject: `Your ${site.name} portal login`, text, html }
}
