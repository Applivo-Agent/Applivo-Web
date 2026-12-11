"use client";

import React from "react";
import { cn } from "@/lib/utils";

// ── Realistic Vector Avatar Portraits ───────────────────────────────────────
function GaryStewartAccentAvatar() {
  return (
    <svg viewBox="0 0 48 48" className="w-full h-full rounded-full shadow-xs" fill="none">
      <circle cx="24" cy="24" r="24" fill="#e2e8f0" />
      <circle cx="24" cy="24" r="23" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="1.5" />
      {/* Torso with charcoal shirt */}
      <path d="M10 44c0-7.732 6.268-14 14-14s14 6.268 14 14" fill="#334155" />
      <path d="M20 30l4 5 4-5" fill="#f8fafc" />
      {/* Head */}
      <circle cx="24" cy="20" r="7.5" fill="#e2e8f0" />
      {/* Short styled hair */}
      <path d="M16 19c0-5 3.5-9 8-9s8 4 8 9c0 1-1 1-2 0-2-2-4-2-6-2s-4 0-6 2c-1 1-2 1-2 0z" fill="#1e293b" />
      {/* Eyes & friendly smile */}
      <circle cx="21.5" cy="19.5" r="0.8" fill="#0f172a" />
      <circle cx="26.5" cy="19.5" r="0.8" fill="#0f172a" />
      <path d="M22 23.5c1 1 3 1 4 0" stroke="#0f172a" strokeWidth="0.8" strokeLinecap="round" />
    </svg>
  );
}

function GaryStewartCurlyAvatar() {
  return (
    <svg viewBox="0 0 48 48" className="w-full h-full rounded-full shadow-xs" fill="none">
      <circle cx="24" cy="24" r="24" fill="#e2e8f0" />
      <circle cx="24" cy="24" r="23" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="1.5" />
      {/* Torso grey polo */}
      <path d="M10 44c0-7.732 6.268-14 14-14s14 6.268 14 14" fill="#475569" />
      {/* Head */}
      <circle cx="24" cy="21" r="7.5" fill="#e2e8f0" />
      {/* Curly Afro Hair */}
      <path
        d="M16 20c-1-4 1-9 5-10 2-1 6-1 8 1 3 2 4 6 3 9-1-2-3-3-5-3s-4 1-5 3c-2 0-4-1-6 0z"
        fill="#1e1b4b"
      />
      <circle cx="17" cy="18" r="2.5" fill="#1e1b4b" />
      <circle cx="31" cy="18" r="2.5" fill="#1e1b4b" />
      <circle cx="20" cy="12" r="3" fill="#1e1b4b" />
      <circle cx="27" cy="12" r="3" fill="#1e1b4b" />
      <circle cx="24" cy="11" r="3" fill="#1e1b4b" />
      {/* Eyes & smile */}
      <circle cx="21.5" cy="20.5" r="0.8" fill="#1e1b4b" />
      <circle cx="26.5" cy="20.5" r="0.8" fill="#1e1b4b" />
      <path d="M22 24.5c1 1 3 1 4 0" stroke="#1e1b4b" strokeWidth="0.8" strokeLinecap="round" />
    </svg>
  );
}

function MikeLewisAvatar() {
  return (
    <svg viewBox="0 0 48 48" className="w-full h-full rounded-full shadow-xs" fill="none">
      <circle cx="24" cy="24" r="24" fill="#f3f4f6" />
      <circle cx="24" cy="24" r="23" fill="#ffffff" stroke="#e5e7eb" strokeWidth="1.5" />
      {/* Torso with crewneck */}
      <path d="M10 44c0-7.732 6.268-14 14-14s14 6.268 14 14" fill="#e2e8f0" />
      {/* Head */}
      <circle cx="24" cy="20" r="7.5" fill="#fed7aa" />
      {/* Sleek dark hair */}
      <path d="M16 18c0-5 3.5-9 8-9s8 4 8 9c0 1-1 0-2-1-2-1-4-1-6-1s-4 0-6 1c-1 1-2 1-2 1z" fill="#0f172a" />
      {/* Eyes & smile */}
      <circle cx="21.5" cy="19.5" r="0.8" fill="#0f172a" />
      <circle cx="26.5" cy="19.5" r="0.8" fill="#0f172a" />
      <path d="M22.5 23.5c1 0.8 2 0.8 3 0" stroke="#0f172a" strokeWidth="0.8" strokeLinecap="round" />
    </svg>
  );
}

function StevenGrowlAvatar() {
  return (
    <svg viewBox="0 0 48 48" className="w-full h-full rounded-full shadow-xs" fill="none">
      <circle cx="24" cy="24" r="24" fill="#e2e8f0" />
      <circle cx="24" cy="24" r="23" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="1.5" />
      {/* Torso with charcoal tee */}
      <path d="M10 44c0-7.732 6.268-14 14-14s14 6.268 14 14" fill="#475569" />
      {/* Head */}
      <circle cx="24" cy="20" r="7.5" fill="#e2e8f0" />
      {/* Dark hair */}
      <path d="M16 19c0-5 3.5-9 8-9s8 4 8 9c0 1-1 1-2 0-2-2-4-2-6-2s-4 0-6 2c-1 1-2 1-2 0z" fill="#1e293b" />
      {/* Eyes & smile */}
      <circle cx="21.5" cy="19.5" r="0.8" fill="#0f172a" />
      <circle cx="26.5" cy="19.5" r="0.8" fill="#0f172a" />
      <path d="M22 23.5c1 1 3 1 4 0" stroke="#0f172a" strokeWidth="0.8" strokeLinecap="round" />
    </svg>
  );
}

function UserDocumentAvatar() {
  return (
    <svg viewBox="0 0 48 48" className="w-full h-full rounded-full shadow-xs" fill="none">
      <circle cx="24" cy="24" r="24" fill="#e0e7ff" />
      <circle cx="24" cy="24" r="23" fill="#eef2ff" stroke="#c7d2fe" strokeWidth="1.5" />
      <path d="M10 44c0-7.732 6.268-14 14-14s14 6.268 14 14" fill="#4338ca" />
      <circle cx="24" cy="20" r="7.5" fill="#e2e8f0" />
      <path d="M16 18c0-5 3.5-9 8-9s8 4 8 9c-2 0-4 1-8 0z" fill="#1e1b4b" />
      <circle cx="21.5" cy="19.5" r="0.8" fill="#1e1b4b" />
      <circle cx="26.5" cy="19.5" r="0.8" fill="#1e1b4b" />
      <path d="M22 23.5c1 1 3 1 4 0" stroke="#1e1b4b" strokeWidth="0.8" strokeLinecap="round" />
    </svg>
  );
}

export function TemplateCreatorAvatar({ name }: { name?: string }) {
  const n = (name || "").toLowerCase();
  let bg = "bg-[#dbeafe] text-[#1d4ed8]";
  let letter = name ? name[0].toUpperCase() : "A";
  if (n.includes("thomas")) {
    bg = "bg-[#e2e8f0] text-[#334155]";
  } else if (n.includes("mark")) {
    bg = "bg-[#e2e8f0] text-[#1e293b]";
  } else if (n.includes("alex")) {
    bg = "bg-[#e0e7ff] text-[#4338ca]";
  } else if (n.includes("jerry")) {
    bg = "bg-[#f1f5f9] text-[#475569]";
  }

  return (
    <div
      className={cn(
        "w-3.5 h-3.5 rounded-full flex items-center justify-center font-bold text-[8px] shrink-0 overflow-hidden shadow-2xs",
        bg
      )}
    >
      {letter}
    </div>
  );
}

// ── Main Canvas Component ───────────────────────────────────────────────────
interface TemplatePreviewCanvasProps {
  templateKey?: string;
  className?: string;
  isLocked?: boolean;
  userResumeData?: {
    name?: string;
    title?: string;
  };
}

export function TemplatePreviewCanvas({
  templateKey,
  className,
  isLocked,
  userResumeData,
}: TemplatePreviewCanvasProps) {
  const key = (templateKey || "default").toLowerCase();

  return (
    <div
      className={cn(
        // A paper preview looks the same in both themes: theme-dark-scope keeps text-white/bg-white at their real values.
        "theme-dark-scope relative w-full h-full bg-[#ffffff] overflow-hidden select-none flex flex-col text-[#0f172a]",
        isLocked && "grayscale opacity-50",
        className
      )}
    >
      {/* ── 1. Bold Accent Resume (Gary Stewart with Charcoal Left Column) ── */}
      {key.includes("bold") || key === "default" ? (
        <div className="flex h-full w-full bg-[#ffffff] text-[#0f172a]">
          {/* Left Charcoal Sidebar */}
          <div className="w-[30%] bg-[#1e293b] p-2 text-[#ffffff] flex flex-col gap-1.5 shrink-0 shadow-xs">
            <div className="w-5 h-5 rounded-full mx-auto overflow-hidden ring-1 ring-white/40 shadow-2xs">
              <GaryStewartAccentAvatar />
            </div>
            <div className="text-center pt-0.5">
              <span className="text-[6px] font-bold uppercase tracking-wider block text-white/95">
                Profile
              </span>
              <div className="mt-0.5 space-y-0.5">
                <div className="h-[2px] w-full bg-white/70 rounded-full" />
                <div className="h-[2px] w-4/5 bg-white/70 rounded-full mx-auto" />
                <div className="h-[2px] w-3/4 bg-white/70 rounded-full mx-auto" />
              </div>
            </div>
            <div className="mt-auto space-y-0.5">
              <span className="text-[5.5px] font-bold uppercase tracking-wider block text-white/90">
                Contact
              </span>
              <div className="h-[2px] w-full bg-white/60 rounded-full" />
              <div className="h-[2px] w-4/5 bg-white/60 rounded-full" />
            </div>
          </div>

          {/* Right Main Body */}
          <div className="flex-1 p-2 flex flex-col gap-1 overflow-hidden bg-[#ffffff]">
            <div>
              <div className="font-bold text-[9.5px] text-[#0f172a] tracking-tight leading-none">
                Gary Stewart
              </div>
              <div className="text-[6px] text-[#64748b] font-medium mt-0.5">
                Marketing Manager
              </div>
            </div>

            <div className="pt-0.5 border-t border-[#f1f5f9]">
              <div className="text-[6px] font-bold uppercase text-[#1e293b] tracking-wider">
                Profile
              </div>
              <div className="mt-0.5 space-y-0.5">
                <div className="h-[2px] w-full bg-[#e2e8f0] rounded-full" />
                <div className="h-[2px] w-[92%] bg-[#e2e8f0] rounded-full" />
                <div className="h-[2px] w-[75%] bg-[#e2e8f0] rounded-full" />
              </div>
            </div>

            <div className="pt-0.5 border-t border-[#f1f5f9]">
              <div className="text-[6px] font-bold uppercase text-[#1e293b] tracking-wider">
                Work Experience
              </div>
              <div className="mt-0.5 space-y-0.5">
                <div className="flex items-center justify-between">
                  <span className="text-[5.5px] font-semibold text-[#334155]">Creative Studio Lead</span>
                  <span className="text-[5px] text-[#94a3b8]">2021 - Present</span>
                </div>
                <div className="h-[2px] w-[88%] bg-[#e2e8f0] rounded-full" />
                <div className="h-[2px] w-[95%] bg-[#e2e8f0] rounded-full" />
              </div>
            </div>
          </div>
        </div>
      ) : key.includes("classic") || key.includes("professional") ? (
        // ── 2. Classic Professional CV (Two Column Corporate) ──
        <div className="p-2.5 flex flex-col h-full bg-[#ffffff] text-[#0f172a] gap-1.5">
          {/* Header */}
          <div className="flex items-start justify-between pb-1 border-b border-[#e2e8f0]">
            <div>
              <div className="font-bold text-[10px] text-[#0f172a] tracking-tight leading-none">
                Gary Stewart
              </div>
              <div className="text-[6.5px] text-[#64748b] font-medium mt-0.5">
                Marketing Manager
              </div>
            </div>
            <div className="text-right text-[5.5px] text-[#94a3b8] leading-tight space-y-0.5">
              <div>+1 (555) 234-5678</div>
              <div>gary@stewart.com</div>
              <div>Toronto, Canada</div>
            </div>
          </div>

          {/* Two balanced columns */}
          <div className="grid grid-cols-2 gap-2 flex-1 pt-0.5 bg-[#ffffff]">
            <div className="space-y-1 pr-1 border-r border-[#f1f5f9]">
              <div>
                <div className="text-[6px] font-bold uppercase text-[#1e293b] tracking-wider">
                  Education
                </div>
                <div className="text-[5.5px] font-semibold text-[#334155] mt-0.5">2016 - 2020</div>
                <div className="text-[5.5px] text-[#64748b]">University of Toronto</div>
                <div className="h-[2px] w-4/5 bg-[#e2e8f0] rounded-full mt-0.5" />
              </div>
              <div>
                <div className="text-[6px] font-bold uppercase text-[#1e293b] tracking-wider">
                  Skills
                </div>
                <div className="h-[2px] w-full bg-[#e2e8f0] rounded-full mt-0.5" />
                <div className="h-[2px] w-3/4 bg-[#e2e8f0] rounded-full mt-0.5" />
              </div>
            </div>

            <div className="space-y-1">
              <div>
                <div className="text-[6px] font-bold uppercase text-[#1e293b] tracking-wider">
                  Career Objective
                </div>
                <div className="h-[2.5px] w-full bg-[#e2e8f0] rounded-full mt-0.5" />
                <div className="h-[2.5px] w-5/6 bg-[#e2e8f0] rounded-full mt-0.5" />
              </div>
              <div>
                <div className="text-[6px] font-bold uppercase text-[#1e293b] tracking-wider">
                  Experience
                </div>
                <div className="h-[2.5px] w-full bg-[#e2e8f0] rounded-full mt-0.5" />
                <div className="h-[2.5px] w-4/5 bg-[#e2e8f0] rounded-full mt-0.5" />
              </div>
            </div>
          </div>
        </div>
      ) : key.includes("modern") || key.includes("puneet") ? (
        // ── 3. Modern Personal Profile (Curly Hair Avatar + Big Gary Stewart + Dot) ──
        <div className="flex h-full w-full bg-[#ffffff] text-[#0f172a]">
          {/* Left subtle sidebar */}
          <div className="w-[28%] bg-[#f8fafc] p-2 flex flex-col gap-1 border-r border-[#f1f5f9] shrink-0">
            <div className="w-6 h-6 rounded-full mx-auto overflow-hidden ring-1 ring-[#e2e8f0] shadow-2xs">
              <GaryStewartCurlyAvatar />
            </div>
            <div className="text-center mt-1">
              <span className="text-[6px] font-bold uppercase text-[#334155]">Contact</span>
              <div className="mt-0.5 space-y-0.5">
                <div className="h-[2px] w-full bg-[#e2e8f0] rounded-full" />
                <div className="h-[2px] w-4/5 bg-[#e2e8f0] rounded-full mx-auto" />
              </div>
            </div>
          </div>

          {/* Right main area */}
          <div className="flex-1 p-2.5 flex flex-col gap-1 overflow-hidden bg-[#ffffff]">
            <div>
              <div className="text-[12px] font-extrabold text-[#0f172a] tracking-tight leading-none">
                Gary{" "}
                <span className="relative inline-block">
                  Stewart
                  <span className="w-1.5 h-1.5 bg-[#0f172a] dark:bg-white rounded-full inline-block ml-0.5 -mt-1.5 align-top shadow-2xs" />
                </span>
              </div>
              <div className="text-[6px] text-[#64748b] font-medium mt-0.5">
                UX/UI Art Director
              </div>
            </div>

            <div className="pt-1 border-t border-[#f1f5f9]">
              <div className="text-[6px] font-bold uppercase text-[#1e293b]">Profile</div>
              <div className="mt-0.5 space-y-0.5">
                <div className="h-[2.5px] w-full bg-[#e2e8f0] rounded-full" />
                <div className="h-[2.5px] w-11/12 bg-[#e2e8f0] rounded-full" />
              </div>
            </div>

            <div className="pt-0.5">
              <div className="text-[6px] font-bold uppercase text-[#1e293b]">Experience</div>
              <div className="mt-0.5 space-y-0.5">
                <div className="h-[2.5px] w-full bg-[#e2e8f0] rounded-full" />
                <div className="h-[2.5px] w-4/5 bg-[#e2e8f0] rounded-full" />
              </div>
            </div>
          </div>
        </div>
      ) : key.includes("minimal") || key.includes("executive") ? (
        // ── 4. Minimal Executive Resume (Maria Pearl) ──
        <div className="p-2.5 flex flex-col h-full bg-[#ffffff] text-[#0f172a] gap-1.5">
          <div className="text-center pb-1 border-b border-[#e2e8f0]">
            <div className="font-serif font-bold text-[10.5px] text-[#0f172a] tracking-wide uppercase">
              Maria Pearl
            </div>
            <div className="text-[5.5px] text-[#64748b] font-medium mt-0.5">
              Creative Marketing Lead | Brand Strategy | Digital Growth
            </div>
            <div className="text-[5px] text-[#94a3b8] mt-0.5">
              +1 (555) 890-1234 · maria@pearl.com · Austin, TX
            </div>
          </div>

          <div className="space-y-1 flex-1 pt-0.5 bg-[#ffffff]">
            <div>
              <div className="text-[6px] font-bold uppercase tracking-wider text-[#1e293b]">
                Professional Summary
              </div>
              <div className="mt-0.5 space-y-0.5">
                <div className="h-[2.5px] w-full bg-[#e2e8f0] rounded-full" />
                <div className="h-[2.5px] w-11/12 bg-[#e2e8f0] rounded-full" />
              </div>
            </div>
            <div className="pt-1 border-t border-[#f1f5f9]">
              <div className="text-[6px] font-bold uppercase tracking-wider text-[#1e293b]">
                Working Experience
              </div>
              <div className="mt-0.5 space-y-0.5">
                <div className="h-[2.5px] w-full bg-[#e2e8f0] rounded-full" />
                <div className="h-[2.5px] w-4/5 bg-[#e2e8f0] rounded-full" />
              </div>
            </div>
          </div>
        </div>
      ) : key.includes("starter") || key.includes("iiit") || key.includes("clean") ? (
        // ── 5. Clean Starter Resume (Gabriella Karl) ──
        <div className="p-2.5 flex flex-col h-full bg-[#ffffff] text-[#0f172a] gap-1">
          <div className="pb-1 border-b border-[#e2e8f0]">
            <div className="font-bold text-[10.5px] text-[#0f172a] tracking-tight">
              Gabriella Karl
            </div>
            <div className="text-[5.5px] text-[#64748b] font-medium mt-0.5">
              Creative Marketing Lead | Brand Strategy | Digital Growth
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 flex-1 pt-1 bg-[#ffffff]">
            <div className="space-y-1">
              <div className="text-[6px] font-bold uppercase text-[#1e293b] tracking-wider">
                Professional Summary
              </div>
              <div className="h-[2.5px] w-full bg-[#e2e8f0] rounded-full" />
              <div className="h-[2.5px] w-4/5 bg-[#e2e8f0] rounded-full" />
              <div className="h-[2.5px] w-5/6 bg-[#e2e8f0] rounded-full" />
            </div>
            <div className="space-y-1">
              <div className="text-[6px] font-bold uppercase text-[#1e293b] tracking-wider">
                Education
              </div>
              <div className="h-[2.5px] w-full bg-[#e2e8f0] rounded-full" />
              <div className="h-[2.5px] w-3/4 bg-[#e2e8f0] rounded-full" />
            </div>
          </div>
        </div>
      ) : key.includes("editorial") || key.includes("harshibar") ? (
        // ── 6. Editorial Style CV (Mike Lewis Editorial Serif) ──
        <div className="flex h-full w-full bg-[#ffffff] text-[#0f172a]">
          <div className="w-[28%] bg-[#f8fafc] p-2 flex flex-col gap-1 border-r border-[#f1f5f9] shrink-0">
            <div className="w-6 h-6 rounded-full mx-auto overflow-hidden ring-1 ring-[#e2e8f0] shadow-2xs">
              <MikeLewisAvatar />
            </div>
            <div className="text-center mt-1">
              <span className="text-[6px] font-bold uppercase text-[#334155]">Contact</span>
              <div className="h-[2px] w-full bg-[#e2e8f0] rounded-full mt-1" />
            </div>
          </div>

          <div className="flex-1 p-2.5 flex flex-col gap-1 overflow-hidden bg-[#ffffff]">
            <div>
              <div className="font-serif font-black text-[12.5px] uppercase tracking-tight text-[#0f172a] leading-none">
                Mike Lewis
              </div>
              <div className="text-[6px] text-[#64748b] font-medium mt-0.5">
                Lead UX & Branding Designer
              </div>
            </div>

            <div className="pt-1 border-t border-[#f1f5f9]">
              <div className="text-[6px] font-bold uppercase text-[#1e293b]">Profile</div>
              <div className="h-[2.5px] w-full bg-[#e2e8f0] rounded-full mt-0.5" />
              <div className="h-[2.5px] w-5/6 bg-[#e2e8f0] rounded-full mt-0.5" />
            </div>
            <div className="pt-0.5">
              <div className="text-[6px] font-bold uppercase text-[#1e293b]">Experience</div>
              <div className="h-[2.5px] w-full bg-[#e2e8f0] rounded-full mt-0.5" />
            </div>
          </div>
        </div>
      ) : key.includes("structured") || key.includes("mteck") ? (
        // ── 7. Structured Career Resume (Frederick Frank) ──
        <div className="p-2.5 flex flex-col h-full bg-[#ffffff] text-[#0f172a] gap-1">
          <div className="flex items-start justify-between pb-1 border-b border-[#e2e8f0]">
            <div>
              <div className="font-bold text-[10px] text-[#0f172a] leading-none">
                Frederick Frank
              </div>
              <div className="text-[6px] text-[#64748b] font-medium mt-0.5">
                Marketing Manager
              </div>
            </div>
            <div className="text-right text-[5px] text-[#94a3b8]">Contact details</div>
          </div>

          <div className="grid grid-cols-2 gap-2 flex-1 pt-1 bg-[#ffffff]">
            <div className="space-y-1 border-r border-[#f1f5f9] pr-1">
              <div className="text-[6px] font-bold uppercase text-[#1e293b]">Education</div>
              <div className="h-[2.5px] w-full bg-[#e2e8f0] rounded-full" />
              <div className="h-[2.5px] w-3/4 bg-[#e2e8f0] rounded-full" />
            </div>
            <div className="space-y-1">
              <div className="text-[6px] font-bold uppercase text-[#1e293b]">Career Objective</div>
              <div className="h-[2.5px] w-full bg-[#e2e8f0] rounded-full" />
              <div className="h-[2.5px] w-4/5 bg-[#e2e8f0] rounded-full" />
            </div>
          </div>
        </div>
      ) : key.includes("vibrant") || key.includes("academic") ? (
        // ── 8. Structured Skills Resume (Steven Growl with Charcoal Banner) ──
        <div className="flex flex-col h-full w-full bg-[#ffffff] text-[#0f172a]">
          {/* Neutral Charcoal Top Banner */}
          <div className="bg-[#334155] p-2 flex items-center gap-2 text-[#ffffff] shrink-0">
            <div className="w-5 h-5 rounded-full overflow-hidden ring-1 ring-white/50 shrink-0 shadow-2xs">
              <StevenGrowlAvatar />
            </div>
            <div>
              <div className="font-bold text-[10px] tracking-tight leading-none text-[#ffffff]">
                Steven Growl
              </div>
              <div className="text-[5.5px] text-white/80 font-medium mt-0.5">
                +1 (555) 789-0123 · steven@growl.com
              </div>
            </div>
          </div>

          {/* Body */}
          <div className="p-2.5 flex-1 flex flex-col gap-1.5 bg-[#ffffff]">
            <div>
              <div className="text-[6px] font-bold uppercase text-[#1e293b]">Professional Summary</div>
              <div className="mt-0.5 space-y-0.5">
                <div className="h-[2.5px] w-full bg-[#e2e8f0] rounded-full" />
                <div className="h-[2.5px] w-11/12 bg-[#e2e8f0] rounded-full" />
              </div>
            </div>
            <div className="pt-1 border-t border-[#f1f5f9]">
              <div className="text-[6px] font-bold uppercase text-[#1e293b]">Core Digital Partners</div>
              <div className="h-[2.5px] w-4/5 bg-[#e2e8f0] rounded-full mt-0.5" />
            </div>
          </div>
        </div>
      ) : (
        // ── 9. User Uploaded Resume Document Preview (Forma Clean Slate Document) ──
        <div className="p-2.5 flex flex-col h-full bg-[#ffffff] text-[#0f172a] gap-1.5">
          <div className="flex items-start justify-between pb-1.5 border-b border-[#e2e8f0]">
            <div className="flex items-center gap-1.5">
              <div className="w-5 h-5 rounded-full overflow-hidden shrink-0 ring-1 ring-neutral-200 dark:ring-white/10">
                <UserDocumentAvatar />
              </div>
              <div>
                <div className="font-bold text-[10px] text-[#0f172a] leading-none">
                  {userResumeData?.name || "Sudharsan S"}
                </div>
                <div className="text-[6px] text-[#64748b] font-medium mt-0.5">
                  {userResumeData?.title || "Software Engineer"}
                </div>
              </div>
            </div>
            <div className="text-[6px] text-[#94a3b8] text-right font-medium">
              <div>PDF Document</div>
            </div>
          </div>

          <div className="space-y-1 flex-1 bg-[#ffffff]">
            <div>
              <div className="text-[6px] font-bold uppercase text-[#1e293b]">Professional Summary</div>
              <div className="mt-0.5 space-y-0.5">
                <div className="h-[2.5px] w-full bg-[#e2e8f0] rounded-full" />
                <div className="h-[2.5px] w-11/12 bg-[#e2e8f0] rounded-full" />
              </div>
            </div>
            <div className="pt-1 border-t border-[#f1f5f9]">
              <div className="text-[6px] font-bold uppercase text-[#1e293b]">Experience</div>
              <div className="mt-0.5 space-y-0.5">
                <div className="h-[2.5px] w-full bg-[#e2e8f0] rounded-full" />
                <div className="h-[2.5px] w-4/5 bg-[#e2e8f0] rounded-full" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Blur Overlay Removed: Prevents Chrome compositor clipping artifacts and keeps resume typography and skeleton lines crisp */}
    </div>
  );
}
