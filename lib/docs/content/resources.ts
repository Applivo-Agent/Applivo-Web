import { DocArticle, h2, h3, p, ul, note, warn } from "../types";

/** Moved here from the standalone /resources pages. Text is carried over unchanged; the old URLs redirect. */
export const resources: DocArticle[] = [
  {
    slug: "changelog", group: "resources", overview: true,
    title: "Changelog",
    description: "New features, improvements and fixes to help you streamline your career growth.",
    blocks: [
      p("This page lists Applivo's release notes, newest first. Dates are taken from this repository's commit history and group the work that landed on that day; they are not marketing version numbers."),
      note("Plan limits, prices and model availability change over time; the Plans overview reflects what the app currently enforces.", "About this page"),

      h2("2026-09-13 — Browser-extension apply flow"),
      p("Application submission moved into the candidate's own Chrome session. The Manifest V3 extension (0.7.0) claims queued runs, records and replays form interactions, fills answers, and reports submission outcomes back to the backend."),
      ul(
        "PKCE pairing between the web app and the extension",
        "Run queue, claim, progress, submit-check, stop and cancel endpoints under `/api/ext/runs`",
        "Client-side record/replay engine and submission verification",
        "DeepSeek added to the supported provider set",
      ),

      h2("2026-06-30 — Outreach workspace and connectors"),
      p("Added the outreach platform: AI email generation, company research, scheduled follow-ups, Gmail and GitHub OAuth connectors, a dedicated REST API, and the matching database migration."),

      h2("2026-06-19 — Internshala session reliability"),
      ul(
        "Persist and restore the full Playwright storage state for Internshala",
        "Reuse a stored browser fingerprint to reduce session invalidation",
        "Human-paced typing during login",
      ),

      h2("2026-05-22 — 7-day free trial"),
      p("New accounts receive a 7-day trial. Subscription checks treat TRIAL and PENDING subscriptions as active for the trial window."),

      h2("2026-05-01 — Initial release"),
      p("FastAPI backend, Next.js frontend, Celery workers, PostgreSQL, Redis, Internshala job ingestion, AI match scoring, Razorpay billing, and the application pipeline."),

      warn("Model names, provider availability and plan quotas stated in these historical entries may differ from what the app currently enforces. Treat the current in-app values, not this page, as authoritative for limits and pricing."),
    ],
    related: ["privacy-policy", "terms-of-use", "plans-overview"],
  },
  {
    slug: "privacy-policy", group: "resources",
    title: "Privacy Policy",
    description: "What Applivo and the Applivo Companion Chrome extension collect, why, who processes it, and your rights. Last updated: December 13, 2026.",
    blocks: [
      note("This policy reflects Applivo's active codebase architecture (`app/` and `extension/`). Items requiring formal corporate/legal completion before broad commercial launch (such as registered legal entity, Grievance Officer contact, and fixed retention periods) are listed transparently under 'Open items' below.", "Drafting & accuracy note"),
      h2("Who we are"),
      p("Applivo (applivo.in) provides a web application and the Applivo Companion Chrome extension that help candidates discover internships and jobs, score fit, and prepare or submit applications from their own Google Chrome browser. For support or privacy requests, reach out via the Contact page."),
      h2("What we collect"),
      ul(
        "Account data: your name, email address, and authentication records (including Google Sign-In identity details if chosen).",
        "Profile and resume data: phone, city/country, education, skills, work/project history, target preferences, and uploaded PDF/DOCX resumes.",
        "Application and run data: saved or discovered listings, compatibility scores, status lifecycle records (`QUEUED`, `PENDING_APPROVAL`, `APPLIED`, `SKIPPED`, `FAILED`, `REJECTED`), and AI-drafted screening answers.",
        "Optional recruiter messages (Pro and Premium): on Internshala, the extension reads your inbox when you press 'Sync messages' on the Applivo Messages page, and saves those conversations to your account. They can include other people's names and message text. After that first sync, while the extension stays connected, it also sends updates when you have the Internshala chat page open. Disconnecting the extension turns this off until you press 'Sync messages' again.",
        "Billing metadata: subscription tier, Razorpay customer/subscription/payment IDs, and webhook lifecycle status. Card/UPI credentials are handled directly by Razorpay.",
        "Operational telemetry: security/audit logs and AI request token counts and model metadata (`openai/gpt-oss-20b` via OpenRouter).",
      ),
      h2("Chrome extension (Applivo Companion)"),
      p("The Chrome extension (`manifest.json` MV3) requests minimal permissions (`storage`, `alarms`, `activeTab`, `scripting`) across declared job portal and Applivo origins. It does not collect ambient browsing history across unrelated websites, passwords, or advertising identifiers."),
      ul(
        "Pairing: you authenticate in the Applivo web app and approve PKCE pairing before a revocable local extension token (`ext_token`) is stored in Chrome extension storage.",
        "Form filling: during an authorised run on a supported page, the extension reads visible form questions, fetches grounded drafts from Applivo, and fills fields in your active browser session.",
        "Review vs Authorised auto-submit: by default or in Review mode, forms hold for your manual review before submit. Auto-submit is off by default: eligible forms submit automatically only when you explicitly authorise auto-submit for that run, and runs pause for CAPTCHAs, sign-ins, or unsupported fields.",
        "Subscription enforcement: extension requests are verified server-side against an active paid Starter, Pro, or Premium subscription.",
      ),
      h2("AI processing & sub-processors"),
      p("To extract skills from job descriptions, generate screening answers, draft cover letters, and run Lumi chat, Applivo sends necessary profile, resume, and job context to OpenRouter (`openai/gpt-oss-20b`) with `data_collection: deny` enabled so upstream model providers are instructed not to retain or train on payloads. Infrastructure sub-processors include hosting/database services, email OTP delivery, Razorpay (billing), and third-party OAuth integrations only when you connect them (Google Drive, Google Calendar, Gmail read-only, GitHub, Notion, Slack, Telegram, Calendly). We do not sell personal data or use it for third-party advertising."),
      h2("Google API Services User Data Policy (Limited Use)"),
      p("If you connect Google services (such as Drive, Calendar, or read-only Gmail tracking), Applivo's use and transfer of information received from Google APIs strictly adhere to the Google API Services User Data Policy, including the Limited Use requirements: data is used solely to provide candidate-facing job tracking, calendar scheduling, or resume import/export features; is not sold to third parties or used for advertisements; and is not used to train generalized AI/ML models."),
      h2("Security"),
      p("Traffic between your browser, Chrome Companion, and Applivo APIs uses authenticated HTTPS connections, OAuth tokens stored on the backend are encrypted at rest, and extension tokens can be revoked anytime from Settings or by removing the extension. No internet service can guarantee 100% immunity against security incidents."),
      h2("Your rights & data requests (India DPDP Act & GDPR principles)"),
      ul(
        "Access, Correction & Portability: review and edit your profile and resumes inside your account. Submitting a Data Export request in Settings logs an audit request for fulfillment; contact us via the Contact page if you need direct export assistance.",
        "Withdrawal of Consent & Disconnection: disconnect Chrome Companion or third-party OAuth integrations anytime in Connections / Settings.",
        "Account Deletion / Erasure: there is no self-service account deletion yet. Clicking Data Deletion in Settings currently records an audit request rather than instant automated purge; contact us via the Contact page for verified manual account deletion.",
      ),
      h2("Retention"),
      p("Account, profile, resume, and application records remain stored while your account is active or until processed through a deletion request."),
      h2("Open items"),
      ul(
        "Formal legal entity name, corporate registration details, and registered office address.",
        "Named DPDP Grievance Officer, dedicated `privacy@` mailbox, and formal export/erasure SLA timelines.",
        "Fixed automated data-retention purge schedule and statutory invoice retention window.",
        "Minimum user age confirmation (recommended 18+ restriction unless parental consent workflow is implemented) and completed Google OAuth verification/CASA assessment.",
      ),
    ],
    related: ["terms-of-use", "extension-permissions-privacy", "security-and-privacy"],
  },
  {
    slug: "terms-of-use", group: "resources",
    title: "Terms of Use",
    description: "Rules governing the Applivo web application, Chrome Companion extension, plans, and automation. Last updated: December 13, 2026.",
    blocks: [
      note("These terms match Applivo's current product behavior (`app/` and `extension/`). Formal corporate legal clauses (operator entity, governing dispute city, and GST/refund rules) are tracked under 'Open items' below pending final legal counsel sign-off.", "Drafting & accuracy note"),
      h2("Acceptance & Eligibility"),
      p("By registering or using Applivo (applivo.in) or the Applivo Companion extension, you agree to these Terms. You must provide truthful profile information and be legally capable of forming a binding agreement in your jurisdiction."),
      h2("Plans, 7-Day Web Trial, Billing & Cancellation"),
      p("Applivo offers Free, Starter (₹199/month), Pro (₹399/month), and Premium (₹599/month) plans processed via Razorpay."),
      ul(
        "Paid Extension Requirement: Chrome Companion automation runs require an active paid plan (Starter, Pro, or Premium). A 7-day web trial (`is_trial`), where offered, allows web dashboard exploration before billing starts and does not unlock live Chrome Companion runs.",
        "Platform Scope: Starter supports Internshala only for Chrome automation. Pro and Premium unlock Pro workflow modules and additional assisted platform adapters (platforms beyond Internshala remain assisted/unverified live).",
        "Cancellation: Cancel Razorpay auto-renewal anytime on the Subscription page. Autopay stops immediately while access continues until the end of your already-paid billing cycle.",
        "Daily Quotas: Daily application quotas (50 / 100 / 150) reset at 00:00 UTC and do not roll over.",
      ),
      h2("Automation Modes & Candidate Responsibility"),
      p("Chrome Companion acts inside your own signed-in Chrome browser at your command—either holding forms for inspection in Review mode or submitting eligible runs automatically when you authorise auto-submit."),
      ul(
        "Truthful Inputs: You are solely responsible for the accuracy of your profile, resumes, and submitted answers.",
        "Third-Party Platform Terms: Job boards including Internshala maintain independent Terms of Service that may restrict automated tools. Using automation carries account risk on third-party boards; you authorize and run automation at your own responsibility.",
        "Human Checkpoints: Applivo does not bypass CAPTCHAs, OTPs, assessments, or logins; whenever a portal asks for human input, you must complete it directly.",
      ),
      h2("Acceptable Use"),
      ul(
        "No illegal activity, fabricated credentials, or deceptive application content.",
        "No creating multiple accounts or abusing APIs to circumvent daily or monthly quotas.",
        "No unauthorized scraping of Applivo services or circumventing subscription enforcement checks.",
      ),
      h2("Disclaimers & Limitation of Liability"),
      p("Applivo and its AI outputs (OpenRouter `openai/gpt-oss-20b` match analysis, screening drafts, cover letters) are provided 'as is' and 'as available'. Applivo does not guarantee interviews, recruiter responses, or job offers, and is not responsible for employer decisions or third-party portal changes."),
      h2("Open items"),
      ul(
        "Published discretionary refund policy & GST breakdown alongside Razorpay mandates.",
        "Registered legal entity name, governing law, and exclusive dispute-resolution jurisdiction.",
        "Minimum age requirement enforcement (`18+` vs parental consent) under applicable Indian law.",
      ),
    ],
    related: ["privacy-policy", "plans-overview"],
  },
];
