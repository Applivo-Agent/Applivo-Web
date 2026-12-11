"use client";

import React, { useRef, useEffect, useState } from "react";
import { ArrowDown } from "lucide-react";
import { useLumi } from "@/lib/lumi-context";
import { LumiMessageItem } from "./lumi-message-item";
import { LumiWelcomeScreen } from "./lumi-welcome-screen";

export function LumiMessageList() {
  const { messages, messagesLoading, isTyping } = useLumi();
  const bottomRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [showScrollBottom, setShowScrollBottom] = useState(false);

  const scrollToBottom = (smooth = true) => {
    bottomRef.current?.scrollIntoView({ behavior: smooth ? "smooth" : "auto" });
  };

  const handleScroll = () => {
    if (!containerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
    const distanceToBottom = scrollHeight - scrollTop - clientHeight;
    setShowScrollBottom(distanceToBottom > 150);
  };

  useEffect(() => {
    scrollToBottom(true);
  }, [messages.length, isTyping]);

  if (messagesLoading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-zinc-500 gap-2">
        <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
        <p className="text-xs">Loading conversation…</p>
      </div>
    );
  }

  if (messages.length === 0) {
    return (
      <div className="flex-1 min-h-0 overflow-y-auto flex flex-col justify-center">
        <LumiWelcomeScreen />
      </div>
    );
  }

  // Find index of the last assistant message
  let lastAssistantIdx = -1;
  for (let i = messages.length - 1; i >= 0; i--) {
    if (messages[i].role === "assistant") {
      lastAssistantIdx = i;
      break;
    }
  }

  return (
    <div className="relative flex-1 min-h-0 w-full overflow-hidden flex flex-col">
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 lg:px-8 py-6 w-full max-w-[1150px] mx-auto space-y-2"
      >
        {messages.map((msg, idx) => (
          <LumiMessageItem
            key={msg.id || idx}
            message={msg}
            isLastAssistant={idx === lastAssistantIdx}
          />
        ))}
        <div ref={bottomRef} className="h-4" />
      </div>

      {/* Floating Scroll to Bottom Button */}
      {showScrollBottom && (
        <button
          type="button"
          onClick={() => scrollToBottom(true)}
          className="absolute bottom-4 right-8 p-2 rounded-full bg-[var(--app-card)] border border-[var(--app-border-strong)] text-zinc-300 hover:text-white shadow-lg transition-all hover:scale-105 z-10"
          aria-label="Scroll to latest message"
        >
          <ArrowDown className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}

