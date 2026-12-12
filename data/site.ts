/**
 * Single source of truth for all site copy, pricing and links.
 * Edit text here — components only read from this file.
 */

export const site = {
  name: "Devvy Tech",
  /** The live domain. Set NEXT_PUBLIC_SITE_URL where the site is hosted; every canonical URL, the sitemap and social previews use it. */
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://devvytech.in").replace(/\/$/, ""),
  tagline: "Real projects. Real reviews. A certificate that means something.",
  description:
    "A project-based coding course where you build real-world projects, use AI tools the way real teams do, get mentor reviews, and earn a verifiable certificate.",
  contactEmail: "hello@devvytech.in",
  copyright: "© 2026 Devvy Tech",
} as const

/**
 * How students reach their mentor. The docs use these everywhere they say
 * "email your mentor". Fill in the email when you have it; until then the
 * docs tell students it's in their welcome email.
 */
export const mentorContact = {
  email: "hello@devvytech.in",
  /** GitHub account students invite to their repository, so it can review their pull requests. */
  githubUsername: "devvytech",
} as const

/** "mentor@… " if set, otherwise a description students can act on. */
export const mentorEmailText = mentorContact.email || "your mentor's email address (it's in the welcome email we sent you)"

export const program = {
  name: "Devvy Tech Project Course",
  durationWeeks: 4,
  durationLabel: "4 weeks",
} as const

export const pricing = {
  currency: "₹",
  price: 499,
  /** Pre-filled discount (₹) when creating a referral code in admin; each code can change it. */
  defaultReferralDiscount: 49,
  /** Default UPI ID (VPA) used to generate payment QR codes in admin. Can also be set via NEXT_PUBLIC_UPI_ID. */
  upiId: "vbsabarishsriram-2@okaxis",
  payAfter: "Apply free. You only pay after your 1:1 session — if you want to continue.",
} as const

/** Formats an amount like 1499 → "₹1,499". */
export function formatPrice(amount: number) {
  return `${pricing.currency}${amount.toLocaleString("en-IN")}`
}

export const nav = {
  verify: { label: "Verify", href: "/verify" },
  portal: { label: "Student login", href: "/portal" },
  cta: { label: "Apply free", href: "/apply" },
} as const

export const hero = {
  headline: { lead: "Don't just learn.", accent: "Build." },
  subtext:
    "Work on real-world projects with a senior developer mentor. Ship production-grade code with AI tools the way real teams do, get reviewed, and earn a verified certificate.",
  primaryCta: { label: "Apply free", href: "/apply" },
  secondaryCta: { label: "See how it works", href: "/#how-it-works" },
  trust: ["Real projects", "Code reviews", "Resume review", "Verified certificate"],
  stats: [
    { value: 250, suffix: "+", label: "Students enrolled" },
    { value: 9, suffix: "", label: "Specialised tracks" },
    { value: 27, suffix: "", label: "Projects to build" },
    { value: 4, suffix: "", label: "Weeks, fully online" },
  ],
  marquee: [
    "REAL PROJECTS",
    "PR CODE REVIEWS",
    "SENIOR MENTORS",
    "FREE 1:1 SESSION",
    "VERIFIED CERTIFICATE",
    "SHIP LIKE A TEAM",
    "9 TRACKS · BUILD WITH AI",
  ],
} as const

export const howItWorks = {
  eyebrow: "how it works",
  title: "Seven steps. Four weeks. One shipped project.",
  description: "No lectures or busywork. You work exactly the way an engineering team ships.",
  steps: [
    {
      id: "apply",
      when: "Free",
      title: "Apply",
      description: "Fill a short form and pick a track. Your login credentials arrive by email.",
    },
    {
      id: "call",
      when: "Free",
      title: "Meet your mentor",
      description: `A 1:1 session to walk you through the program. Like it? Pay ${formatPrice(pricing.price)} and your four weeks begin.`,
    },
    {
      id: "plan",
      when: "Week 1",
      title: "Plan",
      description: "Get your product spec, then map the architecture, pipeline or user flow. Your mentor signs off before you code.",
    },
    {
      id: "build",
      when: "Weeks 2–3",
      title: "Build",
      description: "Work in small pull requests with AI tools like Claude and Cursor. A senior mentor reviews every one.",
    },
    {
      id: "ship",
      when: "Week 4",
      title: "Ship",
      description: "Put it live — app, model, dashboard or prototype — and record a short demo.",
    },
    {
      id: "certify",
      when: "Week 4",
      title: "Get certified",
      description:
        "Pass the final review and earn a certificate anyone can check online. Not there yet? You get feedback and a second attempt.",
    },
    {
      id: "resume",
      when: "After",
      title: "Stand out",
      description: "Your mentor reviews how you present the project, so recruiters actually notice it.",
    },
  ],
  cta: { label: "Start at step 01", note: "Free to apply", href: "/apply" },
} as const

export type HowItWorksStepId = (typeof howItWorks.steps)[number]["id"]

export const buildWithAi = {
  eyebrow: "build with ai",
  title: "Build with AI. Understand every line.",
  description:
    "Every team builds with AI now, and so will you. The difference: you'll understand what it wrote — well enough to debug it when it breaks, and explain it in review.",
  items: [
    {
      id: "plan",
      title: "Plan it first",
      description: "Know what you want before you ask. Break the week's task down, then give AI one small piece at a time.",
    },
    {
      id: "build",
      title: "Build with AI",
      description: "Claude, Cursor and Copilot write the first draft. You read every line as it goes in.",
    },
    {
      id: "review",
      title: "Run it, break it, debug it",
      description: "Check it works, break it on purpose, and find the cause yourself before you ask AI for a fix.",
    },
    {
      id: "own",
      title: "Explain it in review",
      description: "Your mentor asks why each line is there. If you can't explain it, it doesn't get merged.",
    },
  ],
} as const

export type BuildWithAiId = (typeof buildWithAi.items)[number]["id"]

export const tracksSection = {
  eyebrow: "tracks",
  title: "Choose what you want to build",
  description: "9 specialised tracks across development, programming, AI & data and design.",
  filters: ["All", "Development", "Programming", "AI & Data", "Design"] as const,
} as const

export const features = {
  eyebrow: "what you get",
  title: "Everything a real project comes with",
  description: "No toy tutorials. You work from the same artefacts a professional team would.",
  items: [
    { id: "prd", title: "Real-world PRD", description: "A product requirements doc that defines scope, users and acceptance criteria." },
    { id: "architecture", title: "Architecture guidelines", description: "How the system fits together, so you make decisions with context." },
    { id: "docs", title: "Tech-stack documentation", description: "Curated docs and conventions for every tool in your track." },
    { id: "reviews", title: "PR-based code reviews", description: "Line-by-line feedback on every pull request you open." },
    { id: "certificate", title: "Verifiable certificate", description: "Each certificate carries a unique ID that anyone can check online." },
    { id: "resume", title: "Resume & profile review", description: "Your mentor reviews your resume, GitHub and LinkedIn before you apply." },
  ],
} as const

export type FeatureId = (typeof features.items)[number]["id"]

/** Common questions: shown on the home page and given to search engines as FAQ data. */
export const faq = {
  eyebrow: "questions",
  title: "Frequently asked questions",
  items: [
    {
      q: "Is it free to apply?",
      a: `Yes. Applying is free and takes about five minutes. After a free 1:1 session with a mentor, you pay ${formatPrice(pricing.price)} only if you want to continue.`,
    },
    {
      q: "How long is the course, and is it online?",
      a: "It's a 4-week project-based course, done fully online from your own laptop. You build one real project, with a deliverable every week that your mentor reviews.",
    },
    {
      q: "Which tracks can I choose?",
      a: "Full-Stack, Backend, Frontend, App Development, AI & Machine Learning, Data Science, Python, Java and UI/UX Design.",
    },
    {
      q: "Do I need experience?",
      a: "No. The docs start from an empty laptop — installing every tool step by step — and your mentor assigns a project that fits your level after your 1:1.",
    },
    {
      q: "What do I get at the end?",
      a: "A finished project on your GitHub, code-reviewed by a mentor, and a certificate with a unique ID that anyone — like an employer — can verify on our website.",
    },
    {
      q: "Is there a stipend or a job guarantee?",
      a: "No. It's a paid, project-based course focused on real project experience — not a job-placement program.",
    },
  ],
} as const

export const finalCta = {
  eyebrow: "Free to apply",
  title: "Ship your first real project",
  description: "Apply in five minutes. Meet your mentor 1:1, and only pay if you want to continue.",
  cta: { label: "Apply free", href: "/apply" },
  tracksLabel: "Or start with a track",
} as const

export const footer = {
  links: [
    { label: "Privacy", href: "/legal/privacy" },
    { label: "Terms", href: "/legal/terms" },
    { label: "Contact", href: "/contact" },
    { label: "Verify a certificate", href: "/verify" },
  ],
  socials: [
    { platform: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/company/devvytech" },
    { platform: "github", label: "GitHub", href: "https://github.com/devvytech" },
  ],
} as const

export type SocialPlatform = (typeof footer.socials)[number]["platform"]

/* ------------------------------------------------------------------ */
/* Apply flow                                                          */
/* ------------------------------------------------------------------ */

export const applyPage = {
  eyebrow: "apply",
  title: "Start your application",
  description: "Tell us a little about yourself. It takes about five minutes, and it's free.",
  submitLabel: "Submit application",
  next: {
    title: "What happens next",
    steps: [
      { title: "Submit this form", description: "Takes about five minutes." },
      { title: "Get your login", description: "Credentials land in your inbox." },
      { title: "Free 1:1 session", description: "Meet a mentor and see how it works." },
      { title: `Pay ${formatPrice(pricing.price)} if you continue`, description: "Your four weeks start then." },
    ],
  },
  submittingLabel: "Submitting…",
  successToast: "Application received! Check your email.",
  errorToast: "Something went wrong. Please try again.",
  yearOptions: [
    { value: "1", label: "1st year" },
    { value: "2", label: "2nd year" },
    { value: "3", label: "3rd year" },
    { value: "4", label: "4th year" },
    { value: "graduate", label: "Graduate" },
  ],
  skillOptions: [
    { value: "beginner", label: "Beginner" },
    { value: "intermediate", label: "Intermediate" },
    { value: "advanced", label: "Advanced" },
  ],
  trackPlaceholder: "Select a track",
  // Rendered as: "I agree to the program terms"
  terms: {
    prefix: "I agree to the",
    termsLink: { label: "program terms", href: "/legal/terms" },
  },
} as const

export const successPage = {
  title: "Application received",
  description: "We've emailed your student portal login to your email address. Log in to see what's next.",
  nextStepsTitle: "What happens next",
  nextSteps: [
    { title: "Login credentials", description: "Sent to your email — log in to the student portal with them." },
    { title: "Free 1:1 session", description: "Meet a mentor one-on-one. They'll walk you through your track and how the program works." },
    {
      title: "Decide, then pay",
      description: `Want to continue? Pay ${formatPrice(pricing.price)} and you get your project brief, docs and kickoff date.`,
    },
  ],
  cta: { label: "Log in to student portal", href: "/portal" },
  secondaryCta: { label: "Back to home", href: "/" },
} as const

export const verifyPage = {
  eyebrow: "verify",
  title: "Verify a certificate",
  description: "Enter the certificate ID printed on a Devvy Tech certificate to confirm it's genuine.",
  placeholder: "e.g. DEVVY-2026-0001",
  button: "Verify",
  notFoundTitle: "Certificate not found",
  notFoundDescription: "Double-check the ID for typos. IDs look like DEVVY-2026-0001.",
} as const

/* ------------------------------------------------------------------ */
/* Contact page                                                        */
/* ------------------------------------------------------------------ */

export const contactPage = {
  eyebrow: "contact",
  title: "Get in touch",
  description: `Questions about the course, a referral code or your certificate? Email ${site.contactEmail} — a person reads every message.`,
  emailLabel: "Email",
  emailNote: "Replies within 24 hours, Monday to Saturday.",
  founder: {
    name: "Sabarish Sriram",
    role: "Founder & mentor",
    // TODO(launch): add the business's legal name and address, and a phone
    // number you're happy to publish, once you have them.
    bio: "I built this course and I review every pull request myself. If you email, you reach me directly.",
  },
  cards: [
    {
      title: "Before you apply",
      description: "Not sure which track fits, or what you'll actually build? Ask first — applying is free and takes five minutes.",
      href: "/apply",
      linkLabel: "Apply free",
    },
    {
      title: "Already applied?",
      description: "Check your email for the portal login, then reply to that email if anything is unclear.",
      href: "/portal",
      linkLabel: "Student portal",
    },
    {
      title: "Checking a certificate",
      description: "Every certificate has an ID. Verify it on the site instead of emailing.",
      href: "/verify",
      linkLabel: "Verify a certificate",
    },
  ],
} as const

/* ------------------------------------------------------------------ */
/* Legal pages — Privacy Policy and Program Terms & Conditions         */
/* ------------------------------------------------------------------ */

export const legalPages = {
  privacy: {
    title: "Privacy policy",
    effectiveDate: "5 December 2026",
    sections: [
      {
        heading: "1. Introduction and Scope",
        body: `This Privacy Policy explains how ${site.name} ("we", "us", or "our") collects, uses, stores, and protects personal information when you visit ${site.url}, submit an application, or participate in the ${program.name}. By using our website or applying to a track, you consent to the practices described in this policy.`,
      },
      {
        heading: "2. Information We Collect",
        body: `When you submit an application or use the Student Portal, we collect the following personal information directly from you:\n• Identity and Contact Data: Full name, email address, and phone number.\n• Academic and Professional Data: College or institution name, year of study, GitHub username, and optional LinkedIn profile URL.\n• Program Data: Selected learning track, self-reported skill level, optional referral code, assigned project, and documentation progress ticks.`,
      },
      {
        heading: "3. How We Use Your Information",
        body: `We process your personal information strictly for legitimate educational and operational purposes:\n• To review your application and create your Student Portal account.\n• To contact you by phone or email to schedule your free 1:1 orientation session.\n• To assign projects, conduct code or design reviews, and provide mentorship across the ${program.durationLabel} course.\n• To issue and publicly verify your completion certificate.\n• To honour referral discounts and track referral rewards where applicable.`,
      },
      {
        heading: "4. Payments and Financial Data",
        body: `Course fees are collected only after your free 1:1 session, directly via Unified Payments Interface (UPI) using a UPI QR code or payment link shared by us. We do not collect or store debit/credit card numbers, bank account passwords, or UPI PINs on our website. For accounting and verification purposes, we may record your payment status, date of payment, and UPI transaction reference ID.`,
      },
      {
        heading: "5. Public Certificate Verification",
        body: `When you successfully complete the course and pass the final review, we issue a certificate bearing a unique Certificate ID. Anyone who enters this Certificate ID on our Verification page (${site.url}/verify) will be able to view your full name, completed track, project title, issue date, and verification status.`,
      },
      {
        heading: "6. Data Sharing and Third-Party Service Providers",
        body: `We do not sell, rent, or trade your personal information. We share data only with trusted infrastructure providers necessary to operate the platform:\n• Database and Authentication: Supabase (for secure storage of application records, portal authentication, and progress tracking).\n• Hosting: Vercel (for delivering the website and serverless API routes).\n• Email Delivery: Our transactional SMTP email provider (for sending portal login credentials and program updates).`,
      },
      {
        heading: "7. Data Retention and Security",
        body: `We retain application and student records for the duration of your participation and afterwards as needed to maintain the public certificate registry and comply with tax or legal obligations. If you apply but choose not to enrol after your 1:1 session, you may request deletion of your application data at any time. We implement reasonable technical and access controls, including Row-Level Security (RLS) and encrypted connections (HTTPS), to protect your data.`,
      },
      {
        heading: "8. Your Rights and Contact",
        body: `Under applicable Indian data protection laws (including the Digital Personal Data Protection Act, 2023), you have the right to access, correct, or request deletion of your personal data, or withdraw consent. To exercise these rights or ask questions about this Privacy Policy, contact us at ${site.contactEmail}.`,
      },
    ],
  },
  terms: {
    title: "Program terms & conditions",
    effectiveDate: "5 December 2026",
    sections: [
      {
        heading: "1. Nature of the Program",
        body: `The ${program.name} is a ${program.durationLabel}, online, project-based educational course operated by ${site.name}. The program provides structured project specifications, technical documentation, and mentor code or design reviews. It is strictly an educational training program and does not constitute employment, a paid internship with a stipend, or a job-placement guarantee.`,
      },
      {
        heading: "2. Application and Free 1:1 Session",
        body: `Submitting an application on ${site.url}/apply is free of charge. Upon applying, you receive access to the "Getting started" section of the Student Portal and are contacted by phone to schedule a free 1:1 session with a mentor. Neither submitting an application nor attending the 1:1 session obligates you to pay or enrol.`,
      },
      {
        heading: "3. Course Fee and UPI Payment",
        body: `If you choose to enrol after your 1:1 session, the course fee is ${formatPrice(pricing.price)} (or the applicable discounted amount if a valid referral code was applied at the time of application). Payment is made directly via UPI QR code or UPI ID shared during or after your 1:1 session. Full access to project briefs, week-by-week build guides, and mentor reviews unlocks once your payment is confirmed and your project is assigned.`,
      },
      {
        heading: "4. Refund and Cancellation Policy",
        body: `Because you only pay after attending the free 1:1 session and reviewing how the course works:\n• Refund Window: You may request a refund of 80% of the fee you paid within 48 hours of payment, provided you have not yet submitted your Week 1 deliverable for mentor review.\n• No Refund After Course Commencement: Once 48 hours have elapsed after payment or once your first mentor review has taken place, fees are non-refundable.\n• Batch Cancellation by Us: If ${site.name} cancels or cannot deliver your assigned track, you will receive a 100% refund.\n• How to Request: Email ${site.contactEmail} with your registered email and UPI transaction reference ID. Approved refunds are returned to the original UPI account within 5–7 business days.`,
      },
      {
        heading: "5. Student Commitment and Original Work",
        body: `You should expect to dedicate approximately 6–8 hours per week over the ${program.durationLabel} program. While you are encouraged to use AI coding and design tools as taught in the curriculum, you must understand, test, and be able to explain every line of code or design decision you submit. Submitting copied repositories, someone else's project, or work you cannot explain in review is treated as plagiarism.`,
      },
      {
        heading: "6. Intellectual Property",
        body: `• Your Project Code: You retain ownership of the original code, case studies, and designs you create for your project, and you are encouraged to publish them on your personal GitHub or portfolio.\n• Platform Materials: All course documentation, walkthroughs, diagrams, project briefs, and platform code on ${site.url} belong to ${site.name}. You may not copy, redistribute, resell, or publish our internal portal documentation.`,
      },
      {
        heading: "7. Certificates and Revocation",
        body: `A verifiable certificate of completion is awarded only after your final Week 4 submission passes mentor review against the track's submission checklist. If a submission does not pass on the first review, you will receive specific feedback and a second attempt. ${site.name} reserves the right to withhold or revoke a certificate if work is later found to be plagiarised or falsified.`,
      },
      {
        heading: "8. Code of Conduct",
        body: `Students must communicate respectfully with mentors and staff during 1:1 calls, emails, and pull-request or design reviews. Harassment, abusive language, or repeated dishonesty may result in immediate removal from the course without a refund.`,
      },
      {
        heading: "9. Limitation of Liability and Governing Law",
        body: `To the maximum extent permitted by law, ${site.name}'s total liability for any claim arising out of the program shall not exceed the course fee actually paid by you (${formatPrice(pricing.price)}). These Terms are governed by the laws of India. Any questions regarding these Terms may be directed to ${site.contactEmail}.`,
      },
    ],
  },
} as const

export type LegalSlug = keyof typeof legalPages
