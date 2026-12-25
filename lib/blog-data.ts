import type { CoverArtKind } from "@/components/blog/CoverArt";
import type { IeeeDiagramKind } from "@/components/blog/IeeeArchitectureFigure";

export interface BlogTable {
  caption?: string;
  head: string[];
  rows: string[][];
}

export interface BlogSection {
  heading: string;
  body: string[];
  list?: string[];
  figure?: { kind: IeeeDiagramKind; caption: string };
  table?: BlogTable;
  /** Optional pull-quote or tip shown after the section text. */
  callout?: string;
}

export interface BlogCtaLink {
  label: string;
  href: string;
}

export interface BlogArticle {
  slug: string;
  category: string;
  title: string;
  description: string;
  readingTime: string;
  publishedAt: string;
  /** ISO date used for sorting. */
  date: string;
  author: string;
  featured?: boolean;
  coverImage: string;
  /** Optional looping MP4 shown over the cover (Framer-style). */
  coverVideo?: string;
  /** Related illustration drawn in code; takes the place of the image/video cover. */
  art?: CoverArtKind;
  altText: string;
  summary: string;
  cta?: BlogCtaLink;
  content: BlogSection[];
}

/** The person shown as the author on every post. */
export const BLOG_AUTHOR = {
  name: "Sudharsan",
  role: "Creator of Applivo",
  photo: "/testimonials/sudharsan.jpg",
} as const;

export const BLOG_ARTICLES_UNSORTED: BlogArticle[] = [
  {
    slug: "meet-the-applivo-agent",
    category: "Product",
    title: "Meet the Applivo agent: from search to submitted, with you in the loop",
    description:
      "The agent scans listings, scores each match against your resume, drafts grounded screening answers, and fills forms in your own Chrome — in Review mode or Authorised auto-submit.",
    readingTime: "6 min read",
    publishedAt: "Dec 8, 2026",
    date: "2026-12-08",
    author: BLOG_AUTHOR.name,
    featured: true,
    coverImage: "/blog/covers/meet-the-applivo-agent.png",
    altText: "The Applivo logo on a dark background",
    summary:
      "One run, four clear stages, and your choice of Review mode or Authorised auto-submit. Here is what happens from discovery to submission.",
    cta: { label: "Read automation overview", href: "/docs/automation-overview" },
    content: [
      {
        heading: "One request instead of forty tabs",
        body: [
          "Applying for internships and entry-level roles usually means repeating the same loop dozens of times: open a listing, scan requirements, retype your CGPA or city, answer the same screening questions with slightly different phrasing, and remember where you applied.",
          "Across a typical placement week, that manual busywork takes far longer than choosing roles or preparing for interviews. Applivo replaces the repetitive browser loop with a deterministic, candidate-controlled pipeline built for college students, fresh graduates, and early-career professionals.",
          "You upload your PDF or DOCX resume once, set constraints (target titles, locations, work mode, minimum stipend), and choose how much autonomy each batch gets—Review mode for individual sign-off or Authorised auto-submit for pre-approved runs.",
        ],
      },
      {
        heading: "System architecture and execution boundary",
        body: [
          "Applivo splits responsibilities cleanly between cloud orchestration and local browser execution. Ingestion, skill extraction, deterministic scoring math, quota metering, and answer synthesis happen on the FastAPI/Celery backend powered by OpenRouter (openai/gpt-oss-20b with data_collection: deny), while every DOM interaction runs locally inside your signed-in Chrome browser via the Manifest V3 Companion extension.",
        ],
        figure: {
          kind: "agent-pipeline",
          caption: "Two-plane hybrid architecture separating server-side AI extraction and quota control from client-side Chrome MV3 form execution.",
        },
      },
      {
        heading: "What the agent does, step by step",
        body: ["Every run advances through four observable lifecycle stages synced between the dashboard and the extension:"],
        list: [
          "Scan & Filter: Worker ingestion collects Internshala listings and removes roles that fail your stipend, remote/on-site, or exclusion filters before scoring.",
          "Deterministic Score: Each remaining listing is scored 0–100% using 60% skill overlap (70% required, 30% preferred) plus 40% experience alignment; listings at >= 75% become High Matches.",
          "Grounded Drafting: Screening questions extracted from the form DOM are answered at /api/ext/answers strictly from facts in your parsed resume and project entries.",
          "In-Browser Execution: Forms open one tab at a time inside your signed-in Chrome session, holding for inspection or submitting automatically under run-level authorization.",
        ],
      },
      {
        heading: "Review mode vs Authorised auto-submit",
        body: [
          "In Review mode, the agent completes fields and holds each application as Ready for review so you can edit screening drafts, switch resume templates, or skip the role before clicking submit.",
          "In Authorised auto-submit mode, you explicitly authorise automated submission for that batch (up to 30 queued applications per run, bounded by your plan's daily UTC quota). Whenever Chrome Companion encounters a CAPTCHA, expired login session, missing required field, or unrecognized DOM widget, it halts cleanly instead of guessing.",
        ],
        table: {
          caption: "Table 1 — Operational comparison of Applivo execution modes",
          head: ["Parameter", "Review Mode", "Authorised Auto-Submit"],
          rows: [
            ["Default Posture", "Wait at final submit button (Ready for review)", "Submit after DOM pre-check passes"],
            ["Candidate Consent", "Manual click per application", "Explicit run-level authorization checkbox"],
            ["CAPTCHA / OTP Encounter", "Paused; user solves directly in tab", "Halted immediately; alerts user"],
            ["Daily Quota Impact", "Bounded by 50 / 100 / 150 plan cap", "Same UTC daily limit across all runs"],
          ],
        },
        callout: "Your job search on autopilot, bounded by explicit control: pick Review mode for per-form sign-off or Authorised auto-submit for pre-approved runs.",
      },
      {
        heading: "Internshala automation, assisted workflows beyond",
        body: [
          "On Internshala, active paid Starter (₹199/mo), Pro (₹399/mo), and Premium (₹599/mo) subscribers execute the complete discovery-to-submission pipeline in Chrome. On additional boards such as LinkedIn, Indeed, Naukri, and Wellfound (Pro and Premium), Applivo runs job description audits, prepares tailored resumes and answers, and keeps every record tracked while you complete portal submission.",
          "Every application state—from PENDING_APPROVAL and QUEUED to APPLIED, SKIPPED, FAILED, or REJECTED—lands cleanly on one Kanban and Data Table view.",
        ],
      },
      {
        heading: "Getting started cleanly",
        body: [
          "Register at /register, upload your base resume during onboarding, inspect the extracted profile fields (especially projects, graduation dates, and notice period), connect Chrome Companion via PKCE pairing at /extension/connect, and start with 3 to 5 listings in Review mode before running larger batches.",
        ],
      },
    ],
  },
  {
    slug: "how-we-score-a-listing-against-your-resume",
    category: "Engineering",
    title: "How we score a listing against your resume",
    description:
      "A look at how Applivo turns a job description and a resume into a single match score, and why we show you the reasons behind it.",
    readingTime: "8 min read",
    publishedAt: "Dec 2, 2026",
    date: "2026-12-02",
    author: BLOG_AUTHOR.name,
    coverImage: "/blog/covers/how-we-score-a-listing-against-your-resume.png",
    altText: "82% above a progress bar that is mostly filled",
    summary:
      "A match score is only useful if you can trust it. We break listings and resumes into comparable parts, weigh them transparently (60% skills, 40% experience), and keep the explanation next to the number.",
    cta: { label: "Explore match scoring guide", href: "/docs/job-match-scores" },
    content: [
      {
        heading: "Why a deterministic score beats black-box numbers",
        body: [
          "When a portal returns three hundred open internships in a single evening, the core challenge is triage—deciding which ten roles justify your daily quota and review attention.",
          "Many tools ask an LLM to output an opaque compatibility percentage in a single unconstrained prompt. That approach drifts across runs and hides why a listing was ranked high or low. Applivo separates extraction from arithmetic so every score is reproducible, inspectable, and tied to concrete skill evidence.",
        ],
      },
      {
        heading: "Breaking both documents into normalized entities",
        body: [
          "A job description and a student resume use inconsistent naming for identical technologies. Before scoring begins, Applivo extracts normalized components across both documents:",
        ],
        list: [
          "Catalogue normalization: Aliases like ReactJS, React.js, and react collapse into a canonical identifier so exact wording differences never penalize valid skills.",
          "Required vs preferred separation: OpenRouter extraction (openai/gpt-oss-20b) partitions skills into mandatory prerequisites and nice-to-have bonuses.",
          "Seniority classification: Role level is parsed from title and descriptions so student internships are scored appropriately relative to full-time senior roles.",
          "Hard pre-filters: Location, remote/hybrid eligibility, duration, and minimum stipend run outside the ranking math so disqualifying mismatches do not burn queue slots.",
        ],
        figure: {
          kind: "match-scoring",
          caption: "Hybrid extraction and deterministic weighted scoring pipeline separating LLM parsing from repeatable 60/40 math.",
        },
      },
      {
        heading: "The exact 60 / 40 mathematical formulation",
        body: [
          "Once extraction finishes, the backend runs pure deterministic math: Final Score = (0.60 * Skill Overlap) + (0.40 * Experience Alignment). Inside the 60% skill term, required skills carry a 70% weight and preferred skills carry 30% (if a posting lists no required skills, preferred skills drive the full 60%).",
          "Inside the 40% experience term, aligned level scores baseline 70, rising to 80 when a stronger candidate targets an entry/mid role and stepping down to 40 when an entry-level profile targets senior/lead roles. Listings hitting >= 75% are classified as High Match.",
        ],
        table: {
          caption: "Table 1 — Compatibility score component weights and match bands",
          head: ["Component / Band", "Weight / Range", "Operational Rule in Scorer"],
          rows: [
            ["Skill Overlap (Primary)", "60% of total score", "70% Required Skill hits + 30% Preferred Skill hits"],
            ["Experience Alignment", "40% of total score", "70 baseline; 80 senior->junior; 40 junior->senior"],
            ["High Match Band", "75% – 100%", "Badged High Match on Dashboard KPI & Auto-Queue threshold"],
            ["Moderate / Low Band", "0% – 74%", "Visible in Jobs feed; review missing skills before applying"],
          ],
        },
        callout: "60% skills overlap plus 40% experience alignment — transparent math, never a black-box guess.",
      },
      {
        heading: "Showing matched and missing skills side by side",
        body: [
          "Every job card and detail drawer exposes the matched skill tags and missing requirement list right next to the badge. Instead of wondering why a score landed at 68%, you immediately see whether one unrecorded framework in your Profile or a real technical gap lowered the percentage.",
          "That same evidence dictionary feeds Applivo's screening-answer generator so answers highlight real coursework, repositories, and internships rather than repeating boilerplate keywords.",
        ],
      },
      {
        heading: "How to raise low match scores honestly",
        body: [
          "Never pad your resume with skills you cannot defend in an interview. Instead, audit whether real projects already use tools listed differently in job postings (for example, listing SQL/PostgreSQL explicitly rather than only writing databases), verify graduation year and availability fields, and re-run Analyze after updating your baseline PDF or profile skills.",
        ],
      },
    ],
  },
  {
    slug: "filling-forms-in-your-own-chrome",
    category: "Engineering",
    title: "Filling forms in your own Chrome, not a server farm",
    description:
      "Why Applivo fills applications through a browser extension on your machine, and what that means for your accounts and your data.",
    readingTime: "7 min read",
    publishedAt: "Nov 24, 2026",
    date: "2026-11-24",
    author: BLOG_AUTHOR.name,
    coverImage: "/blog/covers/filling-forms-in-your-own-chrome.png",
    altText: "A simple browser window with a form field being typed in",
    summary:
      "Applications are filled in the Chrome window you already use, signed in as you. Here is why we chose local Chrome execution over remote server logins.",
    cta: { label: "Install Chrome Companion", href: "/docs/install-extension" },
    content: [
      {
        heading: "The cloud bot shortcut vs local browser security",
        body: [
          "Most bulk-apply automation services run headless Chrome instances inside AWS or DigitalOcean datacenters. To submit a form on your behalf, those services force you to hand over your plaintext account passwords or long-lived session cookies to remote infrastructure.",
          "From a security and reliability standpoint, cloud browsers create two immediate failures: datacenter IP ranges trigger instant CAPTCHA and Cloudflare walls, and sharing credentials breaks account custody. Applivo took the harder engineering path: executing form fills inside your own signed-in Chrome browser via the Chrome Companion Manifest V3 extension.",
        ],
        figure: {
          kind: "chrome-extension",
          caption: "Trust-boundary architecture isolating user credentials locally in Google Chrome while exchanging PKCE-paired API payloads over HTTPS.",
        },
      },
      {
        heading: "How the Manifest V3 companion executes a run",
        body: ["Once an active paid plan is verified, Chrome Companion coordinates four strict stages locally:"],
        list: [
          "PKCE Pairing Handshake: /extension/connect establishes a scoped ext_token saved in chrome.storage.local; no raw password ever enters extension code.",
          "Sequential Single-Tab Control: When a run starts, the extension navigates one active tab per listing rather than spawning dozens of parallel background tabs.",
          "DOM Label Extraction & /api/ext/answers: Content scripts read visible form questions, textareas, and radio choices, requesting profile-grounded drafts over HTTPS.",
          "Human-Paced Input & Verification Gate: Answers are typed with realistic event dispatch; forms either hold in Review mode or submit and verify the portal receipt (#internshala_resume_success).",
        ],
      },
      {
        heading: "Bounded permissions and zero credential custody",
        body: [
          "Applivo Companion requests only four core Chrome permissions (storage, alarms, activeTab, and scripting) scoped to declared hosts. It holds zero permission to read bookmarks, banking sessions, unrelated tabs, or saved Chrome passwords.",
          "When a portal challenges your identity—through a CAPTCHA, one-time email OTP, or session expiry—Applivo refuses to brute-force or bypass it. The run pauses automatically so you solve the prompt directly in your own browser before resuming.",
        ],
        table: {
          caption: "Table 1 — Cloud headless automation vs Applivo local Chrome architecture",
          head: ["Security Property", "Cloud Datacenter Bots", "Applivo Chrome Companion"],
          rows: [
            ["Network Origin", "Shared cloud / proxy IP addresses", "Candidate's own residential connection"],
            ["Credential Custody", "Requires password or full cookie upload", "PKCE ext_token; zero stored passwords"],
            ["Anti-Bot Inspection", "Invisible headless DOM execution", "Standard Chrome tab inspectable anytime"],
            ["Challenge Handling", "Often fails or attempts risky bypasses", "Pauses run for candidate intervention"],
          ],
        },
        callout: "No stored board passwords, no remote logins. If a site asks who you are, you answer—never an external server.",
      },
      {
        heading: "Operational trade-offs you should understand",
        body: [
          "Because Chrome Companion acts in your live browser session, Google Chrome needs to stay open while a run executes (typically taking a few seconds per application). Job discovery scraping and match scoring continue independently on the backend.",
          "Employer forms can also change markup without notice or embed unrecognized custom file widgets. When required answers cannot be filled confidently, Chrome Companion halts that item as needs_attention or failed rather than submitting broken data under your name.",
        ],
      },
    ],
  },
  {
    slug: "review-before-submit",
    category: "Product",
    title: "Review mode vs Authorised auto-submit: choosing your level of control",
    description:
      "Automation should save hours without sacrificing judgment. Here is how Review mode and Authorised auto-submit work together in Applivo.",
    readingTime: "5 min read",
    publishedAt: "Nov 18, 2026",
    date: "2026-11-18",
    author: BLOG_AUTHOR.name,
    coverImage: "/blog/covers/review-before-submit.png",
    altText: "A switch with Review selected and Auto next to it",
    summary:
      "Choose Review mode when you want to inspect every answer before sending, or enable Authorised auto-submit to process eligible high-match runs automatically.",
    cta: { label: "Compare plans and limits", href: "/pricing" },
    content: [
      {
        heading: "Why Review mode exists alongside automation",
        body: [
          "Every internship or graduate application represents your real academic record and name. Sending fifty poorly tailored applications damages your credibility faster than applying manually to ten great roles.",
          "That is why Applivo treats speed and judgment as two separate controls. Review mode removes manual typing busywork while preserving a clean inspection checkpoint (Ready for review) before submission.",
        ],
      },
      {
        heading: "State machine: Review hold vs Authorised auto-submit",
        body: [
          "Both modes share identical AI screening synthesis, pre-submit field validation, and Chrome Companion keystroke dispatch. They diverge strictly at the final submission trigger based on your explicit run policy:",
        ],
        figure: {
          kind: "review-vs-autosubmit",
          caption: "Deterministic submission decision flow separating manual Review holds from run-level Authorised auto-submit.",
        },
        list: [
          "Match Context: Displays compatibility score, required skills matched, and missing competencies before you spend a daily slot.",
          "Inline Screening Drafts: Every question prompt and generated answer sits side by side so you can swap generic phrasing for specific project metrics.",
          "Pre-Submit Integrity Check: /api/ext/runs/{id}/submit-check validates remaining UTC quota, required checkboxes, and character counts.",
          "Uncertain Outcome Guard: If confirmation does not appear cleanly within timeout, the application enters uncertain_outcome rather than retrying blindly.",
        ],
      },
      {
        heading: "A five-minute Review mode routine",
        body: [
          "Start by reading only the opening sentence of each drafted answer. If it reads generically, replace it with one concrete artifact—a benchmark number, library choice, or live project URL.",
          "Confirm availability dates align with university exams, check whether the selected Internshala resume fits the stack, and click Submit on the approved batch.",
        ],
        table: {
          caption: "Table 1 — Choosing between Review Mode and Authorised Auto-Submit",
          head: ["Scenario", "Recommended Mode", "Operational Behavior"],
          rows: [
            ["First 5–10 runs / new profile", "Review Mode", "Inspect tone, availability, and project citations"],
            ["Tier-1 dream internships", "Review Mode", "Customize personal sentences before submission"],
            ["High-match batches (>= 80%)", "Authorised Auto-Submit", "Run consent signed; auto-submits verified forms"],
            ["CAPTCHA / Missing answer", "Automatic Pause", "Applies in both modes; halts for candidate action"],
          ],
        },
        callout: "Review mode for selective high-priority roles; Authorised auto-submit when your profile and threshold filters are dialled in.",
      },
      {
        heading: "When to enable Authorised auto-submit",
        body: [
          "Once you have audited ten applications and verified that your base summary, education history, and project descriptions produce consistently accurate answers, you can check the authorization acknowledgement in the Deploy modal and run High Match Internshala queues automatically.",
          "Even in Authorised auto-submit, daily quota limits (50/100/150) and pause gates for unknown fields keep every batch disciplined.",
        ],
      },
      {
        heading: "Handling pauses, CAPTCHAs, and uncertain outcomes",
        body: [
          "Automated runs prioritize safety over blind throughput. Whenever Chrome Companion encounters a CAPTCHA challenge, an expired login cookie redirect, or a custom required form control outside known templates, the stage immediately transitions to needs_attention instead of submitting broken data.",
          "Similarly, if a submit click triggers a slow portal spinner without a verifiable receipt banner within timeout, Applivo marks the record as uncertain_outcome and blocks automatic retries so you never submit a duplicate application accidentally.",
        ],
      },
    ],
  },
  {
    slug: "screening-answers-that-sound-like-you",
    category: "Guides",
    title: "Screening answers that sound like you",
    description:
      "How to answer common internship screening questions with specific, honest detail, and how to edit AI drafts so they keep your voice.",
    readingTime: "7 min read",
    publishedAt: "Nov 12, 2026",
    date: "2026-11-12",
    author: BLOG_AUTHOR.name,
    coverImage: "/blog/covers/screening-answers-that-sound-like-you.png",
    altText: "Three speech bubbles, with the middle one in white",
    cta: { label: "Explore AI features", href: "/docs/ai-overview" },
    summary:
      "Recruiters read a lot of identical answers. A short, specific answer that could only have come from you stands out more than a long, polished one.",
    content: [
      {
        heading: "What hiring managers actually check in 15 seconds",
        body: [
          "Short screening questions are not miniature essays—they are high-speed risk filters. Hiring teams reading fifty student submissions per internship are checking three concrete signals:",
          "First, can you back up at least one core requirement from the listing with real proof? Second, do your college schedule, exam calendar, and duration match what they need? Third, did you actually read the role or paste a generic paragraph?",
        ],
      },
      {
        heading: "Grounded answer synthesis architecture",
        body: [
          "Applivo never invents fake internships, inflated durations, or unverified tools to score points. When Chrome Companion detects questions in a form, /api/ext/answers combines strictly verified fields from your profile and parsed resume before calling OpenRouter (openai/gpt-oss-20b with data collection disabled).",
        ],
        figure: {
          kind: "screening-grounding",
          caption: "Context-constrained answer synthesis pipeline binding profile facts, GitHub repositories, and portal field constraints.",
        },
        list: [
          "Why should we hire you?: Pairs one stated job requirement directly with a built feature, library, or measurable project metric from your profile.",
          "Availability & Notice: Reads your configured earliest start date and semester duration rather than guessing blindly.",
          "Portfolio & GitHub links: Pulls verified project URLs from Profile so interviewers get working proof links.",
          "Unfamiliar skills: States honest transferable familiarity rather than hallucinating production expertise.",
        ],
      },
      {
        heading: "A four-sentence template that beats long essays",
        body: [
          "Across technical internships, concise four-sentence responses outperform multi-paragraph speeches. Follow this deterministic sequence: Sentence 1 answers availability/direct fit cleanly; Sentence 2 gives concrete project evidence (tools + scope + measured outcome); Sentence 3 connects that experience back to the team's stack; Sentence 4 confirms readiness cleanly.",
        ],
        table: {
          caption: "Table 1 — Generic filler vs evidence-grounded screening responses",
          head: ["Question Type", "Weak / Cliche Draft", "Grounded Specific Response"],
          rows: [
            ["Why hire you?", "\"I am a passionate quick learner eager to contribute.\"", "\"I built a FastAPI + PostgreSQL job tracker handling async queues cleanly, matching your backend stack.\""],
            ["Availability", "\"Yes I will manage everything somehow.\"", "\"Available 6 months full-time starting May 15 after my 6th-semester finals end.\""],
            ["Missing skill", "\"I am an expert in Kubernetes deployments.\"", "\"No production Kubernetes yet; deployed containerized services with Docker Compose.\""],
          ],
        },
        callout: "Direct answer, one verified piece of evidence, one link back to the role—then stop.",
      },
      {
        heading: "Final editing pass before submitting",
        body: [
          "Before approving any Review mode batch—or before trusting your profile for Authorised auto-submit—read your drafted 'Why hire you?' text out loud. Strip generic filler adjectives (synergistic, cutting-edge, passionate), tighten numbers (3 API endpoints, 40% faster query), and make sure every tool mentioned is one you can explain confidently on a live call.",
        ],
      },
      {
        heading: "Connecting GitHub and projects for stronger proof",
        body: [
          "Candidates with two or three cleanly documented GitHub repositories consistently produce sharper screening answers than candidates relying purely on coursework titles. Inside Applivo Profile and Connections, keep your public project descriptions concise with explicit libraries, problem scope, and live links so synthesis always draws from real technical artifacts.",
          "If a listing asks about a specialty you have not shipped yet, edit the first line to pair honest acknowledgement with the closest system you have built—interviewers value transparent self-awareness far more than inflated claims.",
        ],
      },
    ],
  },
  {
    slug: "one-page-internship-resume",
    category: "Guides",
    title: "A one-page internship resume, section by section",
    description:
      "What to put in each section of a student resume when you do not have much work experience yet, and what to leave out.",
    readingTime: "8 min read",
    publishedAt: "Nov 5, 2026",
    date: "2026-11-05",
    author: BLOG_AUTHOR.name,
    coverImage: "/blog/covers/one-page-internship-resume.png",
    altText: "A one-page resume",
    summary:
      "One page, a clear order and evidence over adjectives. A resume that a recruiter can scan in under a minute.",
    cta: { label: "Manage your resumes", href: "/docs/resume-management" },
    content: [
      {
        heading: "Start with a clean single-column hierarchy",
        body: [
          "Both human reviewers and automated applicant tracking parsers scan a student resume in strict top-down order. When you lack multi-year corporate titles, hierarchy matters even more than aesthetics.",
          "Use this repeatable sequence on one A4 or US Letter page: contact strip with GitHub/LinkedIn links, Education (college, degree, CGPA, expected graduation year), Experience (if any internships exist) or Featured Technical Projects, grouped Technical Skills, and concise Achievements/Certifications.",
        ],
        figure: {
          kind: "resume-ats-pipeline",
          caption: "Document ingestion, structured AST normalization, and single-column LaTeX compilation flow inside Applivo.",
        },
      },
      {
        heading: "Projects do the heavy lifting for students",
        body: [
          "When applying for your first or second internship, engineering projects act as your real work history. Generic three-word labels like 'E-commerce Website' give scorers nothing to latch onto. For every project, include three tight bullets:",
        ],
        list: [
          "Architecture scope: What system you built and who or what problem it solved in one concrete sentence.",
          "Exact technical stack: Explicit names of frameworks, runtimes, databases, and deployment tools (for instance React, FastAPI, PostgreSQL, Docker).",
          "Quantifiable proof: Benchmarks, latency numbers, active test metrics, hackathon placement, or a working repository link.",
        ],
      },
      {
        heading: "Skills that parse cleanly and survive interviews",
        body: [
          "Group technical skills cleanly by layer (Languages, Frameworks, Databases, DevOps/Tools) and use exact naming conventions recruiters search for—rather than hiding Python/SQL inside dense paragraphs.",
        ],
        table: {
          caption: "Table 1 — Student resume parser pitfalls vs ATS-safe structure",
          head: ["Resume Element", "Common Parsing Risk", "Recommended Single-Column Format"],
          rows: [
            ["Layout Grid", "2-column tables scramble reading order", "Strict vertical single-column LaTeX or clean PDF"],
            ["File Extraction", "Image exports need OCR; slow parse", "Digital text PDF or DOCX via PyMuPDF parser"],
            ["Skill Bars / Ratings", "Graphic stars drop to zero text", "Plain grouped skill tags matching job listings"],
            ["Template Choice", "Handmade spacing breaks in Word", "Any of Applivo's 7 verified LaTeX templates"],
          ],
        },
        callout: "If you cannot defend a listed tool for two minutes in a technical call, remove it from your baseline resume.",
      },
      {
        heading: "What to leave out of a one-page student CV",
        body: [
          "Skip profile photos, full postal street addresses, vague career objective paragraphs, high-school essays, and padded lists of untestable soft skills ('team player, hardworking'). Plain monochrome typography always outperforms decorative sidebar infographics.",
        ],
      },
      {
        heading: "Master profile + role-tailored LaTeX variants",
        body: [
          "Maintain up to three baseline resumes in Applivo (for example, Backend/Systems, Full-Stack/Frontend, or Data/ML) or compile one of the seven built-in LaTeX templates (academic, harshibar, iiit, mteck, professional, puneet, clean) with one-click Overleaf source export.",
        ],
      },
      {
        heading: "Pre-upload verification checklist",
        body: [
          "Before uploading your PDF to Applivo or an employer portal, open it in a standard browser PDF viewer and verify four technical details:",
        ],
        list: [
          "Clean text selection: Highlight and copy the entire page; if pasted text scrambles reading order across columns, rebuild in single-column LaTeX.",
          "Verified active links: Test clickable GitHub, portfolio, and live demo URLs to confirm zero broken redirects.",
          "Consistent timeline math: Ensure internship durations and graduation year match your Applivo Profile so eligibility screening stays synchronized.",
          "Size under limit: Export without embedded un-compressed 4K graphics so file size stays well below Applivo's 10 MB limit.",
        ],
      },
    ],
  },
  {
    slug: "why-we-built-applivo",
    category: "Company",
    title: "Why we built Applivo",
    description:
      "Applying for internships should not feel like a second job. The story behind Applivo and the principles we build by.",
    readingTime: "4 min read",
    publishedAt: "Oct 30, 2026",
    date: "2026-10-30",
    author: BLOG_AUTHOR.name,
    coverImage: "/blog/covers/why-we-built-applivo.png",
    altText: "A grid of grey squares with one white square in the middle",
    summary:
      "Your job search. On autopilot. We built Applivo to remove repetitive application busywork while keeping candidates in command of facts and risk.",
    cta: { label: "Read quick-start guide", href: "/docs/quick-start" },
    content: [
      {
        heading: "The repetitive loop students face every semester",
        body: [
          "Securing a strong software engineering, data, or product internship in India frequently requires sorting through hundreds of openings while juggling classes, exams, and assignments.",
          "Most candidate energy gets drained by shallow mechanical repetition—retyping the exact same availability sentence, copy-pasting project summaries across fifty portal tabs, and losing track of which resume went where—instead of sharpening core technical skills or preparing for interviews.",
        ],
      },
      {
        heading: "Three-plane system architecture",
        body: [
          "From day one, we designed Applivo as an engineering system rather than a flimsy script wrapper. Responsibilities sit cleanly across three decoupled architectural planes:",
        ],
        figure: {
          kind: "applivo-architecture",
          caption: "Three-plane architecture decoupling candidate Chrome interaction from quota orchestration and stateless AI/billing services.",
        },
        list: [
          "Control over Blind Volume: Candidates pick Review mode for manual inspection or enable Authorised auto-submit for pre-approved runs.",
          "Custody over Convenience: Forms fill locally inside your own Chrome window; portal credentials stay inside your browser.",
          "Signal over Noise: Deterministic 60/40 matching separates strong fits from poor-match postings before a run launches.",
          "Evidence over Fabrication: Drafts come strictly from your real resume, education history, and connected repositories.",
        ],
      },
      {
        heading: "Built-in discipline via transparent daily limits",
        body: [
          "Unlimited blast bots destroy response rates for everyone. That is why every paid tier sets a purposeful daily submission cap resetting at 00:00 UTC alongside dedicated token budgets for job analysis and Lumi chat.",
        ],
        table: {
          caption: "Table 1 — Verified Applivo subscription plan specifications (INR)",
          head: ["Tier", "Daily App Cap", "Analyze Token Cap", "Key Capabilities"],
          rows: [
            ["Starter (₹199/mo)", "50 / day", "25k/run · 120k/mo", "Internshala Chrome automation (post-trial) + Tracker"],
            ["Pro (₹399/mo)", "100 / day", "60k/run · 600k/mo", "Cover letters, Interviews, Follow-ups & 7 assisted boards"],
            ["Premium (₹599/mo)", "150 / day", "120k/run · 1.2M/mo", "Advanced analytics, Market insights & priority queue"],
          ],
        },
      },
      {
        heading: "What we refuse to build (and why)",
        body: [
          "Building software for students comes with a responsibility to protect both their accounts and their long-term credibility. That is why several common shortcuts will never ship inside Applivo:",
        ],
        list: [
          "No credential harvesting: We never ask you to store third-party portal passwords on cloud servers to run headless farm bots.",
          "No CAPTCHA bypassing: Security checks exist to verify humans are present; Applivo pauses cleanly whenever one triggers.",
          "No resume hallucination: We prohibit prompts from fabricating college degrees, fake companies, or unverified tools just to game a match score.",
        ],
      },
      {
        heading: "Where Applivo is headed next",
        body: [
          "Internshala comes first because it is where most Indian college students start looking for internships. Alongside deeper resume evaluation for project-heavy students, we continue hardening assisted workflows and interview preparation tools so every application counts.",
          "Whether you inspect each application in Review mode or authorize eligible batches through Authorised auto-submit, the objective stays identical: eliminate copy-paste fatigue while preserving student agency.",
        ],
        callout: "The goal is not more reckless applications—it is high-fit applications prepared in seconds instead of hours.",
      },
    ],
  },
  {
    slug: "reading-an-internship-listing",
    category: "Guides",
    title: "Reading an internship listing: stipend, duration and red flags",
    description:
      "How to read an internship listing in two minutes, what the details really tell you and the warning signs worth skipping.",
    readingTime: "6 min read",
    publishedAt: "Oct 27, 2026",
    date: "2026-10-27",
    author: BLOG_AUTHOR.name,
    coverImage: "/blog/covers/reading-an-internship-listing.png",
    altText: "Four rows of a listing, with the last one flagged",
    summary:
      "Not every listing deserves an application. A quick checklist to spot the good ones and avoid the ones that waste your time.",
    cta: { label: "Finding jobs in Applivo", href: "/docs/finding-jobs" },
    content: [
      {
        heading: "Multi-gate triage before reading the fine print",
        body: [
          "When hundreds of internship listings appear every week, opening every posting to read three paragraphs of marketing copy burns hours. Treat listing screening as a fast three-gate elimination funnel before evaluating skill fit.",
          "First eliminate suspicious or predatory postings, next verify academic duration and stipend constraints, and finally audit whether concrete technical stack expectations align with your projects.",
        ],
        figure: {
          kind: "listing-filter-funnel",
          caption: "Three-gate screening funnel filtering low-quality or logistically incompatible listings prior to queue staging.",
        },
      },
      {
        heading: "Read these four engineering and logistic details first",
        body: ["Before reading company descriptions, scan these four hard parameters:"],
        list: [
          "Stipend clarity: Confirm whether monthly pay is fixed INR (for instance ₹15,000–₹25,000/mo), unpaid, or commission-only performance-based.",
          "Duration & start date: Verify whether a 3-month or 6-month commitment overlaps with college end-semester exams or compulsory attendance.",
          "Work mode & relocation: Distinguish remote from hybrid or strict in-office cities so relocation cost does not catch you off guard.",
          "Scoped responsibilities: Well-written listings name clear modules you will touch (REST APIs, Playwright tests, ETL jobs) rather than 'everything tech-related.'",
        ],
      },
      {
        heading: "Signals of an authentic hiring team",
        body: [
          "Strong internship listings specify the engineering tools you will ship with, clarify mentorship or reporting structure, describe deliverables for your first month, and ask targeted technical screening questions aligned with those tools.",
        ],
      },
      {
        heading: "Red flags worth skipping immediately",
        body: ["Never waste a daily quota application on postings exhibiting any of these warning signs:"],
        list: [
          "Upfront fees: Charging money for training, certificates, software licenses, or registration deposits.",
          "Unbounded sales targets: Advertising an engineering internship whose stipend triggers only after personal revenue quotas.",
          "Unverifiable identity: Missing company website, generic anonymous Gmail domain, or zero verifiable team footprint.",
          "Premature ID requests: Asking for PAN, Aadhaar, or bank details prior to a formal offer letter.",
        ],
        table: {
          caption: "Table 1 — Quick legitimacy and quality triage rubric",
          head: ["Signal", "Accept / Prioritize", "Skip Immediately"],
          rows: [
            ["Compensation", "Transparent fixed INR range", "Pay-to-join or vague commission"],
            ["Role Scope", "2–5 concrete stack deliverables", "Unrelated 15-skill wish list"],
            ["Company Record", "Active product site & team", "Unverifiable entity or upfront fee"],
            ["Exam Compatibility", "Matches your semester window", "Mandatory conflicting full-time hours"],
          ],
        },
        callout: "A genuine technical internship pays you to build—it never charges students a fee to apply or onboard.",
      },
      {
        heading: "Let automated filters enforce these boundaries",
        body: [
          "Configure minimum monthly stipend, preferred work modes, cities, and company exclusions once inside Applivo Preferences. Matching jobs below threshold get pruned automatically so your daily application queue contains only realistic, verified opportunities.",
        ],
      },
      {
        heading: "How to evaluate vague startup descriptions",
        body: [
          "Early-stage teams sometimes write short, conversational descriptions without listing every library formally. Before skipping a promising startup purely on missing polish, check two quick signals: inspect whether their engineering team or founders maintain an active public product/GitHub footprint, and use Applivo's Lumi chat to summarize the concrete day-one deliverables hidden inside the listing text.",
        ],
      },
    ],
  },
  {
    slug: "follow-ups-that-dont-feel-awkward",
    category: "Guides",
    title: "Follow-ups that don't feel awkward",
    description:
      "When to follow up after applying or interviewing, what to say and how to keep it short, polite and useful.",
    readingTime: "5 min read",
    publishedAt: "Nov 28, 2026",
    date: "2026-11-28",
    author: BLOG_AUTHOR.name,
    coverImage: "/blog/covers/follow-ups-that-dont-feel-awkward.png",
    altText: "Six grey dots followed by a white circle with the number 7",
    summary:
      "A short, well-timed follow-up shows interest without pressure. Here are the timings and templates we recommend.",
    cta: { label: "Set up follow-up reminders", href: "/docs/follow-ups" },
    content: [
      {
        heading: "Timing rules that respect hiring bandwidth",
        body: [
          "Most students skip follow-ups entirely out of fear of sounding pushy—or swing the opposite direction and message three times in 48 hours. Treating follow-ups as a clean deterministic state machine removes the guesswork.",
        ],
        figure: {
          kind: "followup-cadence",
          caption: "Deterministic 7-day post-application and 24-hour post-interview follow-up cadence without repeated nudges.",
        },
        list: [
          "After applying (T0 + 7 days): Check in once only if you have a genuine hiring email or recruiter contact and the role remains open.",
          "After an interview (+24 hours): Send a short thank-you note referencing one technical topic discussed during the round.",
          "After a promised feedback date (+2–3 business days): Send a single courteous status inquiry asking for updated timeline clarity.",
        ],
      },
      {
        heading: "The three-sentence follow-up formula",
        body: [
          "Engineering managers and talent coordinators read hundreds of messages on mobile screens. Keep follow-ups crisp: Sentence 1 identifies role and submission date; Sentence 2 adds one relevant link or metric (without re-attaching files unsolicited); Sentence 3 asks a direct timeline question.",
        ],
        table: {
          caption: "Table 1 — Timing and structure by hiring milestone",
          head: ["Milestone", "Wait Window", "Recommended Message Length"],
          rows: [
            ["Initial Application", "7 calendar days", "3 sentences referencing role + 1 project link"],
            ["Technical Interview", "Within 24 hours", "2–3 sentences mentioning specific round topic"],
            ["Recruiter Timeline Lapsed", "2–3 business days", "2 sentences requesting updated decision date"],
            ["No Reply After Follow-Up", "Close / Archive", "Zero second nudge; reallocate to new roles"],
          ],
        },
        callout: "Thank them cleanly, cite one concrete proof point, ask one clear timeline question—then move forward.",
      },
      {
        heading: "What makes follow-ups backfire",
        body: [
          "Avoid asking why they have not replied yet, sending repeated nudges inside a single week, re-attaching PDFs unless requested, or messaging five engineers on the same team simultaneously. One composed note proves professionalism; multiple pings guarantee a pass.",
        ],
      },
      {
        heading: "Copy-ready templates for students and graduates",
        body: [
          "Adapt either structure to fit your exact application rather than starting from a blank compose window:",
        ],
        list: [
          "Post-Application (+7 days): Hi [Name], I applied for the [Role] internship on [Date]. Since applying I shipped [concrete project update / link], and wanted to share it cleanly in case the team is reviewing candidates this week.",
          "Post-Interview (+24 hours): Thank you for speaking with me about [Topic discussed]. Building [specific takeaway] reaffirmed why this role fits my background cleanly—happy to share any extra code samples.",
        ],
      },
      {
        heading: "Automating reminders inside Applivo",
        body: [
          "Applivo timestamps every APPLIED transition automatically so you never maintain spreadsheet formulas manually. On Pro and Premium plans, the Follow-ups view tracks scheduled 7-day reminders alongside AI-drafted outreach grounded in your matched resume points.",
          "Paired with optional interview round tracking and Gmail status monitoring (for connected Google Workspace accounts), you see both sent applications and follow-up windows on one calm timeline.",
        ],
      },
    ],
  },
  {
    slug: "build-a-smarter-job-search-workflow",
    category: "Guides",
    title: "Build a Repeatable Weekly Job Search Routine",
    description:
      "Pick two or three target roles, rank opportunities in tiers, tailor each application and keep a weekly routine you can sustain.",
    readingTime: "7 min read",
    publishedAt: "Oct 6, 2026",
    date: "2026-10-06",
    author: BLOG_AUTHOR.name,
    coverImage: "/blog/covers/build-a-smarter-job-search-workflow.png",
    altText: "Five bars for Monday to Friday, with Wednesday in white",
    summary:
      "Replace panic-applying with a process: fewer target roles, ranked opportunities and a weekly funnel you can measure.",
    cta: { label: "Explore supported integrations", href: "/integrations" },
    content: [
      {
        heading: "1. Defining Target Roles and Prioritizing Opportunities",
        body: [
          "Most job seekers begin their search in panic mode—firing off resumes to any listing that shares a vague resemblance to their background. The result is predictable: fatigue sets in quickly, rejection emails feel personal, and conversion rates drop to near zero. A smarter workflow starts with precision.",
          "Begin by locking down two or at most three target role profiles (for instance, 'Full Stack Engineer (TypeScript/React)', 'Frontend Developer', or 'Junior Software Engineer'). For each profile, define your non-negotiables: preferred tech stack, remote versus hybrid requirements, and target compensation range.",
          "Next, prioritize job opportunities into three distinct tiers:",
        ],
        list: [
          "Tier 1 (High Intent): Dream companies and exceptional role matches where you invest significant tailoring time and reach out directly to recruiters.",
          "Tier 2 (Core Match): Solid companies with matching tech stacks where your qualifications align with 80%+ of the listed requirements.",
          "Tier 3 (Practice & Benchmark): Acceptable roles that help benchmark market expectations and provide interview practice.",
        ],
      },
      {
        heading: "2. Organizing Job Listings and Application Deadlines",
        body: [
          "A major source of search anxiety is losing track of where you applied, what version of your resume you submitted, and when deadlines expire. Many companies remove job postings once review pools fill up, leaving candidates stranded when invited to an interview with no access to the original requirements.",
          "Adopt a lightweight system that captures listings immediately. Whenever you discover an opportunity:",
        ],
        list: [
          "Archive the full job description text locally so you retain the complete list of responsibilities and required qualifications.",
          "Record key metadata: company name, hiring manager or recruiter name, platform source, application date, and application link.",
          "Assign a deadline or priority tag (e.g., 'Submit within 24h' for newly posted roles under 3 days old, where early application advantages are highest).",
        ],
      },
      {
        heading: "3. Tailoring Your Resume for Each Job Description",
        body: [
          "Tailoring does not mean rewriting your entire work history for every single listing. It means aligning your genuine accomplishments with the language and priorities of the hiring team.",
          "Extract the top five technical terms, tools, and responsibilities emphasized in the posting. If the company specifically asks for 'Next.js 14 server actions and Postgres performance tuning' and you have that experience, ensure your bullet points reflect those exact terms rather than generic phrasing like 'worked with modern databases.'",
          "Structure your accomplishment bullets using the proven Google XYZ framework: 'Accomplished [X], as measured by [Y], by doing [Z].' For example: 'Reduced API response times by 38% across core endpoints by implementing Redis caching and optimizing async database queries.'",
        ],
      },
      {
        heading: "4. Tracking Application Stages and Scheduling Follow-ups",
        body: [
          "A submission is not the finish line; it is the entry point into a multi-stage funnel. Without scheduled follow-ups, qualified applications routinely get buried beneath hundreds of competing submissions in recruiter inboxes.",
          "Follow the 7-day rule: if you have not received an automated update or personal response seven business days after submitting, send a polite, high-value inquiry to the hiring recruiter or team lead on LinkedIn.",
          "Keep your outreach concise (3–4 sentences maximum): express continued enthusiasm, mention one specific engineering accomplishment relevant to their challenges, and ask if any additional portfolio samples would be helpful.",
        ],
      },
      {
        heading: "5. A Sustainable Weekly Job-Search Routine",
        body: [
          "Treat job searching like a structured part-time engineering project with defined weekly phases rather than letting it spill unpredictably into every waking hour. Closing the loop each Friday feeds real response data back into Monday's targeting filters.",
        ],
        figure: {
          kind: "weekly-workflow",
          caption: "Closed-loop weekly execution cycle connecting discovery, Review/Authorised auto-submit sprints, follow-ups, and profile calibration.",
        },
        table: {
          caption: "Table 1 — Recommended weekly execution cadence for students & graduates",
          head: ["Day Block", "Operational Focus", "Applivo Tools Used"],
          rows: [
            ["Monday", "Scrape, filter & triage Tier 1/2/3 roles", "Jobs Feed + 60/40 Match Score >= 75%"],
            ["Tue – Wed", "Tailor resumes & run application queues", "LaTeX Templates + Chrome Companion Runs"],
            ["Thursday", "Send 7-day follow-ups & prep calls", "Follow-ups Tracker + Interview Prep (Pro)"],
            ["Friday", "Review conversion funnel & fix gaps", "Analytics + Skill Gaps Roadmap"],
          ],
        },
        list: [
          "Monday (Discovery & Curation): Scan verified sources (Internshala, LinkedIn, ATS boards). Filter and queue 15–20 high-fit opportunities into your backlog.",
          "Tuesday & Wednesday (Tailoring & Sprints): Focus exclusively on tailoring resumes, drafting portal responses, and running batches in Review or Authorised auto-submit mode.",
          "Thursday (Outreach & Follow-ups): Send follow-up messages for applications submitted seven days earlier and prepare for scheduled screening calls.",
          "Friday (Review & Retrospective): Inspect submission outcomes, calculate weekly response rates, and update resume skill keywords from recurring gaps.",
        ],
      },
      {
        heading: "6. Actionable Job-Search Checklist",
        body: [
          "Before wrapping up your daily search block, run through this rapid validation checklist:",
        ],
        list: [
          "Role Alignment: Does this position match at least 70% of my verified technical skills?",
          "Document Archive: Have I saved the exact job description text and the specific tailored resume file?",
          "Key Contacts: Have I identified the recruiter, talent partner, or engineering manager associated with this team?",
          "Follow-up Date: Is a calendar reminder set for 7 business days from today?",
          "Status Update: Is this application updated in my central dashboard with accurate timestamps?",
        ],
      },
    ],
  },
  {
    slug: "how-ai-can-improve-your-applications",
    category: "Guides",
    title: "How to Use AI on Job Applications Without Losing Your Voice",
    description:
      "Use AI to read job descriptions, find skill gaps and draft answers that you review and edit, so the application still sounds like you.",
    readingTime: "8 min read",
    publishedAt: "Oct 14, 2026",
    date: "2026-10-14",
    author: BLOG_AUTHOR.name,
    coverImage: "/blog/covers/how-ai-can-improve-your-applications.png",
    altText: "A flat line that turns into a voice wave",
    summary:
      "How to use language models to analyse listings, spot missing keywords and draft answers responsibly, grounded in your verified profile.",
    cta: { label: "Compare plans & AI budgets", href: "/pricing" },
    content: [
      {
        heading: "1. How AI Analyzes Job Descriptions and Extracts Skills",
        body: [
          "Job descriptions are notoriously difficult to decode. They are frequently written by committees, filled with boilerplate corporate jargon, and packed with contradictory wish lists. Candidates often spend thirty minutes reading a single posting trying to deduce what the engineering team actually needs on day one.",
          "Modern language models excel at semantic decomposition. When you feed a job description into an AI assistant, it can rapidly separate real requirements from secondary preferences. It categorizes technical skills into core proficiencies (e.g., Python, Docker, Celery), bonus tooling (e.g., Kubernetes, Kafka), and domain expectations.",
          "This instant breakdown lets you immediately assess whether a role justifies a tailored submission or whether your time is better directed toward a higher-probability opportunity.",
        ],
      },
      {
        heading: "2. Resume-to-Job Matching and Skill-Gap Analysis",
        body: [
          "Applicant Tracking Systems and deterministic resume scorers parse explicit skills and project context before a hiring team reads your file. When your profile states 'backend development' instead of naming FastAPI, PostgreSQL, or Redis directly, matching scores understate your real suitability.",
          "Combining AI term extraction via OpenRouter (openai/gpt-oss-20b) with a strict human verification gate resolves vocabulary mismatches without letting models hallucinate unverified credentials:",
        ],
        figure: {
          kind: "responsible-ai-loop",
          caption: "Human-in-the-loop grounding architecture preventing hallucinated skills while aligning authentic resume evidence.",
        },
        table: {
          caption: "Table 1 — Grounded AI assistance vs unsafe fabrication",
          head: ["Task", "Safe Evidence-Grounded Use", "Unsafe Hallucination Trap"],
          rows: [
            ["Skill Normalization", "Clarify React -> React.js from real code", "Add unlearned frameworks to boost score"],
            ["Bullet Rewriting", "Structure built project latency metrics", "Invent enterprise user numbers"],
            ["Screening Drafts", "Cite verified college/GitHub repos", "Claim fake internship duration"],
            ["Submission Control", "Audit drafts & Review mode / Authorised runs", "Unchecked mass spam across poor matches"],
          ],
        },
        list: [
          "Vocabulary Mismatches: Technologies or skills you know well, but phrased differently than the posting (e.g., 'CI/CD pipeline configuration' versus 'automated GitHub Actions deploy scripts').",
          "Genuine Skill Gaps: Hard technical requirements you genuinely lack. Identifying these prevents you from wasting interview rounds and highlights exact topics for your weekend study roadmap.",
        ],
      },
      {
        heading: "3. Tailoring Resume Bullets Without Inventing Qualifications",
        body: [
          "The biggest ethical and practical trap with AI tools is hallucination—generating exaggerated claims, fake projects, or fabricated metrics. Experienced interviewers spot generic, AI-generated bullet points in seconds, and technical rounds quickly expose inflated skills.",
          "The responsible rule is strict: never let AI invent qualifications. Instead, use AI to restructure and clarify your genuine project notes. Provide raw facts: 'I built an authentication service with JWT and Redis for 5,000 active users,' and ask the AI to rephrase it into a punchy, metric-driven bullet:",
          "'Engineered stateless JWT authentication service backed by Redis token revocation, handling 5,000+ daily active users with sub-50ms verification latency.'",
          "The technical facts remain 100% yours; the AI simply optimizes readability, conciseness, and ATS-friendly phrasing.",
        ],
      },
      {
        heading: "4. Drafting Portal Answers and Screening Questions",
        body: [
          "Many application portals—especially on platforms like Internshala, Workday, and Lever—require custom screening responses: 'Why are you the right fit for this role?' or 'Describe a technical challenge you recently overcame.' Writing unique, thoughtful answers for twenty portals a week is exhausting.",
          "By grounding your AI assistant in your verified resume achievements and project notes (using Retrieval-Augmented Generation or structured system prompts), you can draft tailored 150-word answers in seconds. The AI pulls from your actual past repositories, coursework, and internship tasks, producing relevant, grounded responses that directly answer the prompt.",
        ],
      },
      {
        heading: "5. Limitations of AI and the Importance of Human Review",
        body: [
          "AI saves hours when grounded in structured profile facts, but blind unreviewed generation quickly produces generic buzzwords ('passionate, synergistic, cutting-edge') and technical inaccuracies.",
          "For example, models can easily confuse client-side state management with server caching or overstate your familiarity with a tool you only read about once.",
          "Even when using Authorised auto-submit on high-match Internshala runs, keep your master profile accurate and review drafts regularly so every submitted response sounds genuinely like you.",
        ],
      },
      {
        heading: "6. A Practical Workflow for Responsible AI Use",
        body: [
          "To get the highest value from AI without risking credibility, adopt this four-step loop:",
        ],
        list: [
          "Step 1 (Extract): Feed the target job description into the model to extract the top 5 core technical requirements.",
          "Step 2 (Audit): Compare your existing resume against the extracted requirements to identify legitimate overlap and terminology gaps.",
          "Step 3 (Refine): Reframe your existing, verified project bullets to clearly demonstrate those core skills using measurable action verbs.",
          "Step 4 (Personalize): Perform a human pass—remove buzzwords, ensure factual accuracy, and verify you can speak authoritatively about every bullet point in an interview.",
        ],
      },
    ],
  },
  {
    slug: "from-application-tracking-to-career-progress",
    category: "Guides",
    title: "Track Your Applications So You Know What to Do Next",
    description:
      "Set up a simple pipeline with stages, interview notes and a few metrics so you follow up on time and see what is working.",
    readingTime: "7 min read",
    publishedAt: "Oct 22, 2026",
    date: "2026-10-22",
    author: BLOG_AUTHOR.name,
    coverImage: "/blog/covers/from-application-tracking-to-career-progress.png",
    altText: "Columns of three, two and one blocks, with the last one in white",
    summary:
      "Use a lightweight pipeline, an interview log and a few numbers to decide where to spend your time next.",
    cta: { label: "Applications tracker docs", href: "/docs/applications-overview" },
    content: [
      {
        heading: "1. Designing a Useful Application-Tracking Workflow",
        body: [
          "When you submit dozens of applications across different platforms, keeping track of them in scattered browser tabs, bookmarked links, and messy email threads is a recipe for missed opportunities. You forget recruiter names, miss follow-up windows, and stumble through surprise screening calls unprepared.",
          "A modern application tracker should not be an overburdened spreadsheet that takes twenty minutes to update. It needs to be a lightweight, Kanban-style pipeline that moves opportunities through clear lifecycle stages with minimal friction.",
          "By spending just 60 seconds logging each submission, you build an asset that eliminates mental clutter and gives you an objective view of your active job pipeline.",
        ],
      },
      {
        heading: "2. Which Application Statuses and Details to Record",
        body: [
          "To gain actionable insights without creating administrative clutter, track deterministic lifecycle transitions rather than vague notes. Applivo records each application across clean terminal and active states so bottlenecks stand out immediately.",
        ],
        figure: {
          kind: "tracking-state-machine",
          caption: "End-to-end application lifecycle state transitions from queue staging through verified DOM submission and outcomes.",
        },
        table: {
          caption: "Table 1 — Core application states and next actions",
          head: ["Status State", "Trigger Condition", "Recommended Action"],
          rows: [
            ["PENDING_APPROVAL", "Waiting for your approval before it is queued", "Check the role, then approve or skip it"],
            ["QUEUED", "Staged cleanly for Chrome Companion run", "Launch Review or Authorised auto-submit batch"],
            ["APPLIED", "DOM submission confirmation verified", "Set 7-day follow-up reminder & save JD snapshot"],
            ["SKIPPED / FAILED", "Closed posting, duplicate, or DOM error", "Skip gracefully or fix missing profile detail"],
          ],
        },
        list: [
          "Core Identifiers: Company name, exact role title, platform source (Internshala, LinkedIn, referral), and submission date.",
          "Essential Context: Salary or stipend expectations, hiring location (remote, hybrid, on-site), and a copy of the original job description.",
          "Version Control: Which specific tailored resume file and portfolio link were submitted for this company.",
          "Lifecycle Stages: Applied → Screening → Technical Assessment → Live Interview → Final Round → Offer / Closed.",
        ],
      },
      {
        heading: "3. Organizing Interviews, Deadlines, and Follow-ups",
        body: [
          "Interview schedules compound quickly. When three companies request technical assessments and two schedule phone screenings in the same week, having all context centralized is the difference between calm performance and frantic scrambling.",
          "Immediately after every call or technical round, spend five minutes writing down debrief notes:",
          "These notes become invaluable prep material if you advance to subsequent rounds with the hiring manager or VP of Engineering.",
        ],
        list: [
          "What specific questions did the interviewer ask?",
          "Which technical topics or system design questions did you struggle to explain smoothly?",
          "What company-specific challenges or priorities did the engineering team mention?",
        ],
      },
      {
        heading: "4. Measuring Response Rates and Identifying Bottlenecks",
        body: [
          "The greatest benefit of tracking your search is replacing anxiety with data. Job seekers often feel discouraged and assume they are fundamentally unhireable, when in reality their funnel has one specific, fixable bottleneck.",
          "Monitor these three critical conversion rates across rolling batches of 30 applications:",
        ],
        list: [
          "Application-to-Screen Rate (Benchmark: 10%–20%): If your callback rate is below 8%, your resume formatting, ATS keyword alignment, or target role qualification requires immediate adjustment.",
          "Screen-to-Interview Rate (Benchmark: 50%–70%): If you pass initial recruiter calls but fail to land technical rounds, focus on your 2-minute elevator pitch, career narrative, and salary communication.",
          "Interview-to-Offer Rate (Benchmark: 20%–35%): If you reach final technical rounds without offers, the issue is not your resume—it is deep technical prep, live coding composure, or team-fit communication.",
        ],
      },
      {
        heading: "5. Weekly Retrospectives and Continuous Improvement",
        body: [
          "Block 30 minutes every Friday afternoon for a structured search retrospective. Look at the data objectively:",
          "Which job boards or platforms produced the highest response rates this week? Did referrals outperform direct portal submissions? What common technical questions appeared in recent screens?",
          "Use these insights to refine your strategy for the coming week. Double down on high-converting channels, prune sluggish platforms, and dedicate Saturday morning to practicing the exact algorithms or system concepts that challenged you in recent rounds.",
        ],
      },
      {
        heading: "6. Practical Application Management Checklist",
        body: [
          "Follow this operational routine to keep your job search organized and high-converting:",
        ],
        list: [
          "Log Immediately: Record every application in your dashboard within 5 minutes of submission.",
          "Store Job Text: Always copy and archive the full job description before the company unlists it.",
          "Track Versions: Label which resume variant you submitted so you never bring the wrong context to an interview.",
          "Automate Reminders: Schedule follow-up checks at 7 days post-application and 24 hours post-interview.",
          "Debrief Calls: Write 3 bullet points of interview notes within 15 minutes of hanging up.",
          "Audit Weekly: Calculate your conversion rates every Friday to fix bottlenecks before submitting your next batch.",
        ],
      },
    ],
  },
];

/** All articles, newest first. */
export const BLOG_ARTICLES: BlogArticle[] = [...BLOG_ARTICLES_UNSORTED].sort((a, b) => b.date.localeCompare(a.date));

export const BLOG_CATEGORIES = ["Product", "Engineering", "Guides", "Company"] as const;

export interface BlogUpdate {
  title: string;
  date: string;
}

/** Short product changelog shown on the blog index. */
export const BLOG_UPDATES: BlogUpdate[] = [
  { title: "Agent run demo on the homepage", date: "Dec 9, 2026" },
  { title: "Review mode & Authorised auto-submit", date: "Dec 4, 2026" },
  { title: "Light theme", date: "Nov 27, 2026" },
  { title: "Resume match reasons", date: "Nov 20, 2026" },
  { title: "Skills catalogue sync", date: "Nov 14, 2026" },
  { title: "Invoice receipts by email", date: "Nov 6, 2026" },
  { title: "Referral rewards", date: "Oct 29, 2026" },
  { title: "Profile import from GitHub", date: "Oct 21, 2026" },
  { title: "Application tracker filters", date: "Oct 12, 2026" },
];
