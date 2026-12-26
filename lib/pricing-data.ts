export type PlanTier = "starter" | "pro" | "premium";

export interface PricingPlan {
  id: PlanTier;
  name: string;
  description: string;
  monthlyPrice: number; // in INR
  billingPeriod: string;
  hasTrial: boolean;
  trialDays: number;
  trialNote?: string;
  billingNote: string;
  isPopular: boolean;
  badge?: string;
  features: string[];
  notIncluded?: string[];
}

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: "starter",
    name: "Starter",
    description: "For students looking for a first internship",
    monthlyPrice: 199,
    billingPeriod: "/month",
    hasTrial: true,
    trialDays: 7,
    trialNote: "7-day free trial included",
    billingNote: "7-day free trial · then ₹199/month",
    isPopular: false,
    features: [
      "Up to 50 applications a day",
      "AI job matching against your resume",
      "600,000 AI tokens a month for job analysis (about 1,700 jobs)",
      "50 messages a month with Lumi",
      "Automatic applying on Internshala with the Chrome extension",
      "One board for every application",
    ],
    notIncluded: [
      "Priority queue processing",
      "AI cover letter & interview prep",
      "Recruiter messages inbox",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    description: "For final-year students and graduates who are applying every week",
    monthlyPrice: 399,
    billingPeriod: "/month",
    hasTrial: false,
    trialDays: 0,
    billingNote: "Billed monthly · Cancel anytime",
    isPopular: true,
    badge: "Most Popular",
    features: [
      "Up to 100 applications a day",
      "1,200,000 AI tokens a month for job analysis (about 3,500 jobs)",
      "100 messages a month with Lumi",
      "Priority queue processing",
      "AI cover letter generator",
      "Interview prep & round tracking",
      "Email monitoring & follow-ups",
      "Recruiter messages inbox",
    ],
    notIncluded: [],
  },
  {
    id: "premium",
    name: "Premium",
    description: "For a full-time search, with the highest limits",
    monthlyPrice: 599,
    billingPeriod: "/month",
    hasTrial: false,
    trialDays: 0,
    billingNote: "Billed monthly · Cancel anytime",
    isPopular: false,
    badge: "Best Value",
    features: [
      "Up to 150 applications a day",
      "1,800,000 AI tokens a month for job analysis (about 5,200 jobs)",
      "150 messages a month with Lumi",
      "Highest priority processing queue",
      "Advanced market & salary benchmarks",
      "Resume performance ranking",
      "Dedicated priority support channel",
    ],
    notIncluded: [],
  },
];

export type ComparisonCellValue = boolean | string;

export interface ComparisonRow {
  label: string;
  description?: string;
  starter: ComparisonCellValue;
  pro: ComparisonCellValue;
  premium: ComparisonCellValue;
}

export interface ComparisonSection {
  section: string;
  rows: ComparisonRow[];
}

export const COMPARISON_SECTIONS: ComparisonSection[] = [
  {
    section: "Applications & Automation",
    rows: [
      { label: "Daily application quota (submitted applications, resets 00:00 UTC)", starter: "50 / day", pro: "100 / day", premium: "150 / day" },
      { label: "Job platforms", starter: "Internshala only", pro: "Internshala, plus autofill on 7 others", premium: "Internshala, plus autofill on 7 others" },
      { label: "Internshala listings", starter: true, pro: true, premium: true },
      { label: "Fills applications for you", starter: true, pro: true, premium: true },
      { label: "Application tracker (Kanban & Table)", starter: true, pro: true, premium: true },
      { label: "CSV export for applications", starter: true, pro: true, premium: true },
      { label: "Priority queue processing", starter: false, pro: true, premium: true },
      { label: "Highest priority queue (top of runner)", starter: false, pro: false, premium: true },
    ],
  },
  {
    section: "AI tokens",
    rows: [
      { label: "AI tokens for job analysis, per month", starter: "600,000", pro: "1,200,000", premium: "1,800,000" },
      { label: "Jobs that covers, with full descriptions", starter: "about 1,700 jobs", pro: "about 3,500 jobs", premium: "about 5,200 jobs" },
      { label: "AI tokens for job analysis, per run", starter: "25,000", pro: "60,000", premium: "120,000" },
      { label: "Fair use of all AI features together, per month", starter: "8 million tokens", pro: "16 million tokens", premium: "24 million tokens" },
    ],
  },
  {
    section: "AI job analysis",
    rows: [
      { label: "JD match scoring", starter: true, pro: true, premium: true },
      { label: "Deep requirement analysis", starter: false, pro: true, premium: true },
      { label: "Skill gap analysis", starter: false, pro: true, premium: true },
      { label: "Market insights & salary benchmarks", starter: false, pro: false, premium: true },
    ],
  },
  {
    section: "Resume & Career Intelligence",
    rows: [
      { label: "Resume upload & parsing", starter: true, pro: true, premium: true },
      { label: "AI cover letter generator", starter: false, pro: true, premium: true },
      { label: "Interview tracking & round prep", starter: false, pro: true, premium: true },
      { label: "Resume performance ranking", starter: false, pro: false, premium: true },
      { label: "Interview conversion funnel", starter: false, pro: false, premium: true },
    ],
  },
  {
    section: "Notifications & Workflows",
    rows: [
      { label: "Email notifications", starter: true, pro: true, premium: true },
      { label: "Telegram notification alerts", starter: false, pro: true, premium: true },
      { label: "Email inbox monitoring (IMAP)", starter: false, pro: true, premium: true },
      { label: "7-day follow-up automation", starter: false, pro: true, premium: true },
      { label: "Recruiter messages inbox", starter: false, pro: true, premium: true },
    ],
  },
  {
    section: "AI Chat & Support",
    rows: [
      { label: "AI Chat assistant messages", starter: "50 / mo", pro: "100 / mo", premium: "150 / mo" },
      { label: "Lumi AI copilot access", starter: true, pro: true, premium: true },
      { label: "Knowledge base & documentation", starter: true, pro: true, premium: true },
      { label: "Support tier", starter: "Standard", pro: "Priority", premium: "Priority Dedicated" },
    ],
  },
];

export interface PricingFaq {
  question: string;
  answer: string;
}

export const PRICING_FAQS: PricingFaq[] = [
  {
    question: "How does the 7-day free trial work?",
    answer:
      "Starter is free for 7 days, with everything in the plan: matching, answers, Lumi, and automatic applying on Internshala through the Chrome extension (up to 50 a day). You save a card or UPI through Razorpay, which takes ₹5 to check it. On day 7 the first ₹199 is charged. Cancel on the Subscription page before then and nothing more is charged. If the payment does not go through, the extension stops.",
  },
  {
    question: "Can I upgrade or downgrade my plan at any time?",
    answer:
      "Yes. You can switch between Starter, Pro, and Premium from your dashboard on the Subscription page. Upgrades unlock Pro/Premium features (including cover letters, interviews, follow-ups, and higher daily/token limits) right away.",
  },
  {
    question: "What do the daily limit and AI job analysis mean?",
    answer:
      "The daily limit caps applications submitted per day (resets 00:00 UTC): 50 on Starter, 100 on Pro, and 150 on Premium. AI job analysis is counted in AI tokens, small pieces of text the AI reads and writes: 600,000 a month on Starter, 1,200,000 on Pro and 1,800,000 on Premium. A job with a full description takes about 350 tokens, so that is about 1,700, 3,500 and 5,200 jobs. Results that Applivo already has cost you no tokens.",
  },
  {
    question: "What is the fair use limit for all AI features?",
    answer:
      "Form answers, Lumi, job analysis, letters and resume reading share one monthly limit against misuse: 8 million AI tokens on Starter, 16 million on Pro and 24 million on Premium. We set it well above what you need to use your full daily applications, all Lumi messages and all job analysis for the whole month. Token limits start again on the 1st of each month at 00:00 UTC.",
  },
  {
    question: "What payment methods are supported?",
    answer:
      "Applivo processes recurring subscriptions securely via Razorpay using supported UPI autopay, major credit/debit cards (Visa, Mastercard, RuPay), and Net Banking options available inside Razorpay Checkout.",
  },
  {
    question: "How do I cancel my subscription?",
    answer:
      "Cancel autopay anytime with one click on the Subscription page in your dashboard. Cancellation stops the next renewal immediately while preserving your access through the end of the current billing period.",
  },
];
