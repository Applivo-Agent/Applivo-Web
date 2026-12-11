"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  FileText,
  Briefcase,
  MessageSquare,
  ArrowUp,
  Clock,
  ChevronRight,
  Bot,
  UserCheck,
  Compass,
  ChevronDown,
} from "lucide-react";
import { useLumi } from "@/lib/lumi-context";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/utils";

const PROMPT_CHIPS = [
  { label: "Improve my resume", prompt: "Review my resume bullet points and suggest 3 high-impact improvements.", persona: "resume_expert" },
  { label: "Find matching jobs", prompt: "Find the top 5 high-match job opportunities in my field based on my background.", persona: "job_scout" },
  { label: "Prepare for an interview", prompt: "Simulate a challenging technical interview question for my target role.", persona: "career_coach" },
  { label: "Analyze a job description", prompt: "I'd like to analyze a job description against my profile to see if I qualify.", persona: "resume_expert" },
  { label: "Review my career profile", prompt: "Analyze my profile and identify the top skills I should learn next.", persona: "career_coach" },
];

const WELCOME_PERSONAS = [
  { id: "general", label: "Assistant", icon: Bot },
  { id: "career_coach", label: "Career Coach", icon: UserCheck },
  { id: "resume_expert", label: "Resume Expert", icon: FileText },
  { id: "job_scout", label: "Job Scout", icon: Compass },
  { id: "application_assistant", label: "Applications", icon: Briefcase },
];

interface LumiWelcomeScreenProps {
  onOpenHistory?: () => void;
}

export function LumiWelcomeScreen({ onOpenHistory }: LumiWelcomeScreenProps) {
  const { user } = useAuth();
  const {
    sendMessage,
    persona,
    setPersona,
    input,
    setInput,
    isTyping,
    conversations,
    selectConversation,
  } = useLumi();

  const [personaOpen, setPersonaOpen] = useState(false);

  const firstName = user?.full_name?.trim().split(" ")[0] || user?.email?.split("@")[0] || "there";
  const hour = new Date().getHours();
  const timeGreeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  const handleChipClick = (chip: typeof PROMPT_CHIPS[0]) => {
    setPersona(chip.persona);
    sendMessage(chip.prompt);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isTyping) return;
    sendMessage();
  };

  const activePersonaObj = WELCOME_PERSONAS.find((p) => p.id === persona) || WELCOME_PERSONAS[0];
  const PersonaIcon = activePersonaObj.icon;

  // Recent conversations (take up to 6 for the wide 3-column desktop layout)
  const recentConversations = conversations.slice(0, 6);

  return (
    <div className="w-full max-w-[1150px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 flex flex-col items-center justify-center animate-in fade-in duration-300 select-none">
      {/* Brand & Greeting */}
      <div className="flex flex-col items-center text-center mb-6">
        <div className="mb-4 flex items-center justify-center">
          <Image
            src="/lumi-logo.webp"
            alt="Lumi"
            width={56}
            height={56}
            className="w-13 h-13 sm:w-14 sm:h-14 object-contain"
            priority
          />
        </div>
        <h1 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight mb-2">
          {timeGreeting}, {firstName}
        </h1>
        <p className="text-[13.5px] sm:text-[14.5px] text-zinc-400 max-w-md">
          Your AI career assistant. What would you like to work on today?
        </p>
      </div>

      {/* Wide Center Composer (Compact initial height ~90-100px) */}
      <div className="w-full max-w-[960px] mb-4">
        <form
          onSubmit={handleSubmit}
          className="relative bg-[var(--app-card)] border border-[var(--app-border-strong)] focus-within:border-white/30 rounded-xl shadow-lg transition-all p-2.5 flex flex-col justify-between"
        >
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
            placeholder="Ask anything or describe what you want to achieve…"
            rows={1}
            className="w-full bg-transparent px-2 pt-1 pb-1 text-[14px] text-white placeholder-zinc-500 focus:outline-none resize-none min-h-[38px] max-h-[140px] leading-relaxed"
          />

          <div className="flex items-center justify-between pt-1.5 border-t border-[var(--app-border-strong)]/40 mt-1 px-0.5">
            {/* Persona Selector on Bottom-Left */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setPersonaOpen(!personaOpen)}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--app-nested)] hover:bg-white/[0.08] border border-[var(--app-border-strong)] text-[11.5px] text-zinc-300 hover:text-white transition-colors"
              >
                <PersonaIcon className="w-3.5 h-3.5 text-zinc-400" />
                <span>{activePersonaObj.label}</span>
                <ChevronDown className="w-2.5 h-2.5 text-zinc-500" />
              </button>

              {personaOpen && (
                <div className="absolute left-0 bottom-full mb-1.5 w-48 bg-[var(--app-card)] border border-[var(--app-border-strong)] rounded-xl shadow-2xl py-1 z-30 space-y-0.5 text-[11.5px]">
                  {WELCOME_PERSONAS.map((p) => {
                    const Icon = p.icon;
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
                          p.id === persona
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

            {/* Send Button on Bottom-Right */}
            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-white text-black hover:bg-zinc-200 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center transition-all shadow-sm"
              aria-label="Send prompt"
            >
              {isTyping ? (
                <div className="w-3.5 h-3.5 border-2 border-black/30 border-t-black rounded-full animate-spin" />
              ) : (
                <ArrowUp className="w-4 h-4 text-black" />
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Suggested Prompt Chips (clean minimal pills, no sparkles) */}
      <div className="flex flex-wrap items-center justify-center gap-2 max-w-[960px] mb-8">
        {PROMPT_CHIPS.map((chip) => (
          <button
            key={chip.label}
            type="button"
            onClick={() => handleChipClick(chip)}
            className="px-3 py-1.5 rounded-full bg-[var(--app-card)] border border-[var(--app-border-strong)] hover:border-white/30 hover:bg-[var(--app-nested)] text-[12px] text-zinc-300 hover:text-white transition-all shadow-sm"
          >
            {chip.label}
          </button>
        ))}
      </div>

      {/* Previous Chats Section (Wide Responsive Cards) */}
      {recentConversations.length > 0 && (
        <div className="w-full max-w-[960px] border-t border-[var(--app-border-strong)] pt-5">
          <div className="flex items-center justify-between mb-3 px-1">
            <div className="flex items-center gap-1.5 text-[12px] font-medium text-zinc-400">
              <Clock className="w-3.5 h-3.5 text-zinc-400" />
              <span>Recent conversations</span>
            </div>
            {onOpenHistory && (
              <button
                type="button"
                onClick={onOpenHistory}
                className="text-[11.5px] text-zinc-400 hover:text-white flex items-center gap-1 transition-colors"
              >
                <span>View all history</span>
                <ChevronRight className="w-3 h-3" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {recentConversations.map((conv) => (
              <button
                key={conv.id}
                type="button"
                onClick={() => selectConversation(conv.id)}
                className="p-3 rounded-xl bg-[var(--app-card)] border border-[var(--app-border-strong)] hover:border-white/20 hover:bg-[var(--app-nested)] transition-all text-left flex items-start justify-between group shadow-sm"
              >
                <div className="min-w-0 flex-1 pr-2">
                  <p className="text-[13px] font-medium text-zinc-200 group-hover:text-white truncate">
                    {conv.title || "New conversation"}
                  </p>
                  <p className="text-[11px] text-zinc-400 mt-0.5">
                    {conv.updated_at
                      ? new Date(conv.updated_at).toLocaleDateString([], {
                          month: "short",
                          day: "numeric",
                        })
                      : "Recently"}
                  </p>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-zinc-400 group-hover:text-white shrink-0 mt-0.5 transition-colors" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
