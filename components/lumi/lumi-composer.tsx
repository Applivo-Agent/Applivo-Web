"use client";

import React, { useRef, useEffect, useState } from "react";
import {
  ArrowUp,
  Bot,
  UserCheck,
  FileText,
  Briefcase,
  Compass,
  X,
  ChevronDown,
} from "lucide-react";
import { useLumi } from "@/lib/lumi-context";
import { cn } from "@/lib/utils";

const PERSONAS = [
  { id: "general", label: "Assistant", icon: Bot },
  { id: "career_coach", label: "Career Coach", icon: UserCheck },
  { id: "resume_expert", label: "Resume Expert", icon: FileText },
  { id: "job_scout", label: "Job Scout", icon: Compass },
  { id: "application_assistant", label: "Applications", icon: Briefcase },
];

interface LumiComposerProps {
  placeholder?: string;
  autoFocus?: boolean;
  className?: string;
}

export function LumiComposer({
  placeholder = "Ask Lumi about jobs, resumes, interview prep, or career advice…",
  autoFocus = false,
  className,
}: LumiComposerProps) {
  const {
    input,
    setInput,
    sendMessage,
    isTyping,
    persona,
    setPersona,
    contextJob,
    setContextJob,
  } = useLumi();

  const [personaOpen, setPersonaOpen] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Auto-resize textarea smoothly
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      const scrollH = textareaRef.current.scrollHeight;
      textareaRef.current.style.height = `${Math.min(Math.max(scrollH, 38), 140)}px`;
    }
  }, [input]);

  useEffect(() => {
    if (autoFocus && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [autoFocus]);

  // Click outside to close persona menu
  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setPersonaOpen(false);
      }
    };
    if (personaOpen) {
      document.addEventListener("mousedown", handleOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleOutside);
    };
  }, [personaOpen]);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim() || isTyping) return;
    sendMessage();
  };

  const activePersonaObj = PERSONAS.find((p) => p.id === persona) || PERSONAS[0];
  const PersonaIcon = activePersonaObj.icon;

  return (
    <div className={cn("w-full max-w-[1150px] mx-auto px-4 sm:px-6 lg:px-8 pb-2 pt-1", className)}>
      {/* Context Job Banner if attached */}
      {contextJob && (
        <div className="mb-2 flex items-center justify-between px-3 py-1.5 rounded-lg bg-[var(--app-nested)] border border-[var(--app-border-strong)] text-[12px] text-zinc-300">
          <div className="flex items-center gap-2 truncate">
            <Briefcase className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
            <span className="truncate">
              Focusing on: <strong className="text-white">{contextJob.title}</strong> at{" "}
              {contextJob.company}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setContextJob(null)}
            className="p-1 text-zinc-400 hover:text-white transition-colors"
            aria-label="Remove job focus"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Main Composer Box (Compact initial height ~90-100px) */}
      <form
        onSubmit={handleSubmit}
        className="relative bg-[var(--app-card)] border border-[var(--app-border-strong)] focus-within:border-white/30 rounded-xl shadow-md transition-all p-2.5 flex flex-col justify-between"
      >
        <textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSubmit();
            }
          }}
          placeholder={placeholder}
          rows={1}
          className="w-full bg-transparent px-2 pt-1 pb-1 text-[13.5px] sm:text-[14px] text-white placeholder-zinc-500 focus:outline-none resize-none min-h-[38px] max-h-[140px] leading-[1.45]"
        />

        {/* Action Controls Toolbar inside the composer */}
        <div className="flex items-center justify-between pt-1.5 border-t border-[var(--app-border-strong)]/40 mt-1">
          {/* Persona Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setPersonaOpen(!personaOpen)}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--app-nested)] hover:bg-white/[0.08] border border-[var(--app-border-strong)] text-[11.5px] text-zinc-300 hover:text-white transition-colors"
            >
              <PersonaIcon className="w-3.5 h-3.5 text-zinc-400" />
              <span className="truncate max-w-[140px]">{activePersonaObj.label}</span>
              <ChevronDown className="w-2.5 h-2.5 text-zinc-500" />
            </button>

            {personaOpen && (
              <div className="absolute left-0 bottom-full mb-1.5 w-48 bg-[var(--app-card)] border border-[var(--app-border-strong)] rounded-xl shadow-2xl py-1 z-30 space-y-0.5 text-[11.5px]">
                {PERSONAS.map((p) => {
                  const Icon = p.icon;
                  const isSelected = p.id === persona;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setPersona(p.id);
                        setPersonaOpen(false);
                      }}
                      className={cn(
                        "w-full flex items-center gap-2 px-3 py-1.5 text-left transition-colors",
                        isSelected
                          ? "bg-[var(--app-nested)] text-white font-medium"
                          : "text-zinc-300 hover:text-white hover:bg-white/[0.04]"
                      )}
                    >
                      <Icon className="w-3.5 h-3.5 text-zinc-400" />
                      <span>{p.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Controls: Send Button */}
          <button
            type="submit"
            disabled={!input.trim() || isTyping}
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-white text-black hover:bg-zinc-200 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center transition-all shrink-0 shadow-sm"
            aria-label="Send message"
          >
            {isTyping ? (
              <div className="w-3.5 h-3.5 border-2 border-black/30 border-t-black rounded-full animate-spin" />
            ) : (
              <ArrowUp className="w-4 h-4 text-black" />
            )}
          </button>
        </div>
      </form>

      {/* Compact Disclaimer without large empty space */}
      <p className="text-[10.5px] text-zinc-500 text-center mt-1 font-normal select-none">
        Lumi can make mistakes. Please verify important application details and dates.
      </p>
    </div>
  );
}
