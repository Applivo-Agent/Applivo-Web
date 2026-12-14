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
    billingNote: "7-day web trial · then ₹199/month for Chrome runs",
    isPopular: false,
    features: [
      "Up to 50 applications a day",
      "AI job matching against your resume",
      "50 messages a month with Lumi",
      "Chrome Companion automation on Internshala (paid plan)",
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
      "5x more AI job analysis than Starter",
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
      "10x more AI job analysis than Starter",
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
      { label: "Job platforms", starter: "Internshala only", pro: "Internshala, plus autofill on 7 others (in testing)", premium: "Internshala, plus autofill on 7 others (in testing)" },
      { label: "Internshala listings", starter: true, pro: true, premium: true },
      { label: "Fills applications for you", starter: true, pro: true, premium: true },
      { label: "Application tracker (Kanban & Table)", starter: true, pro: true, premium: true },
      { label: "CSV export for applications", starter: true, pro: true, premium: true },
      { label: "Priority queue processing", starter: false, pro: true, premium: true },
      { label: "Highest priority queue (top of runner)", starter: false, pro: false, premium: true },
    ],
  },
  {
    section: "AI job analysis",
    rows: [
      { label: "Analysis in one go", starter: "Standard", pro: "2.4x Starter", premium: "4.8x Starter" },
      { label: "Analysis per month", starter: "Standard", pro: "5x Starter", premium: "10x Starter" },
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
      "Starter begins with a 7-day web trial so you can upload your resume, score matching internships, draft answers, and test Lumi without being charged upfront. Save a payment method via Razorpay to start; your ₹199/month paid Starter billing begins on day 7 and unlocks live Chrome Companion application runs (up to 50/day). You can cancel anytime from Subscription before day 7.",
  },
  {
    question: "Can I upgrade or downgrade my plan at any time?",
    answer:
      "Yes. You can switch between Starter, Pro, and Premium from your dashboard on the Subscription page. Upgrades unlock Pro/Premium features (including cover letters, interviews, follow-ups, and higher daily/token limits) right away.",
  },
  {
    question: "What do the daily limit and AI job analysis mean?",
    answer:
      "The daily limit caps applications submitted per day (resets 00:00 UTC): 50 on Starter, 100 on Pro, and 150 on Premium. AI job analysis reflects your monthly and per-run token allowance for deep matching: 120k tokens/month on Starter, 600k on Pro (5x Starter), and 1.2M on Premium (10x Starter).",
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
