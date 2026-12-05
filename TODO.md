# Website: left to fix

Launch checklist, from a full review of the site on 2026-11-13. Do the **Before you market** items first — each one is either something a visitor would notice, something that could get you into trouble, or something that stops you taking money. Tick items off as they're done.

## Before you market

### Get it online
- [x] **Hosting.** Live on Vercel.
- [x] **Domain.** `devvytech.in` bought and connected. The site's address in the code now defaults to `https://devvytech.in`.
- [x] **`devvytech.in` is the main domain**, and canonical URLs and the sitemap use it.
- [x] **Redirect `www` to `devvytech.in`.** Done (301).
- [x] **Set `NEXT_PUBLIC_SITE_URL=https://devvytech.in`** in Vercel → Project → Settings → Environment Variables (Production), then redeploy.
- [x] **Email on the domain.** `hello@devvytech.in` on Zoho (2026-12-04): MX, SPF and DKIM checked and correct, `contactEmail` updated, SMTP settings added in Vercel.
- [ ] **Send yourself a test application** on the live site (after email is set up): check the one "We got your application" email arrives with your login, that it isn't in spam, and that you can log in, set a password, and see only the 4 Getting started docs unlocked. Then delete the test application and its user in Supabase.

### Be honest in what you claim
- [ ] **"250+ students enrolled"** shows on the home page and the Apply page (`hero.stats` and the apply page in `data/site.ts`). Use your real number, or replace it with something true (for example "9 tracks"). Misleading claims in ads can break advertising rules (ASCI) and consumer law.
- [x] **Sample certificate ID on the home page.** Added `DEVVY-2026-0001` as an explicit sample certificate (`Sample Student (Demo)`) in `data/certificates.ts`, labelled the hero chip "Sample certificate", and linked its Verify button to `/verify?id=DEVVY-2026-0001` (2026-12-05).
- [ ] **"Senior developer mentors", "resume review", "code reviews"** — make sure you can deliver each promise on the home page for every student you take on.
- [x] **"Course" or "internship".** Unified to "course" across `data/site.ts` (2026-12-05). (Note: the certificate mockup in `components/docs/screens/welcome.tsx` still says "PROJECT INTERNSHIP PROGRAM" — tracked under Student portal & docs below.)

### Take payments and protect yourself
- [x] **Payments: decided (2026-11-24).** No online checkout. Students pay ₹499 by UPI after the free 1:1 session (on the call, or by a UPI link you send), and you mark them Paid in admin. No Razorpay, so no Razorpay KYC or required pages.
- [x] **Dynamic UPI QR generator (2026-12-05).** New **Payments** tab in admin (`/admin/payments`) lists students, calculates the exact fee after any referral discount, and renders a scannable UPI QR. Default UPI ID is `pricing.upiId` in `data/site.ts` (`vbsabarishsriram-2@okaxis`); `NEXT_PUBLIC_UPI_ID` overrides it, and it can also be typed in the tab. Not yet scanned with a real UPI app.
- [x] **Payment record (2026-12-05).** Admin can store the date, amount and UPI reference for each payment (`supabase/migrations/005_payments.sql`, adds `paid_at`, `amount_paid`, `upi_transaction_id` to `applications`). The Payments tab and each application page have a "Record payment" form; marking a student Paid from the status dropdown also saves the date and amount.
- [ ] **Payment hygiene.** Use a UPI ID in the business's name (not a personal one) if you can; check the money has actually arrived before recording a payment; send a short receipt (amount, date, UPI transaction ID, what they paid for). Remove the unused Razorpay placeholder in `lib/payment.ts`. Refunds aren't recorded anywhere yet.
- [x] **Refund and cancellation policy.** Included in `/legal/terms` Section 4 (2026-12-05).
- [ ] **Contact page with who you are.** Your business or legal name, an address, an email and a phone or WhatsApp number. It builds trust — people are paying you by UPI directly.
- [x] **Fuller terms.** `/legal/terms` updated with formal program terms covering UPI payments, refunds & cancellations, intellectual property, certificates, conduct, liability, governing law, and effective date (2026-12-05).
- [x] **Fuller privacy policy.** `/legal/privacy` updated with accurate fields collected (removed `motivation`), UPI payment handling (no third-party payment gateway claim), data processors (Supabase, Vercel, SMTP), data retention, DPDP Act rights, and effective date (2026-12-05).
- [ ] **Footer on every public page.** Privacy, Terms and Contact only appear on the home page (`app/(site)/page.tsx`). Someone arriving from an ad on a track page can't find them. Move `SiteFooter` into `app/(site)/layout.tsx`.

### Fix the broken bits
- [ ] **Social links.** `https://github.com/devvytech` now exists and LinkedIn is `https://www.linkedin.com/company/devvytech` (2026-12-05). Instagram couldn't be checked automatically — open it yourself, and remove it from `footer.socials` in `data/site.ts` if it's wrong.
- [ ] **Certificates can't actually be issued.** There's no certificates table, no way to issue one from admin, and the verify page reads a hard-coded list (`data/certificates.ts`). Needed before your first batch finishes: a table, an Issue certificate button in admin, a PDF from `public/certificate-template.svg`, and verify reading from the database.
- [ ] **Forgot password.** Students who lose their portal password are stuck. Add a "Forgot password?" link on `/portal/login` (Supabase has password-reset emails built in).

### Student portal & docs discrepancies (to fix later)
- [ ] **Welcome doc certificate illustration still says "internship".** In `components/docs/screens/welcome.tsx` (lines 263 and 269), the certificate illustration says "PROJECT INTERNSHIP PROGRAM" and "4-week project internship" instead of "course".
- [x] **Missing "welcome email" with mentor email address.** The mentor email is now `hello@devvytech.in` in `data/site.ts` (2026-12-05), so the docs and the email illustration show a real address instead of "it's in the welcome email we sent you". No welcome email is sent; the mentor GitHub username is still described that way (see Review and support flow).
- [ ] **Java track switches from VS Code to IntelliJ IDEA.** Java Setup (`components/docs/track-walkthroughs.ts`) and Troubleshooting (`data/docs/handbook-help.ts`) use VS Code, but Java Coding Standards (`data/docs/handbook-build.ts` line 260) tells students to format code in IntelliJ IDEA. Change the formatting step to VS Code (`Shift + Option + F` / `Shift + Alt + F`).
- [ ] **Welcome doc sidebar picture is missing pages.** In `components/docs/screens/welcome.tsx` (lines 90–95) and `data/docs/welcome.ts` (line 48), the sidebar diagram omits "Build with AI" under *Building* and omits "Week 4" under *Your project*.
- [ ] **Portal progress tracker bug for `rejected` and `paid` vs `active`.** In `app/(site)/portal/page.tsx` (lines 29–37), `rejected` still shows the "Now" badge on step 2 ("1:1 session"), and `paid` and `active` both have `progress = 3` so there is no visual change on the progress list when moving from Paid to Active.

### Review and support flow (fix before the first batch starts)
The docs already describe the flow: the student works in their own GitHub repository, invites a mentor GitHub account as a collaborator, opens a pull request, and emails the mentor the link. When stuck for 30 minutes, the student emails the mentor with a `[Track]` subject line and a screenshot. These pieces of that flow are missing.
- [x] **Mentor email address.** Set to `hello@devvytech.in` in `data/site.ts` (2026-12-05). Every "email your mentor" step in the docs now shows this address.
- [x] **Mentor GitHub username (2026-12-05).** The account `github.com/devvytech` now exists and is set as `mentorContact.githubUsername` in `data/site.ts`; the Setup step and the docs screenshots show it. Still to do on that account: turn on two-factor authentication, make sure its notification emails reach an inbox you check, and accept each student's invite.
- [ ] **No record of weekly reviews.** Nothing stores whether Week 1–4 were submitted, reviewed or passed. The refund policy depends on "Week 1 submitted" and the certificate on "the final Week 4 submission passes review, with a second attempt", so admin needs a place to record this.
- [ ] **No start date or weekly deadlines.** The program is 4 weeks, but nothing records when a student's 4 weeks begin or when each week's deliverable is due.
- [ ] **Decide how the 1:1 session is arranged without a personal phone number.** The apply form requires a phone number and the site says "We'll call you". Options: arrange it by email and hold it on a video call, and make the phone number optional. The admin application page also links each phone number to WhatsApp; messaging a student from WhatsApp shows them your personal number.

### Your own setup
- [x] **Mentor email.** Set to `hello@devvytech.in` in `data/site.ts` (2026-12-05).
- [x] **Run the progress migration.** `doc_progress` exists in the database (checked 2026-12-05).
- [x] **Run the referrals migration.** `applications.discount` exists in the database (checked 2026-12-05).
- [ ] **Run the payments migration.** Paste `supabase/migrations/005_payments.sql` into Supabase → SQL Editor and run it. Until then the Payments tab says payment records aren't set up and the "Record payment" form is disabled (QR codes still work).
- [ ] **Upgrade Next.js (security).** `next build` warns that 16.4.3 has a known security vulnerability. Run `next upgrade --agent=security` (ideally on a branch), build, and check the site.
- [x] **Portal still says WhatsApp.** Changed to phone call in `app/(site)/portal/page.tsx`, `components/apply/apply-form.tsx`, and `lib/validations/apply.ts` (2026-12-05).
- [ ] **Change the admin password** — on your laptop and on the host. The current one is weak.

## Strongly recommended for launch

- [ ] **Analytics.** There's none, so you can't tell which ads or posts bring applications. Add privacy-friendly analytics (Vercel Analytics, Plausible or Umami — or GA4), and track two events: "Apply clicked" and "Application submitted". If you'll run Meta or Google ads, add their pixel too (with a cookie notice).
- [ ] **Spam protection on the apply form — more important now.** Nothing stops bots or repeat submissions (`app/api/apply/route.ts`), and every submission now creates a portal user and sends an email. Add a hidden honeypot field, Cloudflare Turnstile, and refuse a second application from the same email within a day.
- [ ] **Who's behind it.** There's no About page and no mentor profiles. Students paying ₹499 want to know who'll review their code: names, photos, LinkedIn links, experience.
- [ ] **Social proof.** No testimonials or student projects yet. After your first batch, add 3–5 short testimonials and links to finished projects.
- [ ] **WhatsApp.** Students in India expect it. A "Chat on WhatsApp" link on the apply page and footer gets questions answered before they bounce.
- [ ] **Have a mentor build one project per track** from the new week plans before students start. Commands and library versions were written from current docs but not run end to end for every project. Plans are in `data/docs/build/<track>.ts`.

## SEO (after the domain is live)

- [x] **Google Search Console.** Verified, sitemap submitted (2026-11-24). Next: request indexing for the home and main track pages in URL inspection, and check the Pages report in a few days.
- [ ] **Bing Webmaster Tools.** Import from Search Console.
- [ ] **Content and links.** Guides that answer what students search for ("how to build a full-stack project for your resume", "best projects for CSE students"), a student-projects showcase, college placement pages, your LinkedIn page, and students sharing their certificates.

## Performance and polish (later)

Measured on the live site (2026-11-24): desktop loads in 0.4–0.5 s on every page. On Google's slow-phone test, track pages take 1.4 s (score 100), Apply 2.0 s (99), and the home page 3.0 s (94) — just over Google's 2.5 s "good" line.

- [ ] **Home page speed on phones (3.0 s → about 2–2.5 s).** About 2,200 DOM elements, mostly ~220 inline tech-logo SVGs on the track cards; draw each logo once (an SVG sprite with `<use href>`) or show fewer per card. Also ~150 KB of JavaScript loads up front (mostly framer-motion) for sections far down the page; lazy-load those, or use CSS for simple fades.
- [ ] **`/favicon.ico` returns 404.** Browsers use `icon.svg`, but some services and older browsers still ask for `favicon.ico`. Add `app/favicon.ico` (or a rewrite to the icon).
- [ ] **Security headers.** Add `X-Frame-Options` (or a `frame-ancestors` CSP), `X-Content-Type-Options: nosniff` and `Referrer-Policy` in `next.config.ts` `headers()`. Doesn't affect ranking; standard good practice.

## Done in the 2026-11-13 review

- [x] Home page crashed and re-rendered for visitors with "reduce motion" on (a hydration error) — fixed in every animated component.
- [x] "What you get" cards sat in uneven rows with gaps — fixed.
- [x] Phone header: the name wrapped and "Apply free" was cut off on small phones — fixed.
- [x] Plain, unbranded 404 page — now has the header, a way home and links to every track. Added a friendly error page too.
- [x] "40+ projects to build" — there are 27; the stat now says 27.
- [x] Home hero and FAQ checked in light and dark, on desktop and phone.
