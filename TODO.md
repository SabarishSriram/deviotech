# Website: left to fix

Launch checklist, from a full review of the site on 2026-11-13. Do the **Before you market** items first — each one is either something a visitor would notice, something that could get you into trouble, or something that stops you taking money. Tick items off as they're done.

## Before you market

### Get it online
- [x] **Hosting.** Live on Vercel.
- [x] **Domain.** `devvytech.in` bought and connected. The site's address in the code now defaults to `https://devvytech.in`.
- [x] **`devvytech.in` is the main domain**, and canonical URLs and the sitemap use it.
- [x] **Redirect `www` to `devvytech.in`.** Done (301).
- [x] **Set `NEXT_PUBLIC_SITE_URL=https://devvytech.in`** in Vercel → Project → Settings → Environment Variables (Production), then redeploy.
- [ ] **Email on the domain — urgent.** The contact address is still `hello@deviotech.in` (in `data/site.ts`), but `deviotech.in` has no DNS at all (checked 2026-12-02), so every email to it bounces. That address is the footer's Contact link and the privacy policy's "email us to delete your data". Set up email on `devvytech.in` (Zoho Mail free or Google Workspace), change `contactEmail`, and add MX, SPF and DKIM records. GoDaddy already added a DMARC record with `p=quarantine` and there's no SPF yet, so if `MAIL_FROM` is an `@devvytech.in` address, application and login emails will go to spam until SPF and DKIM are set up. Then fill in `SMTP_USER`, `SMTP_PASS` and `MAIL_FROM` in Vercel (they're empty on the laptop too): since 2026-12-04 the portal login is created and emailed automatically on apply, but **only when SMTP is configured**, so until then no applicant gets any email or login.
- [ ] **Send yourself a test application** on the live site (after email is set up): check the one "We got your application" email arrives with your login, that it isn't in spam, and that you can log in, set a password, and see only the 4 Getting started docs unlocked. Then delete the test application and its user in Supabase.

### Be honest in what you claim
- [ ] **"250+ students enrolled"** shows on the home page and the Apply page (`hero.stats` and the apply page in `data/site.ts`). Use your real number, or replace it with something true (for example "9 tracks"). Misleading claims in ads can break advertising rules (ASCI) and consumer law.
- [ ] **Sample certificate ID on the home page.** The fake "Aarav Sharma" certificate is removed (2026-12-04), so `/verify` now says "not found" for every ID. But the home page hero widget and the "Get certified" step still show `DEVVY-2026-0001` with "Verified", and the verify box uses it as its example. Label those as a sample, or change the wording, so visitors don't try it and get "not found".
- [ ] **"Senior developer mentors", "resume review", "code reviews"** — make sure you can deliver each promise on the home page for every student you take on.
- [ ] **"Course" or "internship".** The site is mixed: page titles, search descriptions, share images, structured data and `public/certificate-template.svg` say "course"; the FAQ, the program terms, the program name in `data/site.ts` and the certificate picture in `components/docs/screens/welcome.tsx` say "internship". Pick one and make every place match.

### Take payments and protect yourself
- [x] **Payments: decided (2026-11-24).** No online checkout. Students pay ₹499 by UPI after the free 1:1 session (on the call, or by a UPI link you send), and you mark them Paid in admin. No Razorpay, so no Razorpay KYC or required pages.
- [ ] **Payment hygiene.** Use a UPI ID in the business's name (not a personal one) if you can; check the money has actually arrived before marking someone Paid; send a short receipt (amount, date, UPI transaction ID, what they paid for). Optional code later: a "UPI transaction ID" field on the admin application page, and removing the unused Razorpay placeholder in `lib/payment.ts`.
- [ ] **Refund and cancellation policy.** There isn't one. Say exactly when someone can get the ₹499 back (for example, before week 1 starts) and how (UPI refund to the same account, within N days). Still needed without Razorpay: it builds trust and consumer law expects it.
- [ ] **Contact page with who you are.** Your business or legal name, an address, an email and a phone or WhatsApp number. It builds trust — people are paying you by UPI directly.
- [ ] **Fuller terms.** `/legal/terms` is four short paragraphs. Add payments, refunds (link the policy), what happens if you cancel a batch, certificates, governing law, and an effective date. The code itself says "review before going live" — have someone check it.
- [ ] **Fuller privacy policy.** Add who processes data for you (Supabase for the database, your email provider), how long you keep applications, how to delete your data, and a date.
- [ ] **Footer on every public page.** Privacy, Terms and Contact only appear on the home page (`app/(site)/page.tsx`). Someone arriving from an ad on a track page can't find them. Move `SiteFooter` into `app/(site)/layout.tsx`.

### Fix the broken bits
- [ ] **Social links.** `github.com/devvytech` is a 404 (the account doesn't exist), LinkedIn points to the old `/company/deviotech`, and Instagram couldn't be checked automatically — open it yourself. Create the accounts, or remove the links from `footer.socials` in `data/site.ts`.
- [ ] **Certificates can't actually be issued.** There's no certificates table, no way to issue one from admin, and the verify page reads a hard-coded list (`data/certificates.ts`). Needed before your first batch finishes: a table, an Issue certificate button in admin, a PDF from `public/certificate-template.svg`, and verify reading from the database.
- [ ] **Forgot password.** Students who lose their portal password are stuck. Add a "Forgot password?" link on `/portal/login` (Supabase has password-reset emails built in).

### Your own setup
- [ ] **Mentor email.** Put it in `mentorContact.email` in `data/site.ts`. Until then the docs say "your mentor's email address (it's in the welcome email we sent you)".
- [ ] **Run the progress migration.** Paste `supabase/migrations/003_doc_progress.sql` into Supabase → SQL Editor and run it. Until then, "Mark as done" ticks only save in the student's browser.
- [ ] **Run the referrals migration.** Paste `supabase/migrations/004_referrals.sql` into Supabase → SQL Editor and run it. The referral feature is already live (2026-12-04); until the migration runs, every referral code shows as "not valid" and the admin Referrals tab asks you to run it.
- [ ] **Upgrade Next.js (security).** `next build` warns that 16.4.3 has a known security vulnerability. Run `next upgrade --agent=security` (ideally on a branch), build, and check the site.
- [ ] **Portal still says WhatsApp.** The "New" and "Contacted" next-step messages in `app/(site)/portal/page.tsx` say we'll message on WhatsApp; you book the 1:1 by phone call. The apply form's phone field is also labelled "Phone (WhatsApp)".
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
