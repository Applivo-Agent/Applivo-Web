import type { CoverArtKind } from "@/components/blog/CoverArt";

export interface BlogSection {
  heading: string;
  body: string[];
  list?: string[];
  /** Optional pull-quote or tip shown after the section text. */
  callout?: string;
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
  content: BlogSection[];
}

export const BLOG_ARTICLES_UNSORTED: BlogArticle[] = [
  {
    slug: "meet-the-applivo-agent",
    category: "Product",
    title: "Meet the Applivo agent: from search to submitted, with you in the loop",
    description:
      "The agent scans job boards, scores each listing against your resume, drafts screening answers and fills forms in your own browser. You approve before anything is sent.",
    readingTime: "6 min read",
    publishedAt: "Dec 8, 2026",
    date: "2026-12-08",
    author: "Applivo Team",
    featured: true,
    coverImage: "/blog/covers/c-silk-1.jpg",
    altText: "Soft silk-like particle folds lit from above",
    summary:
      "One request, four steps, and a review screen at the end. Here is what happens between typing what you want and pressing submit.",
    content: [
      {
        heading: "One request instead of forty tabs",
        body: [
          "Applying for internships usually means the same loop dozens of times: open a listing, check whether it fits, retype your details, answer the same screening questions with slightly different wording, then try to remember where you applied.",
          "The Applivo agent turns that loop into a single request. You tell it what you are looking for, and it works through the repetitive parts while you keep the decisions.",
        ],
      },
      {
        heading: "What the agent does, step by step",
        body: ["Every run follows the same four steps, and you can watch each one as it happens:"],
        list: [
          "Scan: it reads new listings from the boards you have connected and drops the ones that clearly do not match your preferences.",
          "Score: each remaining listing is compared with your resume and profile, so the strongest matches rise to the top.",
          "Draft: screening answers are written from what is already in your profile, not invented from nothing.",
          "Fill: forms are completed in your own Chrome, using the extension, so the application comes from your browser and your account.",
        ],
      },
      {
        heading: "You approve before anything is sent",
        body: [
          "With Review before submit turned on, the agent stops at the final step and shows you every application it has prepared. You can edit an answer, skip a listing or send the batch.",
          "We think this matters more than speed. An application carries your name, so you should see it before a recruiter does.",
        ],
        callout: "The agent prepares. You decide. Nothing is submitted without the review step unless you turn it off yourself.",
      },
      {
        heading: "Internshala first, helpful everywhere",
        body: [
          "On Internshala the agent can complete the full flow. On other boards such as LinkedIn, Indeed and Glassdoor it prepares everything, including tailored answers and a matched resume, and you submit with a click.",
          "Every application lands in your tracker either way, so you always know what was sent, when, and what to follow up on.",
        ],
      },
      {
        heading: "Getting started",
        body: [
          "Upload your resume, check the profile that Applivo builds from it, connect your boards and install the Chrome extension. Your first run takes a few minutes to set up and then works from the same profile every time.",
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
    author: "Applivo Engineering",
    coverImage: "/blog/covers/c-ridges-3.jpg",
    altText: "Rolling landscape of fine particle contour lines",
    summary:
      "A match score is only useful if you can trust it. We break listings and resumes into comparable parts, weigh them, and keep the explanation next to the number.",
    content: [
      {
        heading: "Why a score at all",
        body: [
          "When a board returns hundreds of listings, the hard part is not finding jobs. It is deciding which ten deserve your attention today. A score gives you a starting order, so the agent spends its effort, and you spend your review time, on the listings most likely to be worth it.",
        ],
      },
      {
        heading: "Breaking both documents into parts",
        body: [
          "A job description and a resume are written very differently, so comparing them as raw text gives poor results. We first extract structured parts from each:",
        ],
        list: [
          "Skills, normalised against a shared skills catalogue so that 'ReactJS', 'React.js' and 'React' count as the same thing.",
          "Role and level, so an internship listing is not matched as if it were a senior role.",
          "Practical constraints such as location, remote or in-office, duration and stated stipend.",
          "Evidence from your projects and experience, not only the skills section.",
        ],
      },
      {
        heading: "Weighing what matters",
        body: [
          "Required skills count for more than nice-to-haves, and a skill you have used in a project counts for more than one you have only listed. Hard constraints such as location act as filters rather than small penalties, because a perfect skills match in a city you cannot work in is still not a match.",
        ],
        callout: "A high score with the wrong location is a wasted application. Constraints filter; skills rank.",
      },
      {
        heading: "Showing the reasons",
        body: [
          "Every score comes with a short explanation: the skills that matched, the ones that were missing and any constraint that lowered it. If the reasoning looks wrong, you can see why and adjust your profile instead of guessing.",
          "This also keeps the agent honest. When it drafts an answer or tailors a resume, it works from the same matched evidence, so it highlights things you have actually done.",
        ],
      },
      {
        heading: "What we are still improving",
        body: [
          "Listings are often vague, and some boards hide key details until you open the form. We keep refining how we read incomplete listings and how we treat transferable experience, especially for students whose strongest evidence is coursework and personal projects.",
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
    author: "Applivo Engineering",
    coverImage: "/blog/covers/c-ribbon-3.jpg",
    altText: "Twisting ribbon of light particles",
    summary:
      "Applications are filled in the browser you already use, signed in as you. Here is why we chose that design and the trade-offs that come with it.",
    content: [
      {
        heading: "The easy way and the right way",
        body: [
          "The easy way to automate applications is to log in to your accounts from a remote server and click through forms there. It is also the way most likely to trip security checks, break a board's terms and put your account at risk.",
          "We took the other route. The Applivo extension runs in your own Chrome, in the session you are already signed in to, and fills forms the way you would.",
        ],
      },
      {
        heading: "How a fill works",
        body: ["When the agent reaches the fill step, the extension:"],
        list: [
          "Opens the application page in a normal tab in your browser.",
          "Reads the form fields and matches them to your profile and the answers drafted for this listing.",
          "Fills the fields and attaches the right resume version.",
          "Stops at the final step for your review when Review before submit is on.",
        ],
      },
      {
        heading: "Your passwords never leave your browser",
        body: [
          "Because the extension works inside your existing session, Applivo never asks for or stores your job board passwords. If a board asks you to sign in again or complete a check, the run pauses and you handle it yourself.",
        ],
        callout: "No stored board passwords, no remote logins. If a site asks who you are, you answer, not us.",
      },
      {
        heading: "The trade-offs",
        body: [
          "Running locally means your computer needs to be on and Chrome needs to be open for the fill step. We think that is a fair price for keeping your accounts safe, and scanning and scoring still happen in the background.",
          "Forms also change without warning. When a field cannot be matched confidently, the extension leaves it for you rather than guessing.",
        ],
      },
    ],
  },
  {
    slug: "review-before-submit",
    category: "Product",
    title: "Review before submit: why the agent waits for you",
    description:
      "Automation should save time without taking away control. A look at the review step and how to get the most out of it.",
    readingTime: "5 min read",
    publishedAt: "Nov 18, 2026",
    date: "2026-11-18",
    author: "Applivo Team",
    coverImage: "/blog/covers/c-dots-3.webp",
    altText: "Sphere made of glowing particle dots",
    summary:
      "The review step is the one place where you see every prepared application side by side. Five minutes here protects every application you send.",
    content: [
      {
        heading: "Why it is on by default",
        body: [
          "An application is a first impression, and you only make it once per listing. We would rather the agent pause and wait than send something you would have changed.",
        ],
      },
      {
        heading: "What you see in review",
        body: ["For each prepared application, the review screen shows:"],
        list: [
          "The listing, its match score and the reasons behind it.",
          "Every screening answer the agent drafted, ready to edit inline.",
          "The resume version that will be attached.",
          "A one-click option to skip the listing entirely.",
        ],
      },
      {
        heading: "A quick review routine",
        body: [
          "Read the first sentence of each answer. If it sounds generic, rewrite it with one specific detail about the company or the role. Check that the resume version suits the listing. Then send the batch.",
        ],
        callout: "A good review takes about a minute per application. That minute is where most of the quality comes from.",
      },
      {
        heading: "When to turn it off",
        body: [
          "Some people prefer the agent to submit straight away for listings above a high match score on boards they trust. That is your choice, and you can switch it back at any time from the agent's settings.",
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
    author: "Applivo Team",
    coverImage: "/blog/covers/c-ridges-1.jpg",
    altText: "Layered particle ridges fading into the dark",
    summary:
      "Recruiters read a lot of identical answers. A short, specific answer that could only have come from you stands out more than a long, polished one.",
    content: [
      {
        heading: "What recruiters are actually checking",
        body: [
          "Screening questions are usually a quick filter. The reader wants to know three things: can you do the work, will you show up for the dates and hours, and did you read the listing.",
        ],
      },
      {
        heading: "The most common questions",
        body: ["Most internship forms ask a version of these:"],
        list: [
          "Why should we hire you for this role? Name one skill the listing asks for and one place you have used it.",
          "Are you available for the full duration? Answer plainly, and mention any exam dates up front.",
          "Describe a project you are proud of. Say what you built, what tools you used and what changed because of it.",
          "Why this company? Mention one specific thing from their product, website or listing.",
        ],
      },
      {
        heading: "A simple structure",
        body: [
          "Keep answers to three or four sentences: a direct answer, one piece of evidence and one link back to the role. Short answers are easier to read and harder to get wrong.",
        ],
        callout: "Direct answer, one piece of evidence, one link to the role. Then stop.",
      },
      {
        heading: "Editing an AI draft",
        body: [
          "Applivo drafts answers from your profile, so the facts are yours, but the wording can still feel generic. When you review a draft, replace any phrase you would never say out loud, add one concrete number or name, and cut the last sentence if it only repeats the first.",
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
    author: "Applivo Team",
    coverImage: "/blog/covers/c-ribbon-1.jpg",
    altText: "Ribbon of light particles curving across the frame",
    summary:
      "One page, a clear order and evidence over adjectives. A resume that a recruiter can scan in under a minute.",
    content: [
      {
        heading: "Start with the order",
        body: [
          "For most students the order is: name and contact details, education, projects, experience, skills, then achievements. If you have relevant internship experience, move it above projects.",
        ],
      },
      {
        heading: "Projects do the heavy lifting",
        body: ["Without much work history, projects are your proof. For each one, write:"],
        list: [
          "What you built, in one line.",
          "The tools and languages you used.",
          "One result: users, performance, a grade, a prize or a link to the live project.",
        ],
      },
      {
        heading: "Skills that match the listings",
        body: [
          "List the skills you can discuss in an interview, grouped by type. Use the same names that appear in listings, because that is also what matching systems, including ours, look for.",
        ],
        callout: "If you cannot talk about a skill for two minutes, it does not belong on the resume yet.",
      },
      {
        heading: "What to leave out",
        body: [
          "Skip photos, full addresses, objective statements and long lists of soft skills. Keep fonts plain and avoid tables or columns that some application systems cannot read.",
        ],
      },
      {
        heading: "Keep one master copy",
        body: [
          "Keep a longer master resume with everything, and create shorter versions from it for different roles. Applivo can suggest which version suits each listing and tracks which one you sent.",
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
    author: "Applivo Team",
    coverImage: "/blog/covers/c-dots-2.jpg",
    altText: "Field of glowing particle dots",
    summary:
      "We built the tool we wanted while applying ourselves: one that does the repetitive work and leaves the decisions with the student.",
    content: [
      {
        heading: "The problem we kept running into",
        body: [
          "Finding an internship in India often means applying to dozens or even hundreds of listings. Most of that time goes into retyping the same details and answering the same questions, not into choosing the right roles or preparing for interviews.",
        ],
      },
      {
        heading: "What we set out to build",
        body: [
          "We wanted something that would take care of the repetitive work without sending low-quality applications in your name. That led to a few principles we still follow:",
        ],
        list: [
          "You stay in control. The agent prepares and you approve.",
          "Your accounts stay yours. We fill forms in your browser and never store board passwords.",
          "Quality over volume. Scoring decides what is worth applying to before anything is drafted.",
          "Honest answers. Drafts are built from your real profile, not invented experience.",
        ],
      },
      {
        heading: "Where we are going",
        body: [
          "We started with Internshala because it is where most students look for internships. We are adding more boards, better matching for students with little work experience and clearer tracking, so you always know what to do next.",
        ],
        callout: "The goal is not more applications. It is the right applications, sent with less effort.",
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
    author: "Applivo Team",
    coverImage: "/blog/covers/c-ridges-2.webp",
    altText: "Particle ridges stacked like a landscape",
    summary:
      "Not every listing deserves an application. A quick checklist to spot the good ones and avoid the ones that waste your time.",
    content: [
      {
        heading: "Read these four details first",
        body: ["Before the description, check the basics:"],
        list: [
          "Stipend: is it stated clearly, fixed or performance-based?",
          "Duration and start date: do they fit your semester and exams?",
          "Location: in-office, hybrid or remote, and whether relocation is expected.",
          "Responsibilities: are they specific, or a long list of everything?",
        ],
      },
      {
        heading: "Signs of a good listing",
        body: [
          "Good listings describe the actual work, name the tools you will use, mention who you will report to and say what you will learn. They usually ask for a few specific skills rather than a wish list.",
        ],
      },
      {
        heading: "Red flags worth skipping",
        body: ["Be careful with listings that:"],
        list: [
          "Ask you to pay a fee for training, registration or a certificate.",
          "Offer a stipend only after you reach sales targets.",
          "Have no company details, website or verifiable contact.",
          "Ask for personal documents such as ID numbers before any interview.",
        ],
        callout: "A genuine internship never asks you to pay to join.",
      },
      {
        heading: "Let the filters do the first pass",
        body: [
          "Set your minimum stipend, preferred locations and duration in your Applivo preferences, and the agent will skip listings that do not meet them before scoring anything.",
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
    author: "Applivo Team",
    coverImage: "/blog/covers/c-dots-1.jpg",
    altText: "Sphere of particle dots on a dark background",
    summary:
      "A short, well-timed follow-up shows interest without pressure. Here are the timings and templates we recommend.",
    content: [
      {
        heading: "When to follow up",
        body: ["A simple schedule works for most applications:"],
        list: [
          "After applying: wait about a week if you have a recruiter's contact.",
          "After an interview: send a thank-you note within 24 hours.",
          "After a promised deadline passes: wait two or three working days, then check in once.",
        ],
      },
      {
        heading: "Keep it to three sentences",
        body: [
          "Thank them, restate your interest in one line with one specific detail and ask a single clear question, such as whether there is an update on the timeline.",
        ],
        callout: "Thank you, one specific detail, one question. Anything longer rarely gets read.",
      },
      {
        heading: "What to avoid",
        body: [
          "Do not send several follow-ups in a week, attach your resume again unless asked, or ask why you have not heard back. One polite message is enough; if there is no reply, move on.",
        ],
      },
      {
        heading: "Use your tracker",
        body: [
          "Applivo records when each application was sent and its current status, so you can see which ones are due for a follow-up instead of trying to remember.",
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
    author: "Applivo Team",
    coverImage: "/blog/covers/c-silk-4.jpg",
    altText: "Silk-like particle sheet folding in soft light",
    summary:
      "Replace panic-applying with a process: fewer target roles, ranked opportunities and a weekly funnel you can measure.",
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
          "Treat job searching like a structured part-time project with defined operating hours, rather than letting it bleed into every waking hour of your day. A repeatable weekly cadence might look like:",
        ],
        list: [
          "Monday (Discovery & Curation): Scan verified sources (Internshala, LinkedIn, ATS boards). Filter and queue 15–20 high-fit opportunities into your backlog.",
          "Tuesday & Wednesday (Tailoring & Sprints): Focus exclusively on tailoring resumes, drafting portal responses, and completing 8–10 high-quality submissions per day.",
          "Thursday (Outreach & Follow-ups): Send follow-up messages for applications submitted the prior week. Engage with engineering leaders and alumni at target firms.",
          "Friday (Review & Retrospective): Log all outcomes, calculate weekly response rates, update resume templates based on recruiter feedback, and prep for upcoming technical screens.",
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
    author: "Applivo Team",
    coverImage: "/blog/covers/c-ribbon-2.jpg",
    altText: "Ribbon of light arching across the frame",
    summary:
      "How to use language models to analyse listings, spot missing keywords and draft answers responsibly, with you checking every line.",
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
          "Applicant Tracking Systems (ATS) use keyword parsing and vector embeddings to score candidate fit before a recruiter reviews the profile. If you have extensive experience building REST APIs in FastAPI, but your resume only states 'backend development,' semantic matching filters may score you lower than a candidate whose bullet points mirror the listing.",
          "An AI-powered skill-gap audit compares your full resume against the target role requirements. It highlights two critical buckets:",
        ],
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
          "AI is a powerful copilot, but a terrible autopilot. Complete reliance on unedited AI output produces distinct, easily recognized patterns: flowery adjectives ('passionate, synergistic, cutting-edge'), overly formal phrasing, and a loss of personal candidate voice.",
          "Furthermore, unedited AI output can misinterpret subtle technical nuances—such as confusing client-side state management with backend caching, or conflating synchronous queuing with streaming architectures.",
          "Every single sentence generated by an AI assistant must be reviewed, read aloud, and personally validated by you before clicking submit. If a bullet point does not sound like something you would say in a live technical interview, edit it until it does.",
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
    author: "Applivo Team",
    coverImage: "/blog/covers/c-silk-3.jpg",
    altText: "Silk-like particle waves in soft light",
    summary:
      "Use a lightweight pipeline, an interview log and a few numbers to decide where to spend your time next.",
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
          "To gain actionable insights without creating administrative burden, record only the data points that directly impact your decisions:",
        ],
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
export const BLOG_ARTICLES: BlogArticle[] = [...BLOG_ARTICLES_UNSORTED]
  .map((a) => ({
    ...a,
    coverVideo: a.coverVideo ?? (a.coverImage.startsWith("/blog/covers/") ? a.coverImage.replace(/\.(jpg|webp)$/, ".mp4") : undefined),
  }))
  .sort((a, b) => b.date.localeCompare(a.date));

export const BLOG_CATEGORIES = ["Product", "Engineering", "Guides", "Company"] as const;

export interface BlogUpdate {
  title: string;
  date: string;
}

/** Short product changelog shown on the blog index. */
export const BLOG_UPDATES: BlogUpdate[] = [
  { title: "Agent run demo on the homepage", date: "Dec 9, 2026" },
  { title: "Review before submit toggle", date: "Dec 4, 2026" },
  { title: "Light theme", date: "Nov 27, 2026" },
  { title: "Resume match reasons", date: "Nov 20, 2026" },
  { title: "Skills catalogue sync", date: "Nov 14, 2026" },
  { title: "Invoice receipts by email", date: "Nov 6, 2026" },
  { title: "Referral rewards", date: "Oct 29, 2026" },
  { title: "Profile import from GitHub", date: "Oct 21, 2026" },
  { title: "Application tracker filters", date: "Oct 12, 2026" },
];
