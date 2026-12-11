"use client";

import React from "react";
import { useLumi } from "@/lib/lumi-context";
import { LumiMessageList } from "@/components/lumi/lumi-message-list";
import { LumiComposer } from "@/components/lumi/lumi-composer";
import { LumiWelcomeScreen } from "@/components/lumi/lumi-welcome-screen";
import { LumiHistoryDialog } from "@/components/lumi/lumi-history-dialog";

export default function ChatPage() {
  const {
    currentConversationId,
    messages,
    historyOpen,
    setHistoryOpen,
  } = useLumi();

  const isConversationActive = Boolean(currentConversationId || messages.length > 0);

  return (
    <div className="flex flex-col h-full w-full overflow-hidden bg-[var(--app-bg)] relative">
      {/* Main Content Workspace (Single Header is managed by AppHeader) */}
      <div className="flex-1 min-h-0 flex flex-col overflow-hidden w-full">
        {!isConversationActive ? (
          /* Welcome Screen with Hero, Large Composer, Prompt Chips, and Previous Chats cards */
          <div className="flex-1 min-h-0 overflow-y-auto flex flex-col justify-center py-4">
            <LumiWelcomeScreen onOpenHistory={() => setHistoryOpen(true)} />
          </div>
        ) : (
          /* Active Conversation with Wide Message List & Bottom Anchored Composer */
          <>
            <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
              <LumiMessageList />
            </div>
            <div className="shrink-0 bg-gradient-to-t from-[var(--app-bg)] via-[var(--app-bg)] to-transparent pt-1 pb-1">
              <LumiComposer autoFocus />
            </div>
          </>
        )}
      </div>

      {/* History Dialog Overlay */}
      <LumiHistoryDialog open={historyOpen} onClose={() => setHistoryOpen(false)} />
    </div>
  );
}
