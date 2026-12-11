"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useInView } from "framer-motion";
import {
  ArrowRight,
  AtSign,
  Baseline,
  Bold,
  Briefcase,
  ChevronDown,
  Code2,
  FileText,
  FolderGit2,
  GraduationCap,
  Italic,
  Link2,
  List,
  Mic,
  ListOrdered,
  Plus,
  Smile,
  SquareCode,
  SquareSlash,
  ListChecks,
  Strikethrough,
  TextQuote,
  Video,
} from "lucide-react";
import { cn } from "@/lib/utils";

/* ─── Ticker: a list rendered twice that slides by half its height, so it loops without a jump ─── */
function Ticker({
  items,
  dir = "up",
  seconds = 40,
  gap = 10,
  className,
}: {
  items: React.ReactNode[];
  dir?: "up" | "down";
  seconds?: number;
  gap?: number;
  className?: string;
}) {
  return (
    <div className={cn(dir === "up" ? "ticker-up" : "ticker-down", className)} style={{ ["--ticker-dur" as string]: `${seconds}s` }}>
      {[...items, ...items].map((item, i) => (
        <div key={i} style={{ paddingBottom: gap }} aria-hidden={i >= items.length || undefined}>
          {item}
        </div>
      ))}
    </div>
  );
}

const TILE = "border border-white/[0.08] bg-[var(--sx-bg-161619)]";

/* ─── 1. Lumi (unchanged artwork) ─── */
function LumiVisual() {
  return (
    <div className="flex h-full items-center justify-center p-6">
      <motion.div
        animate={{ scale: [1, 1.015, 1] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
        className="flex w-full items-center justify-center"
      >
        <Image
          src="/lumi-feature.webp"
          alt="Lumi connects your profile, resume tailoring, answers and job fit"
          width={1024}
          height={576}
          className="h-auto w-full max-w-[340px] object-contain drop-shadow-[0_16px_36px_rgba(0,0,0,0.85)] [html.light_&]:hidden"
          priority
        />
        {/* Light theme: a redrawn light version with a transparent background (no filter tricks) */}
        <Image loading="eager"
          src="/lumi-feature-light.webp"
          alt=""
          width={1024}
          height={576}
          className="hidden h-auto w-full max-w-[340px] object-contain [html.light_&]:block"
        />
      </motion.div>
    </div>
  );
}

/* ─── 2. Resume → profile: parsed sections on the left, sources on the right, moving in opposite directions ─── */
const PROFILE_STEPS: { icon: React.ElementType; title: string; sub: string; caret?: boolean }[] = [
  { icon: FileText, title: "Resume.pdf", sub: "Parsed in a few seconds" },
  { icon: Briefcase, title: "Experience", sub: "2 roles found" },
  { icon: ListChecks, title: "Skills", sub: "24 matched", caret: true },
  { icon: FolderGit2, title: "Projects", sub: "3 imported from GitHub" },
  { icon: GraduationCap, title: "Education", sub: "B.Tech · 2026" },
  { icon: Plus, title: "Add…", sub: "" },
];
const SOURCES: { src: string; alt: string; invertLight?: boolean }[] = [
  { src: "/logos/github.svg", alt: "GitHub", invertLight: true },
  { src: "/logos/linkedin.svg", alt: "LinkedIn" },
  { src: "/logos/overleaf.svg", alt: "Overleaf" },
  { src: "/logos/google-drive.png", alt: "Google Drive" },
  { src: "/logos/internshala-icon.png", alt: "Internshala" },
  { src: "/logos/gmail.png", alt: "Gmail" },
  { src: "/logos/notion.svg", alt: "Notion", invertLight: true },
];

function ProfileVisual() {
  return (
    <div className="fade-y flex h-full items-start justify-center gap-3 overflow-hidden pt-2" aria-hidden="true">
      <Ticker
        seconds={36}
        className="w-[210px] sm:w-[230px]"
        items={PROFILE_STEPS.map((s) => (
          <div key={s.title} className={cn("flex h-[52px] items-center gap-3 rounded-[13px] px-3", TILE, "bg-[var(--sx-bg-111111)]")}>
            <span className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px]", TILE)}>
              <s.icon className="h-4 w-4 text-zinc-400" strokeWidth={1.7} />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[13px] text-white">{s.title}</span>
              {s.sub && (
                <span className="flex items-center gap-1 truncate text-[12px] text-zinc-500">
                  {s.sub}
                  {s.caret && <ChevronDown className="h-3 w-3" />}
                </span>
              )}
            </span>
          </div>
        ))}
      />
      <Ticker
        dir="down"
        seconds={30}
        className="w-[52px]"
        items={SOURCES.map((s) => (
          <div key={s.alt} className={cn("flex h-[52px] w-[52px] items-center justify-center rounded-[13px]", TILE)}>
            <Image loading="eager" src={s.src} alt="" width={28} height={28} className={cn("h-6 w-6 object-contain", s.invertLight && "[html.light_&]:invert")} />
          </div>
        ))}
      />
    </div>
  );
}

/* ─── 3. Automation: a team-chat thread with the Companion. New posts arrive one at a time; it fades at the top and right ─── */
const PEOPLE = {
  you: { initials: "SS", bg: "linear-gradient(135deg,#6d5df5,#4338ca)", name: "you" },
  ana: { initials: "AK", bg: "linear-gradient(135deg,#14b8a6,#0f766e)", name: "ananya" },
  dev: { initials: "DV", bg: "linear-gradient(135deg,#f59e0b,#b45309)", name: "dev" },
  ria: { initials: "RM", bg: "linear-gradient(135deg,#f472b6,#be185d)", name: "riya" },
} as const;
type Person = keyof typeof PEOPLE;

function Face({ who, size = 30 }: { who: Person | "bot"; size?: number }) {
  if (who === "bot") {
    return (
      <span
        className="flex shrink-0 items-center justify-center overflow-hidden rounded-[8px]"
        style={{ width: size, height: size, background: "#0b0b0d", boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.1)" }}
      >
        <Image loading="eager" src="/logo-icon.webp" alt="" width={size} height={size} className="h-[66%] w-[66%] object-contain" />
      </span>
    );
  }
  const p = PEOPLE[who];
  return (
    <span
      className="flex shrink-0 items-center justify-center rounded-[8px] font-semibold"
      style={{ width: size, height: size, background: p.bg, color: "#ffffff", fontSize: size * 0.34 }}
    >
      {p.initials}
    </span>
  );
}

type Post =
  | { kind: "ask"; who: Person; time: string; text: string; replies: number }
  | { kind: "agent"; time: string; text: React.ReactNode; run: string; where: string };

const POSTS: Post[] = [
  { kind: "ask", who: "ana", time: "10:42", text: "apply to the five best data science internships this week", replies: 4 },
  { kind: "agent", time: "10:51", text: <>Submitted <b className="font-semibold text-white">Backend Developer</b> at Oakridge on <span className="text-sky-400 [html.light_&]:text-sky-700">internshala.com</span></>, run: "Daily apply", where: "Internshala" },
  { kind: "ask", who: "dev", time: "10:58", text: "which applications are still waiting for my review?", replies: 2 },
  { kind: "ask", who: "you", time: "11:06", text: "fill the Brightpath form but don’t submit until I check it", replies: 3 },
  { kind: "agent", time: "11:14", text: <>Stopped on a CAPTCHA for <b className="font-semibold text-white">Web Developer</b> at Learnwell. It’s your turn</>, run: "Daily apply", where: "Internshala" },
  { kind: "ask", who: "ria", time: "11:20", text: "draft an answer for “Why should we hire you?” from my profile", replies: 2 },
  { kind: "agent", time: "11:27", text: <>Found <b className="font-semibold text-white">38 new internships</b> that match your profile</>, run: "Morning search", where: "Jobs" },
];

function PostRow({ p }: { p: Post }) {
  if (p.kind === "agent") {
    return (
      <div className="flex gap-3">
        <Face who="bot" />
        <div className="min-w-0">
          <p className="flex items-center gap-2 leading-tight">
            <span className="text-[13px] font-bold text-white">Applivo</span>
            <span className="rounded-[4px] bg-white/[0.08] px-1.5 py-px text-[10px] font-semibold uppercase tracking-wide text-zinc-400">Agent</span>
            <span className="text-[12px] text-zinc-500">Today at {p.time}</span>
          </p>
          <p className="mt-0.5 whitespace-nowrap text-[13px] text-zinc-300">{p.text}</p>
          <p className="mt-1.5 whitespace-nowrap text-[12px] text-zinc-500">
            Sent by the <b className="font-semibold text-sky-400 [html.light_&]:text-sky-700">{p.run}</b> run in{" "}
            <b className="font-semibold text-zinc-300">{p.where}</b>
          </p>
        </div>
      </div>
    );
  }
  return (
    <div className="flex gap-3">
      <Face who={p.who} />
      <div className="min-w-0">
        <p className="leading-tight">
          <span className="text-[13px] font-bold text-white">{PEOPLE[p.who].name}</span>
          <span className="ml-2 text-[12px] text-zinc-500">Today at {p.time}</span>
        </p>
        <p className="mt-0.5 whitespace-nowrap text-[13px] text-zinc-300">
          <span className="mr-1 rounded-[4px] bg-sky-500/15 px-1 py-px text-sky-400 [html.light_&]:text-sky-700">@Applivo</span>
          {p.text}
        </p>
        <div className="mt-1.5 flex items-center gap-1.5">
          <Face who="bot" size={20} />
          <Face who={p.who} size={20} />
          <span className="ml-1 text-[12px] font-semibold text-sky-400 [html.light_&]:text-sky-700">{p.replies} replies</span>
        </div>
      </div>
    </div>
  );
}

function AutomationVisual() {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref);
  const [n, setN] = useState(3);
  useEffect(() => {
    if (!visible) return;
    const t = setInterval(() => setN((v) => v + 1), 3200);
    return () => clearInterval(t);
  }, [visible]);
  // The last four posts, newest at the bottom, cycling through the list.
  const shown = [3, 2, 1, 0].map((k) => ({ key: n - k, post: POSTS[(((n - k) % POSTS.length) + POSTS.length) % POSTS.length] }));
  const bar = "h-4 w-px bg-white/[0.1]";
  const icon = "h-[14px] w-[14px]";

  return (
    <div ref={ref} className="relative h-full overflow-hidden" aria-hidden="true">
      <div
        className="absolute bottom-6 left-5 top-0 -right-24 flex flex-col rounded-b-[16px] border border-t-0 border-white/[0.09] bg-[var(--sx-bg-111111)] sm:left-8"
        style={{
          maskImage: "linear-gradient(to bottom, transparent 0%, #000 45%), linear-gradient(to right, #000 60%, transparent 95%)",
          WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, #000 45%), linear-gradient(to right, #000 60%, transparent 95%)",
          maskComposite: "intersect",
          WebkitMaskComposite: "source-in",
        }}
      >
        {/* Thread: bottom-aligned, older posts get pushed up and fade out */}
        <div className="flex min-h-0 flex-1 flex-col justify-end gap-4 overflow-hidden px-4 pb-4">
          <AnimatePresence initial={false} mode="popLayout">
            {shown.map(({ key, post }) => (
              <motion.div
                key={key}
                layout
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.55, ease: [0.215, 0.61, 0.355, 1] }}
              >
                <PostRow p={post} />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Composer */}
        <div className="mx-3 mb-3 shrink-0 rounded-[10px] border border-white/[0.14] bg-[var(--sx-bg-161619)]">
          <div className="flex items-center gap-3 px-3 pt-2.5 text-zinc-400">
            <Bold className={icon} strokeWidth={2.6} />
            <Italic className={icon} />
            <Strikethrough className={icon} />
            <span className={bar} />
            <Link2 className={icon} />
            <span className={bar} />
            <ListOrdered className={icon} />
            <List className={icon} />
            <span className={bar} />
            <TextQuote className={icon} />
            <Code2 className={icon} />
            <SquareCode className={icon} />
          </div>
          <div className="flex items-center px-3 py-2.5 text-[13px] text-zinc-500">Message #applications</div>
          <div className="flex items-center gap-3 px-2.5 pb-2.5 text-zinc-400">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/[0.09]">
              <Plus className="h-3.5 w-3.5" />
            </span>
            <Baseline className={icon} />
            <Smile className={icon} />
            <AtSign className={icon} />
            <span className={bar} />
            <Video className={icon} />
            <Mic className={icon} />
            <span className={bar} />
            <SquareSlash className={icon} />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── 4. Tracking: a small board whose columns drift at different speeds ─── */
const BOARD: { name: string; dir: "up" | "down"; seconds: number; cards: { co: string; role: string; when: string }[] }[] = [
  {
    name: "Applied",
    dir: "up",
    seconds: 34,
    cards: [
      { co: "Brightpath", role: "Data Science Intern", when: "2h ago" },
      { co: "Oakridge", role: "Backend Developer", when: "5h ago" },
      { co: "Kindle", role: "Campus Ambassador", when: "1d ago" },
      { co: "Acme", role: "IoT Cloud Engineer", when: "2d ago" },
    ],
  },
  {
    name: "Interview",
    dir: "down",
    seconds: 42,
    cards: [
      { co: "Northwind", role: "ML Intern", when: "Mon 11:00" },
      { co: "Harmony", role: "Embedded Audio", when: "Wed 15:30" },
      { co: "Learnwell", role: "Web Developer", when: "Fri 10:00" },
    ],
  },
  {
    name: "Offer",
    dir: "up",
    seconds: 50,
    cards: [
      { co: "Brightpath", role: "SDE Intern", when: "Reply by Dec 18" },
      { co: "Oakridge", role: "HR Intern", when: "Reply by Dec 22" },
      { co: "Acme", role: "Data Analyst", when: "Reply by Jan 4" },
    ],
  },
];

function TrackingVisual() {
  return (
    <div className="flex h-full justify-center gap-2 overflow-hidden px-5 pt-5" aria-hidden="true">
      {BOARD.map((col, i) => (
        <div key={col.name} className={cn("w-[140px] min-w-0 flex-col", i === 2 ? "hidden sm:flex" : "flex")}>
          <div className="mb-2.5 flex items-center justify-between px-1 text-[12px]">
            <span className="font-medium text-zinc-300">{col.name}</span>
            <span className="tabular-nums text-zinc-500">{col.cards.length}</span>
          </div>
          <div className="fade-y relative flex-1 overflow-hidden">
            <Ticker
              dir={col.dir}
              seconds={col.seconds}
              gap={8}
              items={col.cards.map((c) => (
                <div key={c.co + c.role} className={cn("rounded-[11px] p-2.5", TILE, "bg-[var(--sx-bg-111111)]")}>
                  <div className="flex items-center gap-2">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[var(--sx-bg-27272a)] text-[10px] font-semibold text-zinc-300">
                      {c.co[0]}
                    </span>
                    <span className="truncate text-[12px] text-zinc-400">{c.co}</span>
                  </div>
                  <p className="mt-1.5 truncate text-[12.5px] text-white">{c.role}</p>
                  <p className="mt-0.5 text-[11px] text-zinc-500">{c.when}</p>
                </div>
              ))}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

/* ─── Cell: visual on top, then title, grey description and a link ─── */
function Cell({
  visual,
  title,
  text,
  href,
  link,
  className,
}: {
  visual: React.ReactNode;
  title: string;
  text: string;
  href: string;
  link: string;
  className?: string;
}) {
  return (
    <div className={cn("flex min-w-0 flex-col overflow-hidden rounded-[20px] border border-white/[0.08] bg-[var(--sx-bg-121212)] shadow-[0_0_80px_rgba(0,0,0,0.5)] transition-colors duration-300 hover:border-white/[0.16] [html.light_&]:shadow-[0_1px_2px_rgba(24,24,27,0.04)]", className)}>
      <div className={"relative h-[230px] overflow-hidden sm:h-[250px]"}>
        {visual}
      </div>
      <div className={"border-t border-white/[0.08] px-6 pb-6 pt-5"}>
        <h3 className="text-[14.5px] font-semibold tracking-tight text-white sm:text-[15px]">{title}</h3>
        <p className="mt-1 max-w-[52ch] text-[12.5px] leading-relaxed text-zinc-400 sm:text-[13px]">{text}</p>
        <Link
          href={href}
          className="group mt-3.5 inline-flex items-center gap-1 text-[13px] font-medium text-white"
        >
          {link}
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </div>
  );
}

/* ─── Section ─── */
export function SecondaryBento() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "100px" });

  return (
    <div className="relative z-10 mx-auto max-w-[1060px] px-4 sm:px-6">
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.7, ease: [0.215, 0.61, 0.355, 1] }}
        className={cn(
          "grid gap-4 md:grid-cols-2 md:gap-5",
          !inView && "ticker-paused",
        )}
      >
        <Cell
          visual={<LumiVisual />}
          title="Lumi, your search assistant"
          text="Ask how well a role fits your resume, what a job description is really asking for, or how to prepare. Answers use your profile."
          href="/docs/lumi"
          link="Meet Lumi"
        />
        <Cell
          visual={<ProfileVisual />}
          title="Your resume becomes a profile"
          text="Upload a PDF once. Applivo turns it into a profile that drives match scores and screening answers, and pulls projects in from GitHub."
          href="/docs/resume-management"
          link="Read guide"
        />
        <Cell
          visual={<AutomationVisual />}
          title="Applications filled for you"
          text="On Internshala, the Companion extension fills forms in your own Chrome once you start a run. It waits for your review unless you let it submit."
          href="/docs/automation-overview"
          link="Read guide"
        />
        <Cell
          visual={<TrackingVisual />}
          title="Every application in one place"
          text="A board and table of your applications with statuses, analytics and CSV export. Pro and Premium add follow-ups and interview tracking."
          href="/docs/applications-overview"
          link="Read guide"
        />
      </motion.div>
    </div>
  );
}
