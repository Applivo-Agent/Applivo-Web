"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import Image from "next/image";
import {
  Compass,
  CheckCircle2,
  FileText,
  Layers,
  BarChart3,
  MapPin,
  Briefcase,
  Search,
  Calendar,
  Target,
  Bot,
  ChevronRight,
  Globe,
  Plus,
  Home,
  Inbox,
  PanelLeft,
  Folder,
  FileSearch,
  Share,
  Play,
  Pause,
  Bold,
  Italic,
  Underline,
  Link2,
  Code2,
  AlignLeft,
  Check,
  X,
  Send,
} from "lucide-react";

/* Shared look for every screen inside the mockup. Colours use the landing
   page's theme variables so the window flips cleanly between dark and light. */
const SCREEN = "flex h-full w-full bg-[var(--sx-bg-0c0c0e)] text-zinc-300 select-none overflow-hidden";

/* ─── SIDEBAR (Kilo-style: workspace switcher, search, menu, projects) ─── */

const MENU = [
  { id: "jobs", label: "Jobs", icon: Briefcase },
  { id: "assistant", label: "Assistant", icon: Bot },
  { id: "applications", label: "Applications", icon: Layers },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
];

const SAVED = [
  { label: "Frontend", sub: "Bengaluru" },
  { label: "Backend", sub: "Remote" },
  { label: "AI internships", sub: "Hybrid" },
];

function Sidebar({ active }: { active: string }) {
  return (
    <div className="hidden sm:flex w-[170px] shrink-0 flex-col gap-3 border-r border-white/[0.07] p-3 text-[11px]">
      {/* Workspace switcher */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2 min-w-0">
          <span className="flex h-5 w-5 items-center justify-center rounded-md border border-white/10 bg-white/[0.06]">
            <Image src="/logo.webp" alt="" width={13} height={13} className="object-contain" />
          </span>
          <span className="truncate font-semibold text-white">Applivo</span>
        </div>
        <PanelLeft className="h-3.5 w-3.5 text-zinc-500" />
      </div>

      {/* Search */}
      <div className="flex items-center justify-between rounded-md border border-white/[0.07] bg-white/[0.03] px-2 py-1.5 text-zinc-500">
        <span>Search...</span>
        <Search className="h-3 w-3" />
      </div>

      <div className="space-y-0.5">
        {[{ label: "Home", icon: Home }, { label: "Inbox", icon: Inbox }].map(({ label, icon: Icon }) => (
          <div key={label} className="flex items-center gap-2 rounded-md px-2 py-1.5 font-medium text-zinc-300">
            <Icon className="h-3.5 w-3.5 text-zinc-500" />
            {label}
          </div>
        ))}
      </div>

      <div className="space-y-0.5">
        <p className="px-2 pb-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-zinc-500">Menu</p>
        {MENU.map(({ id, label, icon: Icon }) => (
          <div
            key={id}
            className={`flex items-center gap-2 rounded-md px-2 py-1.5 font-medium ${
              id === active ? "bg-white/[0.07] text-white" : "text-zinc-400"
            }`}
          >
            <Icon className={`h-3.5 w-3.5 ${id === active ? "text-zinc-200" : "text-zinc-500"}`} />
            {label}
          </div>
        ))}
      </div>

      <div className="space-y-0.5">
        <p className="px-2 pb-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-zinc-500">Saved searches</p>
        <div className="flex items-center gap-2 px-2 py-1 text-zinc-400">
          <Folder className="h-3.5 w-3.5 text-zinc-500" />
          Internshala
        </div>
        {SAVED.map((s) => (
          <div key={s.label} className="flex items-center gap-2 py-1 pl-4 pr-2 text-zinc-300">
            <FileSearch className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
            <span className="truncate">
              {s.label} <span className="text-zinc-500">· {s.sub}</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* Compact icon-only sidebar for the "Track" step, like Kilo's deploy view. */
function SidebarCollapsed({ active }: { active: string }) {
  return (
    <div className="hidden sm:flex w-[46px] shrink-0 flex-col items-center gap-3.5 border-r border-white/[0.07] py-3 text-zinc-500">
      <PanelLeft className="h-3.5 w-3.5" />
      <Image src="/logo.webp" alt="" width={14} height={14} className="object-contain" />
      <Search className="h-3.5 w-3.5" />
      <Home className="h-3.5 w-3.5" />
      <Inbox className="h-3.5 w-3.5" />
      <div className="h-2" />
      {MENU.map(({ id, icon: Icon }) => (
        <span key={id} className={`rounded-md p-1 ${id === active ? "bg-white/[0.08] text-zinc-200" : ""}`}>
          <Icon className="h-3.5 w-3.5" />
        </span>
      ))}
      <div className="h-2" />
      <Folder className="h-3.5 w-3.5" />
      <FileSearch className="h-3.5 w-3.5" />
    </div>
  );
}

/* Small helpers used by the screens. */
function Crumbs({ items }: { items: string[] }) {
  return (
    <div className="mb-4 flex items-center gap-2 text-[11px] text-zinc-500">
      {items.map((it, i) => (
        <span key={it} className="flex items-center gap-2">
          {i > 0 && <ChevronRight className="h-3 w-3" />}
          <span className={i === items.length - 1 ? "text-zinc-300" : ""}>{it}</span>
        </span>
      ))}
    </div>
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.05] px-1.5 py-[1px] text-[9px] font-semibold uppercase tracking-wider text-zinc-300">
      <CheckCircle2 className="h-2.5 w-2.5" />
      {children}
    </span>
  );
}

function Chip({ logo, label, invertDark }: { logo: string; label: string; invertDark?: boolean }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-1 text-[10.5px] text-zinc-300">
      <Image
        src={logo}
        alt=""
        width={12}
        height={12}
        className={`h-3 w-3 object-contain ${invertDark ? "invert [html.light_&]:invert-0" : ""}`}
      />
      {label}
    </span>
  );
}

function PrimaryBtn({ icon: Icon, children }: { icon: typeof Play; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#2f6bff] px-3 py-1.5 text-[11px] font-semibold text-[#ffffff] shadow-[0_0_0_1px_rgba(47,107,255,0.4),0_6px_16px_-6px_rgba(47,107,255,0.7)]">
      <Icon className="h-3 w-3" />
      {children}
    </span>
  );
}

function GhostBtn({ icon: Icon, children }: { icon: typeof Play; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-[11px] font-medium text-zinc-300">
      <Icon className="h-3 w-3" />
      {children}
    </span>
  );
}

function HeaderActions() {
  return (
    <div className="flex items-center gap-2 text-zinc-500">
      <span className="hidden md:inline-flex items-center gap-1 rounded-md border border-white/[0.08] px-2 py-1 text-[10px]">
        <Share className="h-3 w-3" /> Share
      </span>
    </div>
  );
}

/* ─── STEP 1: DISCOVER ───────────────────────────────────────── */

const JOBS = [
  { title: "Full Stack Engineer Intern", company: "Razorpay", location: "Bengaluru / Remote", pay: "₹40k–50k/mo", skills: ["React", "TypeScript", "Node.js"], match: 94 },
  { title: "Frontend Developer (Junior)", company: "Zerodha", location: "Remote (India)", pay: "Full-time", skills: ["Next.js", "Tailwind CSS", "REST"], match: 88 },
  { title: "AI Software Intern", company: "Swiggy", location: "Bengaluru (Hybrid)", pay: "₹45k/mo", skills: ["Python", "FastAPI", "LLMs"], match: 83 },
  { title: "Backend Engineer (Go/Python)", company: "Meesho", location: "Bengaluru / Remote", pay: "₹50k/mo", skills: ["Golang", "PostgreSQL", "Docker"], match: 81 },
];

function DiscoverScreen() {
  return (
    <div className={SCREEN}>
      <Sidebar active="jobs" />
      <div className="flex-1 min-w-0 p-4 sm:p-5 text-xs">
        <Crumbs items={["Jobs", "Recommended feed"]} />

        <div className="mb-1.5 flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/[0.06] border border-white/10">
            <Target className="h-3 w-3 text-zinc-300" />
          </span>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">Discovery</span>
          <Badge>Active</Badge>
        </div>
        <div className="mb-3 flex items-start justify-between gap-3">
          <h4 className="text-[17px] font-semibold tracking-tight text-white">Internships matched to your resume</h4>
          <HeaderActions />
        </div>

        <div className="mb-3 flex flex-wrap items-center gap-2">
          <PrimaryBtn icon={Play}>Scan listings</PrimaryBtn>
          <GhostBtn icon={Pause}>Pause</GhostBtn>
        </div>

        <div className="mb-4 flex flex-wrap items-center gap-1.5 border-b border-white/[0.06] pb-3">
          <Chip logo="/logos/internshala-icon.png" label="Internshala" />
          <Chip logo="/logos/linkedin.svg" label="LinkedIn" />
          <Chip logo="/logos/github.svg" label="GitHub" invertDark />
          <span className="inline-flex items-center gap-1 px-1 text-[10.5px] text-zinc-500">
            <Plus className="h-3 w-3" /> Add source
          </span>
        </div>

        <p className="mb-2 text-[10.5px] text-zinc-500">4 new matches today · above 80%</p>
        <div className="space-y-2">
          {JOBS.map((job) => (
            <div key={job.title} className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2.5 [html.light_&]:border-[#e4e4e7] [html.light_&]:bg-[#ffffff]">
              <div className="min-w-0 space-y-1">
                <p className="truncate text-[12px] font-semibold text-white">{job.title}</p>
                <p className="flex flex-wrap items-center gap-x-2 text-[10.5px] text-zinc-400">
                  <span className="text-zinc-300">{job.company}</span>
                  <span className="flex items-center gap-1"><MapPin className="h-2.5 w-2.5" />{job.location}</span>
                  <span className="hidden md:inline">{job.pay}</span>
                </p>
                <div className="flex gap-1">
                  {job.skills.map((s) => (
                    <span key={s} className="rounded border border-white/[0.06] bg-white/[0.03] px-1.5 text-[9px] text-zinc-400">{s}</span>
                  ))}
                </div>
              </div>
              <span className="flex shrink-0 items-center gap-1 rounded-full border border-white/10 bg-white/[0.05] px-2 py-0.5 font-mono text-[11px] font-semibold text-white">
                <Target className="h-2.5 w-2.5 text-zinc-400" />
                {job.match}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─── STEP 2: PREPARE ────────────────────────────────────────── */

function PrepareScreen() {
  return (
    <div className={SCREEN}>
      <Sidebar active="assistant" />
      <div className="flex-1 min-w-0 p-4 sm:p-5 text-xs">
        <Crumbs items={["Assistant", "PhonePe application"]} />

        <div className="mb-1.5 flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#5f259f] text-[10px] font-bold text-[#ffffff]">P</span>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">PhonePe</span>
          <Badge>Ready</Badge>
        </div>
        <div className="mb-3 flex items-start justify-between gap-3">
          <h4 className="text-[17px] font-semibold tracking-tight text-white">Software Engineer Intern</h4>
          <HeaderActions />
        </div>

        <div className="mb-3 flex flex-wrap items-center gap-2">
          <PrimaryBtn icon={Play}>Start run</PrimaryBtn>
          <GhostBtn icon={Pause}>Stop for review</GhostBtn>
        </div>

        <div className="mb-4 flex flex-wrap items-center gap-1.5 border-b border-white/[0.06] pb-3">
          <Chip logo="/logos/internshala-icon.png" label="Internshala" />
          <span className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-1 text-[10.5px] text-zinc-300">
            <FileText className="h-3 w-3 text-zinc-400" /> Alex_Dev_2026.pdf
          </span>
          <Chip logo="/logos/github.svg" label="GitHub" invertDark />
        </div>

        {/* Answer editor */}
        <div className="mb-2 flex w-fit items-center gap-2.5 rounded-lg border border-white/[0.08] bg-[var(--sx-bg-141417)] px-2.5 py-1 text-zinc-400">
          <Bold className="h-3 w-3" /><Italic className="h-3 w-3" />
          <span className="h-3 w-px bg-white/10" />
          <Underline className="h-3 w-3" /><Link2 className="h-3 w-3" /><Code2 className="h-3 w-3" />
          <span className="h-3 w-px bg-white/10" />
          <AlignLeft className="h-3 w-3" />
          <span className="text-[10.5px] font-medium text-zinc-200">Ask Lumi</span>
        </div>
        <p className="mb-1 text-[10.5px] font-medium text-zinc-500">Why are you a good fit for this role?</p>
        <p className="mb-4 text-[11.5px] leading-[1.65] text-zinc-200">
          I have built and shipped two full-stack projects with <span className="text-[#6b9bff]">Python, SQL and REST APIs</span>, the
          three skills this role asks for. At my last internship I cut API response time by 30% by adding caching.
        </p>

        <p className="mb-1.5 text-[10.5px] text-zinc-500">Checks before the run</p>
        <ul className="space-y-1.5 text-[11px]">
          {[
            "Profile and contact fields filled",
            "Answers use only your resume facts",
            "Salary and availability answered",
            "Missing requirement: none",
          ].map((t) => (
            <li key={t} className="flex items-center gap-2 text-zinc-300">
              <Check className="h-3 w-3 text-zinc-400" />
              {t}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ─── STEP 3: TRACK (blurred board + success dialog) ─────────── */

const TRACKED = [
  { role: "Frontend Engineer Intern", company: "Cred", status: "Interview" },
  { role: "SWE (Full-Time)", company: "Groww", status: "Assessment" },
  { role: "API Platform Intern", company: "Postman", status: "Viewed" },
  { role: "Software Developer", company: "Urban Company", status: "Under review" },
  { role: "Software Development Intern", company: "Flipkart", status: "Submitted" },
];

function TrackScreen() {
  return (
    <div className={`${SCREEN} relative`}>
      <SidebarCollapsed active="applications" />
      <div className="relative flex-1 min-w-0 p-4 sm:p-5 text-xs">
        {/* Board behind the dialog */}
        <div className="pointer-events-none blur-[3px] opacity-60">
          <Crumbs items={["Applications", "Board"]} />
          <div className="mb-3 grid grid-cols-4 gap-2">
            {[["28", "Submitted"], ["14", "In review"], ["4", "Interviews"], ["86%", "Avg match"]].map(([v, l]) => (
              <div key={l} className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-2 text-center">
                <p className="text-sm font-semibold text-white">{v}</p>
                <p className="text-[9px] text-zinc-500">{l}</p>
              </div>
            ))}
          </div>
          <div className="divide-y divide-white/[0.05] rounded-lg border border-white/[0.06]">
            {TRACKED.map((t) => (
              <div key={t.role} className="flex items-center justify-between px-3 py-2">
                <div>
                  <p className="text-[11.5px] font-medium text-white">{t.role}</p>
                  <p className="text-[10px] text-zinc-500">{t.company}</p>
                </div>
                <span className="rounded-full border border-white/10 px-2 py-0.5 text-[9.5px] text-zinc-400">{t.status}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Dialog */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          className="absolute left-4 right-4 top-[42%] mx-auto max-w-[380px] -translate-y-1/2 sm:right-auto sm:left-[22%] sm:w-[360px] rounded-2xl border border-white/[0.08] bg-[var(--sx-bg-141417)] px-6 py-7 text-center shadow-[0_30px_60px_-20px_rgba(0,0,0,0.6)] [html.light_&]:border-[#e4e4e7] [html.light_&]:bg-[#ffffff] [html.light_&]:shadow-[0_24px_48px_-16px_rgba(24,24,27,0.18),0_2px_6px_rgba(24,24,27,0.06)]"
        >
          <span className="absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-white/[0.06] text-zinc-500">
            <X className="h-3 w-3" />
          </span>
          <div className="relative mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-white/10 bg-white/[0.05]">
            <Send className="h-6 w-6 text-zinc-200" />
            <span className="absolute -right-2 -top-1 rounded-full border border-white/15 bg-[var(--sx-bg-1b1b1f)] px-1.5 text-[8.5px] font-semibold text-zinc-300">
              SENT
            </span>
          </div>
          <p className="text-[15px] font-semibold text-white">Application submitted</p>
          <p className="mx-auto mt-1.5 max-w-[240px] text-[11px] leading-relaxed text-zinc-400">
            Software Engineer Intern at PhonePe is now on your board. Status updates appear here.
          </p>
          <span className="mt-4 inline-block rounded-lg border border-white/10 bg-white/[0.06] px-3 py-1.5 text-[11px] font-medium text-zinc-200">
            View board
          </span>
        </motion.div>
      </div>
    </div>
  );
}

/* ─── STEP DEFINITIONS ───────────────────────────────────────── */

const steps = [
  {
    id: 1,
    label: "Discover",
    url: "applivo.in/jobs",
    heading: "Know which listings are worth your time",
    body: "Applivo collects Internshala listings and compares each one with your resume. You see a match score, the skills you already have and the ones you are missing, so you can pick what to apply to.",
    bullets: [
      { icon: Compass, text: "Listings collected for your role and location" },
      { icon: Target, text: "Match score with matching and missing skills" },
      { icon: FileText, text: "Requirements and eligibility in one view" },
    ],
    note: "Needs a resume and an Internshala account. The preview shows sample listings.",
    mockup: <DiscoverScreen />,
  },
  {
    id: 2,
    label: "Prepare",
    url: "applivo.in/assistant",
    heading: "Get your answers ready, then choose how to run",
    body: "Applivo drafts answers to screening questions from your own profile and resume only. If you lack a requirement, the draft says so. The Companion extension then fills the Internshala form in your Chrome. You choose whether each run submits automatically or stops for your review.",
    bullets: [
      { icon: FileText, text: "One profile and resume reused everywhere" },
      { icon: Bot, text: "Answers grounded in your own facts" },
      { icon: CheckCircle2, text: "Autofill with validation; pauses on CAPTCHAs" },
    ],
    note: "Needs Chrome, the Companion extension and a paid plan. Works on Internshala today. You start each run. Sample data shown.",
    mockup: <PrepareScreen />,
  },
  {
    id: 3,
    label: "Track",
    url: "applivo.in/applications",
    heading: "See where every application stands",
    body: "Every application you send through Applivo lands on one board with its status. Check what is pending, export your history, and see how your search is going.",
    bullets: [
      { icon: Layers, text: "Board and table of all applications" },
      { icon: Calendar, text: "Follow-ups and interviews (Pro and Premium)" },
      { icon: BarChart3, text: "Progress analytics and CSV export" },
    ],
    note: "Statuses come from runs you start and updates you record. The preview shows sample data.",
    mockup: <TrackScreen />,
  },
];

/* ─── MAIN COMPONENT ─────────────────────────────────────────── */

export function HowItWorksSteps() {
  const [active, setActive] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const step = steps[active];

  useEffect(() => {
    if (isHovered) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(() => setActive((c) => (c + 1) % steps.length), 6000);
    return () => window.clearTimeout(timer);
  }, [active, isHovered]);

  return (
    <div className="relative w-full overflow-x-clip">
      <section
        className="relative mx-auto w-full max-w-[1240px] px-4 py-10 sm:px-6 lg:px-8 lg:py-16"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
          {/* ── LEFT COLUMN ── */}
          <div className="flex flex-col justify-center lg:col-span-5">
            {/* Segmented tabs with numbered circles (Kilo style) */}
            <div className="mb-7 grid w-full max-w-[400px] grid-cols-3 gap-1 rounded-xl border border-white/[0.06] bg-white/[0.03] p-1">
              {steps.map((s, i) => {
                const on = active === i;
                return (
                  <button
                    key={s.id}
                    onClick={() => setActive(i)}
                    className={`relative flex items-center justify-center gap-2 rounded-lg px-2 py-2 text-[13px] font-medium transition-colors duration-200 ${
                      on ? "text-black" : "text-zinc-500 hover:text-zinc-200"
                    }`}
                  >
                    {on && (
                      <motion.span
                        layoutId="how-tab"
                        className="absolute inset-0 rounded-lg bg-white shadow-[0_1px_2px_rgba(0,0,0,0.25)] [html.light_&]:bg-[#0a0a0a]"
                        transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      />
                    )}
                    <span
                      className={`relative z-10 flex h-[18px] w-[18px] items-center justify-center rounded-full border text-[10px] ${
                        on ? "border-black/25 [html.light_&]:border-[#ffffff66] [html.light_&]:text-[#ffffff]" : "border-current"
                      }`}
                    >
                      {s.id}
                    </span>
                    <span className={`relative z-10 ${on ? "[html.light_&]:text-[#ffffff]" : ""}`}>{s.label}</span>
                  </button>
                );
              })}
            </div>

            {/* All three texts share one grid cell, so the column is always as
                tall as the longest step and nothing moves when tabs change. */}
            <div className="grid">
              {steps.map((st, idx) => {
                const on = idx === active;
                return (
                  <motion.div
                    key={st.id}
                    aria-hidden={!on}
                    initial={false}
                    animate={{ opacity: on ? 1 : 0, y: on ? 0 : 6 }}
                    transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                    className={`[grid-area:1/1] ${on ? "" : "pointer-events-none invisible"}`}
                    style={{ visibility: on ? "visible" : "hidden" }}
                  >
                    <h3 className="mb-3 text-2xl font-semibold leading-[1.25] tracking-[-0.02em] text-white sm:text-[28px] lg:text-[30px]">
                      {st.heading}
                    </h3>
                    <p className="mb-6 max-w-[420px] text-[13px] leading-[1.6] text-zinc-400 sm:text-[13.5px]">{st.body}</p>
                    <div className="flex flex-col gap-3">
                      {st.bullets.map((b, i) => {
                        const Icon = b.icon;
                        return (
                          <div key={i} className="flex items-center gap-3 text-[14px] font-medium text-white sm:text-[14.5px]">
                            <Icon className="h-4 w-4 shrink-0 text-zinc-400" strokeWidth={1.75} />
                            <span>{b.text}</span>
                          </div>
                        );
                      })}
                    </div>
                    <p className="mt-5 max-w-[420px] text-[12.5px] leading-relaxed text-zinc-500">{st.note}</p>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* ── RIGHT COLUMN: framed browser window ── */}
          <div className="relative w-full lg:col-span-7">
            <div
              className="relative w-full overflow-hidden rounded-[22px] border border-white/[0.08] bg-[var(--sx-bg-111111)] p-2 shadow-[0_30px_70px_-25px_rgba(0,0,0,0.85)] [html.light_&]:shadow-[0_20px_50px_-25px_rgba(24,24,27,0.25)] lg:-mt-10 lg:w-[122%] lg:max-w-none lg:translate-x-4"
              style={{
                maskImage: "linear-gradient(to bottom, black 0%, black 72%, transparent 98%)",
                WebkitMaskImage: "linear-gradient(to bottom, black 0%, black 72%, transparent 98%)",
              }}
            >
              {/* Browser bar */}
              <div className="flex items-center gap-2 px-1.5 pb-2 pt-0.5">
                <div className="flex min-w-[220px] items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-[11.5px] text-zinc-400">
                  <Globe className="h-3.5 w-3.5 text-zinc-500" />
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={step.url}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.15 }}
                    >
                      https://{step.url}
                    </motion.span>
                  </AnimatePresence>
                </div>
                <span className="flex h-7 w-7 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.03] text-zinc-500">
                  <Plus className="h-3.5 w-3.5" />
                </span>
              </div>

              {/* App panel */}
              <div className="relative h-[420px] overflow-hidden rounded-[14px] border border-white/[0.07] sm:h-[470px] lg:h-[540px]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={active}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25, ease: "easeOut" }}
                    className="h-full w-full"
                  >
                    {step.mockup}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
