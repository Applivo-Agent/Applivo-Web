"use client";

import React, { useRef, useEffect, useState } from "react";
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Maximize2,
  Minus,
  ArrowUp,
  Bot,
  Briefcase,
  ChevronDown,
  UserCheck,
  FileText,
  Compass,
  Copy,
  Check,
  RotateCcw,
} from "lucide-react";
import { useLumi } from "@/lib/lumi-context";
import { cn } from "@/lib/utils";
import { Markdown } from "@/components/ui/markdown";
import { toast } from "sonner";

function TypingDots() {
  return (
    <div className="flex items-center gap-1.5 py-1 px-1">
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="w-1.5 h-1.5 bg-zinc-300 rounded-full"
          animate={{ y: [0, -3.5, 0], opacity: [0.35, 1, 0.35] }}
          transition={{
            duration: 0.6,
            repeat: Infinity,
            delay: i * 0.15,
          }}
        />
      ))}
    </div>
  );
}

const LINEAR_SUGGESTION_CHIPS = [
  { label: "Improve my resume", prompt: "Review my resume bullet points and suggest 3 high-impact improvements.", persona: "resume_expert" },
  { label: "Find matching jobs", prompt: "Find top matching jobs based on my profile.", persona: "job_scout" },
  { label: "Practice interview", prompt: "Give me a technical interview question for my target role.", persona: "career_coach" },
  { label: "Analyze missing skills", prompt: "Analyze my profile and identify top missing skills.", persona: "career_coach" },
];

const PERSONAS = [
  { id: "general", label: "Skills", icon: Bot },
  { id: "career_coach", label: "Coach", icon: UserCheck },
  { id: "resume_expert", label: "Resume", icon: FileText },
  { id: "job_scout", label: "Jobs", icon: Compass },
  { id: "application_assistant", label: "Apply", icon: Briefcase },
];

export function LumiPanel() {
  const router = useRouter();
  const pathname = usePathname();
  const {
    isOpen,
    closePanel,
    isMinimized,
    minimizePanel,
    restorePanel,
    openPanel,
    messages,
    input,
    setInput,
    isTyping,
    sendMessage,
    regenerateLastMessage,
    newChat,
    credits,
    persona,
    setPersona,
    contextJob,
    setContextJob,
    currentConversationId,
    conversations,
  } = useLumi();

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [personaOpen, setPersonaOpen] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  // If on /chat, do not display floating panel
  const isChatRoute = pathname === "/chat";

  // Auto-resize composer textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(
        Math.max(textareaRef.current.scrollHeight, 38),
        100
      )}px`;
    }
  }, [input]);

  // Focus textarea when panel opens
  useEffect(() => {
    if (isOpen && !isMinimized && !isChatRoute) {
      setTimeout(() => textareaRef.current?.focus(), 150);
    }
  }, [isOpen, isMinimized, isChatRoute]);

  // Auto-scroll when messages update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, isTyping]);

  // Click outside to close persona dropdown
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

  if (isChatRoute) return null;

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim() || isTyping) return;
    sendMessage();
  };

  const handleChipClick = (chip: typeof LINEAR_SUGGESTION_CHIPS[0]) => {
    setPersona(chip.persona);
    sendMessage(chip.prompt);
  };

  const handleCopy = async (content: string, idx: number) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedIdx(idx);
      toast.success("Copied to clipboard");
      setTimeout(() => setCopiedIdx(null), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };

  const handleExpandToFullChat = () => {
    // Navigates to /chat while preserving active session, messages, and draft in LumiContext
    closePanel();
    router.push("/chat");
  };

  const activePersonaObj = PERSONAS.find((p) => p.id === persona) || PERSONAS[0];
  const PersonaIcon = activePersonaObj.icon;

  const activeConv = conversations.find((c) => c.id === currentConversationId);
  const title = activeConv?.title || (messages.length > 0 ? "Conversation" : "New chat");

  // Minimized state: sleek floating pill button at bottom right
  if (isOpen && isMinimized) {
    return (
      <div className="fixed bottom-5 right-5 z-40 animate-in fade-in slide-in-from-bottom-2 duration-200">
        <button
          type="button"
          onClick={restorePanel}
          className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[var(--app-card)] border border-[var(--app-border-strong)] shadow-xl hover:border-white/30 text-[13px] font-medium text-white transition-all group"
          aria-label="Restore Lumi Assistant"
        >
          <Image
            src="/lumi-logo.webp"
            alt="Lumi"
            width={18}
            height={18}
            className="w-4 h-4 object-contain"
          />
          <span>Lumi</span>
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse ml-0.5" />
        </button>
      </div>
    );
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.aside
          initial={{ opacity: 0, scale: 0.95, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 12 }}
          transition={{ duration: 0.18, ease: "easeOut" }}
          className="fixed bottom-5 right-5 z-40 w-[390px] sm:w-[410px] h-[570px] max-h-[75vh] max-w-[calc(100vw-32px)] bg-[var(--app-card)] border border-[var(--app-border-strong)] rounded-2xl shadow-[-8px_16px_40px_rgba(0,0,0,0.45)] flex flex-col overflow-hidden select-none"
          aria-label="Lumi Floating Assistant"
        >
          {/* Header */}
          <div className="h-11 border-b border-[var(--app-border-strong)] px-3 flex items-center justify-between shrink-0 bg-[var(--app-card)]">
            {/* Left: Lumi icon & title */}
            <div className="flex items-center gap-2 min-w-0">
              <Image
                src="/lumi-logo.webp"
                alt="Lumi"
                width={22}
                height={22}
                className="w-5 h-5 object-contain shrink-0"
                priority
              />
              <span className="text-[13px] font-medium text-white tracking-tight truncate">
                {title}
              </span>
            </div>

            {/* Right: Controls (Minimize, Expand, Close) */}
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={minimizePanel}
                title="Minimize"
                aria-label="Minimize assistant"
                className="h-6 w-6 rounded-md hover:bg-[var(--app-nested)] text-zinc-400 hover:text-white flex items-center justify-center transition-colors"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={handleExpandToFullChat}
                title="Expand to full chat"
                aria-label="Expand to full chat page"
                className="h-6 w-6 rounded-md hover:bg-[var(--app-nested)] text-zinc-400 hover:text-white flex items-center justify-center transition-colors"
              >
                <Maximize2 className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={closePanel}
                title="Close"
                aria-label="Close assistant"
                className="h-6 w-6 rounded-md hover:bg-[var(--app-nested)] text-zinc-400 hover:text-white flex items-center justify-center transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Context Job Banner if present */}
          {contextJob && (
            <div className="px-3 py-1.5 bg-[var(--app-nested)] border-b border-[var(--app-border-strong)] flex items-center justify-between text-[11px] text-zinc-300">
              <div className="flex items-center gap-1.5 truncate">
                <Briefcase className="w-3 h-3 text-zinc-400 shrink-0" />
                <span className="truncate">
                  Focus: <strong className="text-white">{contextJob.title}</strong> ({contextJob.company})
                </span>
              </div>
              <button
                type="button"
                onClick={() => setContextJob(null)}
                className="p-0.5 text-zinc-400 hover:text-white"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          )}

          {/* Body: Messages or Linear-style Welcome */}
          <div
            ref={scrollContainerRef}
            className="flex-1 min-h-0 overflow-y-auto p-3.5 space-y-3 w-full select-text"
          >
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center px-2 py-4">
                <div className="mb-3.5 flex items-center justify-center">
                  <Image
                    src="/lumi-logo.webp"
                    alt="Lumi"
                    width={48}
                    height={48}
                    className="w-12 h-12 object-contain"
                  />
                </div>
                <h3 className="text-[14px] font-semibold text-white mb-1">
                  Welcome to Lumi
                </h3>
                <p className="text-[12px] text-zinc-400 max-w-[240px] mb-6 leading-relaxed">
                  Ask anything or tell Lumi what you need for your career search
                </p>

                {/* Linear-style Suggestion Chips */}
                <div className="flex flex-wrap items-center justify-center gap-1.5 max-w-[280px]">
                  {LINEAR_SUGGESTION_CHIPS.map((chip) => (
                    <button
                      key={chip.label}
                      type="button"
                      onClick={() => handleChipClick(chip)}
                      className="px-2.5 py-1 rounded-full bg-[var(--app-nested)] hover:bg-white/[0.08] border border-[var(--app-border-strong)] hover:border-white/20 text-[11.5px] text-zinc-300 hover:text-white transition-all text-center"
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((m, idx) => {
                const isUser = m.role === "user";
                const isLastAssistant =
                  !isUser &&
                  idx === messages.map((x) => x.role).lastIndexOf("assistant");

                if (isUser) {
                  return (
                    <div key={idx} className="flex justify-end">
                      <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-[var(--app-nested)] border border-[var(--app-border-strong)] px-3 py-2 text-[12.5px] leading-relaxed text-white whitespace-pre-wrap break-words">
                        {m.content}
                      </div>
                    </div>
                  );
                }

                return (
                  <div key={idx} className="flex gap-2.5 items-start">
                    <Image
                      src="/lumi-logo.webp"
                      alt="Lumi"
                      width={22}
                      height={22}
                      className="w-5 h-5 object-contain shrink-0 mt-0.5"
                    />
                    <div className="flex-1 min-w-0 max-w-[92%]">
                      {m.actionsTaken && m.actionsTaken.length > 0 && (
                        <div className="flex flex-wrap gap-1 mb-1">
                          {m.actionsTaken.map((act, aIdx) => (
                            <span
                              key={aIdx}
                              className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-[var(--app-nested)] border border-[var(--app-border-strong)] text-zinc-300"
                            >
                              {act}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="rounded-xl bg-[var(--app-nested)]/50 border border-[var(--app-border-strong)]/80 p-2.5 text-[12.5px] leading-relaxed text-zinc-200 break-words">
                        {m.content === "..." ? (
                          <TypingDots />
                        ) : (
                          <Markdown text={m.content} />
                        )}
                      </div>

                      {m.content !== "..." && !m.isError && (
                        <div className="flex items-center gap-2 mt-1 text-[10.5px] text-zinc-400">
                          <button
                            type="button"
                            onClick={() => handleCopy(m.content, idx)}
                            className="inline-flex items-center gap-1 hover:text-white transition-colors"
                          >
                            {copiedIdx === idx ? (
                              <>
                                <Check className="w-3 h-3 text-emerald-400" />
                                <span className="text-emerald-400">Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                          {isLastAssistant && (
                            <button
                              type="button"
                              onClick={regenerateLastMessage}
                              disabled={isTyping}
                              className="inline-flex items-center gap-1 hover:text-white disabled:opacity-40 transition-colors"
                            >
                              <RotateCcw className="w-3 h-3" />
                              <span>Try again</span>
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Bottom Composer */}
          <div className="shrink-0 p-2.5 border-t border-[var(--app-border-strong)] bg-[var(--app-card)]">
            <form onSubmit={handleSubmit} className="relative">
              <div className="rounded-xl border border-[var(--app-border-strong)] bg-[var(--app-nested)] focus-within:border-white/30 transition-all p-2 flex flex-col gap-1.5">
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
                  placeholder="Ask anything or mention a role…"
                  rows={1}
                  className="w-full bg-transparent text-[12.5px] text-white placeholder-zinc-500 focus:outline-none resize-none min-h-[36px] max-h-[90px] leading-[1.4] px-1"
                />

                {/* Inner Toolbar */}
                <div className="flex items-center justify-between pt-0.5">
                  {/* Persona Selector (Linear-style Skills pill) */}
                  <div className="relative" ref={dropdownRef}>
                    <button
                      type="button"
                      onClick={() => setPersonaOpen(!personaOpen)}
                      className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-[var(--app-card)] border border-[var(--app-border-strong)] text-[11px] text-zinc-300 hover:text-white transition-colors"
                    >
                      <PersonaIcon className="w-3 h-3 text-zinc-400" />
                      <span>{activePersonaObj.label}</span>
                      <ChevronDown className="w-2.5 h-2.5 text-zinc-500" />
                    </button>

                    {personaOpen && (
                      <div className="absolute left-0 bottom-full mb-1 w-40 bg-[var(--app-card)] border border-[var(--app-border-strong)] rounded-lg shadow-xl py-1 z-30 space-y-0.5 text-[11px]">
                        {PERSONAS.map((p) => {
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
                                "w-full flex items-center gap-2 px-2.5 py-1.5 text-left transition-colors",
                                p.id === persona
                                  ? "bg-[var(--app-nested)] text-white font-medium"
                                  : "text-zinc-300 hover:text-white hover:bg-white/[0.04]"
                              )}
                            >
                              <Icon className="w-3 h-3 text-zinc-400" />
                              <span>{p.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Send Button */}
                  <button
                    type="submit"
                    disabled={!input.trim() || isTyping}
                    className="h-6 w-6 rounded-md bg-white text-black hover:bg-zinc-200 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center transition-all shrink-0"
                    aria-label="Send message"
                  >
                    {isTyping ? (
                      <div className="w-3 h-3 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                    ) : (
                      <ArrowUp className="w-3.5 h-3.5 text-black" />
                    )}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
