"use client";

import { useConfirm } from "@/components/ui/use-confirm";
import React, { useState, useMemo, useRef, useEffect } from "react";
import {
  Search,
  MessageSquare,
  MoreVertical,
  Pencil,
  Trash2,
  Check,
  X,
  Clock,
  History,
} from "lucide-react";
import { useLumi } from "@/lib/lumi-context";
import { ConversationSummary } from "@/lib/api";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

function getDateGroup(dateStr: string | null): "Today" | "Yesterday" | "Previous 7 Days" | "Previous 30 Days" | "Older" {
  if (!dateStr) return "Older";
  const date = new Date(dateStr);
  const now = new Date();

  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterdayStart = new Date(todayStart);
  yesterdayStart.setDate(yesterdayStart.getDate() - 1);
  const sevenDaysAgo = new Date(todayStart);
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const thirtyDaysAgo = new Date(todayStart);
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  if (date >= todayStart) return "Today";
  if (date >= yesterdayStart) return "Yesterday";
  if (date >= sevenDaysAgo) return "Previous 7 Days";
  if (date >= thirtyDaysAgo) return "Previous 30 Days";
  return "Older";
}

interface LumiHistoryDialogProps {
  open: boolean;
  onClose: () => void;
}

export function LumiHistoryDialog({ open, onClose }: LumiHistoryDialogProps) {
  const {
    conversations,
    conversationsLoading,
    currentConversationId,
    selectConversation,
    renameConversation,
    deleteConversation,
  } = useLumi();

  const [search, setSearch] = useState("");
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  const renameInputRef = useRef<HTMLInputElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (renamingId && renameInputRef.current) {
      renameInputRef.current.focus();
      renameInputRef.current.select();
    }
  }, [renamingId]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (renamingId) setRenamingId(null);
        else onClose();
      }
    };
    if (open) {
      document.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, renamingId, onClose]);

  const filteredConversations = useMemo(() => {
    if (!search.trim()) return conversations;
    const q = search.toLowerCase().trim();
    return conversations.filter((c) => (c.title || "New conversation").toLowerCase().includes(q));
  }, [conversations, search]);

  const grouped = useMemo(() => {
    const groups: Record<string, ConversationSummary[]> = {
      Today: [],
      Yesterday: [],
      "Previous 7 Days": [],
      "Previous 30 Days": [],
      Older: [],
    };
    filteredConversations.forEach((c) => {
      const g = getDateGroup(c.updated_at || c.created_at);
      groups[g].push(c);
    });
    return groups;
  }, [filteredConversations]);

  const handleSelect = (id: string) => {
    selectConversation(id);
    onClose();
  };

  const handleStartRename = (c: ConversationSummary, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setActiveMenuId(null);
    setRenamingId(c.id);
    setRenameValue(c.title || "New conversation");
  };

  const [ask, confirmBox] = useConfirm();

  const handleConfirmRename = async (id: string, e?: React.MouseEvent | React.FormEvent) => {
    if (e) e.stopPropagation();
    if (e && "preventDefault" in e) e.preventDefault();
    if (renameValue.trim()) {
      await renameConversation(id, renameValue.trim());
    }
    setRenamingId(null);
  };

  const handleDelete = async (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setActiveMenuId(null);
    if (await ask({ title: "Delete this conversation?", description: "Its messages are removed. This cannot be undone.", confirmLabel: "Delete", destructive: true })) {
      await deleteConversation(id);
    }
  };

  const GROUP_ORDER = ["Today", "Yesterday", "Previous 7 Days", "Previous 30 Days", "Older"] as const;

  return (
    <>
    {confirmBox}
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-[rgba(0,0,0,0.6)] backdrop-blur-sm"
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -8 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="fixed left-1/2 top-20 -translate-x-1/2 z-50 w-full max-w-lg p-0 bg-[var(--app-card)] border border-[var(--app-border-strong)] rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[75vh]"
          >
            {/* Header / Search */}
            <div className="p-3.5 border-b border-[var(--app-border-strong)] flex items-center gap-2.5 bg-[var(--app-card)]">
              <Search className="w-4 h-4 text-zinc-400 shrink-0" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search past conversations…"
                autoFocus
                className="flex-1 bg-transparent text-[13.5px] text-white placeholder-zinc-500 focus:outline-none"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="p-1 text-zinc-400 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="p-1 rounded-md text-zinc-400 hover:text-white hover:bg-[var(--app-nested)] transition-colors ml-1"
                aria-label="Close history dialog"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Conversation list */}
            <div className="flex-1 min-h-0 overflow-y-auto p-3 space-y-4">
              {conversationsLoading ? (
                <div className="py-8 text-center text-[12px] text-zinc-500 space-y-2">
                  <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin mx-auto" />
                  <p>Loading history…</p>
                </div>
              ) : filteredConversations.length === 0 ? (
                <div className="py-8 text-center text-[12.5px] text-zinc-500">
                  {search ? "No matching conversations found" : "No conversation history yet"}
                </div>
              ) : (
                GROUP_ORDER.map((group) => {
                  const items = grouped[group];
                  if (!items || items.length === 0) return null;

                  return (
                    <div key={group} className="space-y-1">
                      <div className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                        {group}
                      </div>
                      <div className="space-y-0.5">
                        {items.map((conv) => {
                          const isSelected = currentConversationId === conv.id;
                          const isRenaming = renamingId === conv.id;
                          const isMenuOpen = activeMenuId === conv.id;

                          if (isRenaming) {
                            return (
                              <div
                                key={conv.id}
                                className="flex items-center gap-1.5 px-3 py-1.5 bg-[var(--app-nested)] border border-white/20 rounded-xl"
                              >
                                <input
                                  ref={renameInputRef}
                                  type="text"
                                  value={renameValue}
                                  onChange={(e) => setRenameValue(e.target.value)}
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter") handleConfirmRename(conv.id, e);
                                    if (e.key === "Escape") setRenamingId(null);
                                  }}
                                  className="flex-1 bg-transparent text-[13px] text-white focus:outline-none"
                                />
                                <button
                                  type="button"
                                  onClick={(e) => handleConfirmRename(conv.id, e)}
                                  className="p-1 text-emerald-400 hover:text-emerald-300"
                                >
                                  <Check className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setRenamingId(null)}
                                  className="p-1 text-zinc-400 hover:text-white"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                            );
                          }

                          return (
                            <div
                              key={conv.id}
                              onClick={() => handleSelect(conv.id)}
                              className={cn(
                                "group flex items-center justify-between px-3 py-2.5 rounded-xl cursor-pointer transition-colors border text-[13px]",
                                isSelected
                                  ? "bg-[var(--app-nested)] text-white border-[var(--app-border-strong)] font-medium"
                                  : "text-zinc-300 hover:text-white hover:bg-white/[0.04] border-transparent"
                              )}
                            >
                              <div className="flex items-center gap-2.5 min-w-0 flex-1 pr-2">
                                <MessageSquare
                                  className={cn(
                                    "w-4 h-4 shrink-0 transition-colors",
                                    isSelected ? "text-white" : "text-zinc-500 group-hover:text-zinc-300"
                                  )}
                                />
                                <div className="min-w-0 flex-1">
                                  <p className="truncate">{conv.title || "New conversation"}</p>
                                  {conv.updated_at && (
                                    <p className="text-[11px] text-zinc-400 truncate">
                                      {new Date(conv.updated_at).toLocaleDateString([], {
                                        month: "short",
                                        day: "numeric",
                                        hour: "2-digit",
                                        minute: "2-digit",
                                      })}
                                    </p>
                                  )}
                                </div>
                              </div>

                              {/* Hover Actions */}
                              <div className="shrink-0 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button
                                  type="button"
                                  onClick={(e) => handleStartRename(conv, e)}
                                  title="Rename"
                                  className="p-1 rounded-md text-zinc-400 hover:text-white hover:bg-white/10"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => handleDelete(conv.id, e)}
                                  title="Delete"
                                  className="p-1 rounded-md text-rose-400 hover:text-rose-300 hover:bg-rose-500/10"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer */}
            <div className="p-3 border-t border-[var(--app-border-strong)] bg-[var(--app-card)] flex items-center justify-between text-[11px] text-zinc-400">
              <span>{conversations.length} total conversations</span>
              <span>ESC to close</span>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
    </>
  );
}

