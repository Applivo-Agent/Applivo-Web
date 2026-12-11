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
    description: "What Applivo and the Applivo Apply Chrome extension collect, why, and who receives it. Last revised: October 29, 2026.",
    blocks: [
      note("This policy was revised to match how the product works in the code today. It has not been reviewed by a lawyer. Items that need a business or legal decision are listed under 'Open items' at the end rather than guessed.", "About this policy"),
      h2("Who we are"),
      p("Applivo (applivo.in) provides a web app and the Applivo Apply Chrome extension that helps you prepare and submit job applications from your own browser. To reach us, use the Contact page on this site."),
      h2("What we collect"),
      ul(
        "Account data: your name, email address and sign-in details (including Google sign-in if you use it).",
        "Profile data you enter or upload: phone, location, profile links, professional summary, skills, experience, education, and your resumes.",
        "Application data: the jobs you save or apply to, application status, cover letters, and the answers generated for application forms.",
        "Recruiter messages you choose to sync (see 'Chrome extension'). These can include other people's names and message text.",
        "Billing data: your plan and subscription status. Card details are handled by our payment processor, Razorpay, and are not stored by the extension.",
        "Technical data: security and audit logs, and usage and cost records for AI requests (token counts, model, timing; not the text of prompts or answers).",
      ),
      h2("Chrome extension (Applivo Apply)"),
      p("The extension runs only on the job sites it lists in its permissions and on applivo.in. It does not collect your browsing history, passwords, or cookies, and it has no analytics or advertising code."),
      ul(
        "Connecting: you approve a prompt on the Applivo site before the extension is linked to your account. The extension then holds a revocable token in Chrome's local extension storage. Disconnecting in the extension or the web app revokes it.",
        "Filling: on a supported application page the extension reads the form's fields and questions and fills them from your Applivo profile. It does not read other tabs.",
        "Runs you start from Applivo: the job's title, company, description and the form's questions are sent to Applivo to prepare answers; the outcome (submitted, needs input, failed) is sent back and shown in your history.",
        "Submitting: the extension submits an application only for a run you authorized with automatic submission on Applivo. Otherwise it stops at the review step. If you turn on 'Auto-submit' on a page yourself, it submits on that page. Auto-submit is off by default.",
        "Recruiter messages: on Internshala, the extension reads your inbox when you press 'Sync messages' in the Applivo Messages page, and sends those conversations to your Applivo account. After that first sync, while the extension stays connected, it refreshes the synced conversations when you have the Internshala chat page open. Disconnecting turns this off until you press Sync messages again.",
        "Plan check: every request from the extension is checked on our server against your plan. Starter covers Internshala only.",
      ),
      h2("AI processing and who receives your data"),
      p("To draft answers, cover letters and similar text, Applivo sends the relevant parts of your profile, resume text, and the job's details to an AI model through OpenRouter. We request that the model provider does not retain or train on this data; that is a routing request that depends on the provider, not a guarantee we can enforce. Other recipients are infrastructure and service providers that process data for us, such as our hosting, email delivery, Razorpay for payments, and, if you connect them, Google (Drive, Calendar, Gmail read-only), GitHub and Telegram. We do not sell your data and do not use it for advertising."),
      p("Applivo staff can access account data where needed to operate the service and support you. Administrator tools exist for this purpose."),
      h2("Google user data"),
      p("If you connect Google services, Applivo uses that data only to provide the feature you connected, and encrypts the stored OAuth tokens on our server. Whether this meets Google's API Services User Data Policy (including Limited Use) is still under review and is listed under Open items. You can disconnect an integration in Settings."),
      h2("Security"),
      p("Data is sent over HTTPS. Integration OAuth tokens are encrypted on the server, and the extension token can be revoked. No system is perfectly secure and we do not claim otherwise."),
      h2("Your choices and rights"),
      ul(
        "Export: you can download a copy of your data from Settings, Data & Export.",
        "Disconnect: remove the extension, or revoke its token, at any time; disconnecting integrations revokes Applivo's access to them.",
        "Correction: edit your profile and resumes in the app.",
        "Deletion: there is no self-service account deletion yet. Contact us through the Contact page and we will handle the request.",
        "If you are in the EEA, UK or another region with data-protection law, you may have additional rights; contact us to exercise them.",
      ),
      h2("Retention"),
      p("Your data stays in your account until it is removed. Separate automated retention periods are not described here because they have not been set out in a published schedule."),
      h2("Changes"),
      p("If we change what the extension or the service collects, we will update this page and show a notice in the product before the change takes effect."),
      h3("Open items"),
      ul(
        "Operator legal entity name, registered address and a dedicated privacy contact address.",
        "A published retention schedule and a deletion turnaround time.",
        "Review against Google's API Services User Data Policy for the Drive, Calendar and Gmail integrations.",
        "Data-processing terms and international-transfer wording for the providers above.",
      ),
    ],
    related: ["terms-of-use", "extension-permissions-privacy", "security-and-privacy"],
  },
  {
    slug: "terms-of-use", group: "resources",
    title: "Terms of Use",
    description: "The rules for using Applivo and the Applivo Apply extension. Last revised: October 29, 2026.",
    blocks: [
      note("These terms were revised to match how the product works today. They have not been reviewed by a lawyer and are not legal advice. Items that need a business or legal decision are listed under 'Open items'.", "About these terms"),
      h2("Acceptance of terms"),
      p("By using Applivo you agree to these terms. If you do not agree, do not use the service."),
      h2("Plans, payments and cancellation"),
      p("Applivo offers Starter, Pro and Premium plans. The plan page shows current prices, daily limits and features. Payments are processed by Razorpay."),
      ul(
        "The Chrome extension requires a signed-in Applivo account with an active paid plan. A free trial, where offered, does not unlock the extension.",
        "Starter supports Internshala only. Pro and Premium support all listed platforms.",
        "If you cancel, we ask Razorpay to stop automatic billing, and extension access continues until the end of the period you already paid for. Cancel from the Subscription page.",
        "Daily application limits reset every day; unused applications do not carry over.",
      ),
      h2("Automation and your responsibility"),
      p("The extension acts in your own browser on your instruction. It stops for your review unless you authorize automatic submission. You are responsible for what is submitted in your name."),
      ul(
        "You must give accurate information in your profile and resumes.",
        "Job sites have their own terms, and some restrict automated tools. Using Applivo may put your account on those sites at risk, and you use it at your own risk. Applivo does not guarantee that any site will accept an application.",
        "Applivo does not solve CAPTCHAs or bypass sign-in; when a site asks, you must handle it yourself.",
      ),
      h2("Acceptable use"),
      ul(
        "No illegal use, and no fraudulent or misleading application content.",
        "No creating multiple accounts to get around limits.",
        "No scraping Applivo or reverse engineering its matching logic.",
        "No use of the service to harass recruiters or send unwanted messages.",
      ),
      h2("Limitation of liability"),
      p("The service is provided as is and as available. Applivo does not guarantee job placement or interviews, and is not liable for decisions made by job sites or employers. Other liability limits are subject to applicable law."),
      h3("Open items"),
      ul(
        "Refund policy and any refund window: not published here because no refund rule is implemented in the product. The operator must decide and state it.",
        "Operator legal entity, governing law and dispute resolution.",
        "Terms-of-service review for each supported job site.",
      ),
    ],
    related: ["privacy-policy", "plans-overview"],
  },
];
