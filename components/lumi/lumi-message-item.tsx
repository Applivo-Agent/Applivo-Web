"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Copy, Check, RotateCcw, User as UserIcon, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";
import { Message, useLumi } from "@/lib/lumi-context";
import { Markdown } from "@/components/ui/markdown";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

function TypingIndicator() {
  return (
    <div className="flex items-center gap-1.5 py-1 px-1">
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="w-1.5 h-1.5 bg-zinc-300 rounded-full"
          animate={{ y: [0, -4, 0], opacity: [0.3, 1, 0.3] }}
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

interface LumiMessageItemProps {
  message: Message;
  isLastAssistant?: boolean;
}

export function LumiMessageItem({ message, isLastAssistant }: LumiMessageItemProps) {
  const { regenerateLastMessage, isTyping } = useLumi();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      toast.success("Copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };

  const isUser = message.role === "user";

  if (isUser) {
    return (
      <div className="flex justify-end mb-4 group animate-in fade-in duration-200">
        <div className="max-w-[85%] sm:max-w-[75%] flex flex-col items-end">
          <div className="px-4 py-2.5 rounded-2xl rounded-tr-sm bg-[var(--app-nested)] text-[14px] leading-[1.55] text-white whitespace-pre-wrap break-words border border-[var(--app-border-strong)] shadow-sm">
            {message.content}
          </div>
          {message.timestamp && (
            <span className="text-[10.5px] text-zinc-400 mt-1 px-1">
              {new Date(message.timestamp).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          )}
        </div>
      </div>
    );
  }

  // Assistant message
  return (
    <div className="flex gap-3.5 mb-6 group animate-in fade-in duration-200">
      {/* Lumi Avatar */}
      <div className="w-7 h-7 flex items-center justify-center shrink-0 mt-0.5">
        <Image
          src="/lumi-logo.webp"
          alt="Lumi"
          width={28}
          height={28}
          className="w-6 h-6 object-contain"
        />
      </div>

      <div className="flex-1 min-w-0">
        {/* Actions taken pills */}
        {message.actionsTaken && message.actionsTaken.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-2.5">
            {message.actionsTaken.map((action, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[var(--app-nested)] border border-[var(--app-border-strong)] text-[11px] text-zinc-300 font-mono"
              >
                {action}
              </span>
            ))}
          </div>
        )}

        {/* Content */}
        {message.content === "..." ? (
          <div className="py-1">
            <TypingIndicator />
          </div>
        ) : message.isError ? (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-[13.5px] flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-medium text-rose-200">Error</p>
              <p>{message.content}</p>
            </div>
          </div>
        ) : (
          <div className="text-[14px] leading-[1.65] text-zinc-200">
            <Markdown text={message.content} />
          </div>
        )}

        {/* Actions bar (Copy, Regenerate, Timestamp) */}
        {message.content !== "..." && !message.isError && (
          <div className="flex items-center gap-2 mt-2 pt-1 text-[11px] text-zinc-400">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md hover:bg-[var(--app-nested)] hover:text-white transition-colors"
              aria-label="Copy response"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>

            {isLastAssistant && (
              <button
                type="button"
                onClick={regenerateLastMessage}
                disabled={isTyping}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md hover:bg-[var(--app-nested)] hover:text-white disabled:opacity-40 transition-colors"
                aria-label="Try again"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Try again</span>
              </button>
            )}

            {message.timestamp && (
              <span className="text-[10.5px] text-zinc-400 ml-1">
                {new Date(message.timestamp).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

