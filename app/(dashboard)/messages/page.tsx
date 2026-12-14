"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  RefreshCw,
  Loader2,
  Search,
  ExternalLink,
  CheckCheck,
  ArrowLeft,
  X,
  AlertCircle,
  MessageSquare,
  Info,
  Mail,
  MailOpen,
  Lock,
} from "lucide-react";
import { cn } from "@/lib/utils";

// Same building blocks as Plans & billing and Refer & earn.
const PANEL =
  "rounded-xl border border-[var(--app-border)] bg-[var(--app-card)] [html.light_&]:shadow-[0_1px_2px_rgba(24,24,27,0.04)]";
const BTN =
  "inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-card)] px-3.5 text-[13px] font-medium text-[var(--app-text)] shadow-[0_1px_2px_rgba(0,0,0,0.05)] transition-colors hover:bg-[var(--app-nested)] disabled:cursor-not-allowed disabled:opacity-50";
const ICON_BTN =
  "inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--app-text-dim)] transition-colors hover:bg-[var(--app-nested)] hover:text-[var(--app-text)]";

/** "AI Visibility internship · Text Anything" without repeating the sender, who is usually the company. */
function roleLine(c: { job_title?: string; company?: string; sender_name?: string }) {
  const company = c.company && c.company !== c.sender_name ? c.company : "";
  return [c.job_title, company].filter(Boolean).join(" · ");
}

function Avatar({ name, size = "md" }: { name?: string; size?: "md" | "lg" }) {
  return (
    <div
      className={cn(
        "flex shrink-0 select-none items-center justify-center rounded-full border border-[var(--app-border)] bg-[var(--app-nested)] font-semibold text-[var(--app-text)]",
        size === "lg" ? "h-10 w-10 text-[13px]" : "h-9 w-9 text-[12px]",
      )}
    >
      {getInitials(name)}
    </div>
  );
}
import { messagesApi } from "@/lib/api";
import { useSubscription } from "@/lib/subscription";
import { useExtension } from "@/lib/extension";
import { toast } from "sonner";

interface MessageItem {
  id: string;
  sender: "recruiter" | "candidate";
  sender_name?: string;
  text: string;
  timestamp?: string | null;
}

interface Conversation {
  id: string;
  external_id: string;
  sender_name: string;
  sender: string;
  company?: string;
  job_title?: string;
  subject?: string;
  preview: string;
  content: string;
  url?: string;
  is_important: boolean;
  importance_keywords?: string | null;
  status: "unread" | "read";
  unread: boolean;
  received_at?: string | null;
  messages: MessageItem[];
  platform: string;
}

interface PlatformCount {
  platform: string;
  count: number;
  unread: number;
}

const PLATFORM_LABELS: Record<string, string> = {
  internshala: "Internshala",
  linkedin: "LinkedIn",
  indeed: "Indeed",
  naukri: "Naukri",
  wellfound: "Wellfound",
  greenhouse: "Greenhouse",
  lever: "Lever",
  workday: "Workday",
};
const platformLabel = (id: string) =>
  PLATFORM_LABELS[id] || id.charAt(0).toUpperCase() + id.slice(1);

interface MessageStats {
  total_conversations: number;
  unread_count: number;
  needs_attention_count: number;
  last_synced_at?: string | null;
}

function formatRelativeTime(dateStr?: string | null): string {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) {
    return dateStr;
  }
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24 && d.getDate() === now.getDate()) {
    return `${diffHours}h ago`;
  }
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) {
    return d.toLocaleDateString([], { weekday: "short" });
  }
  return d.toLocaleDateString([], { month: "short", day: "numeric" });
}

function getInitials(name?: string): string {
  if (!name) return "R";
  const clean = name.replace(/[^a-zA-Z0-9\s]/g, "").trim();
  if (!clean) return "R";
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function renderMessageContent(text: string) {
  if (!text) return null;
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  const parts = text.split(urlRegex);

  return parts.map((part, i) => {
    if (part.match(urlRegex)) {
      return (
        <a
          key={i}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          className="break-all font-medium underline underline-offset-2 hover:opacity-80"
        >
          {part}
        </a>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

function MessagesInbox() {
  const extension = useExtension();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [stats, setStats] = useState<MessageStats>({
    total_conversations: 0,
    unread_count: 0,
    needs_attention_count: 0,
    last_synced_at: null,
  });
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [platform, setPlatform] = useState<string>("all");
  const [platforms, setPlatforms] = useState<PlatformCount[]>([]);
  const [search, setSearch] = useState("");
  const [mobileDetailView, setMobileDetailView] = useState(false);
  const [showInfo, setShowInfo] = useState(false);

  const loadData = useCallback(async (isInitial = false) => {
    if (isInitial) setLoading(true);
    try {
      const res = await messagesApi.list({ platform: "all" });
      const data = res.data;
      setPlatforms(Array.isArray(data?.platforms) ? data.platforms : []);
      let rawList: Conversation[] = [];
      if (data && data.conversations) {
        rawList = data.conversations;
        if (data.stats) {
          setStats(data.stats);
        }
      } else if (Array.isArray(data)) {
        rawList = data;
        const unread = data.filter((c: any) => c.status === "unread").length;
        setStats({
          total_conversations: data.length,
          unread_count: unread,
          needs_attention_count: 0,
          last_synced_at: data[0]?.received_at || null,
        });
      }

      // Deduplicate by external_id or id and filter out phantom/stub items
      const seen = new Set<string>();
      const dedupedList: Conversation[] = [];
      for (const conv of rawList) {
        if (
          conv.external_id === "c-" ||
          conv.external_id === "c" ||
          conv.external_id === "-" ||
          conv.url?.endsWith("/chat/c-")
        ) {
          if (!conv.preview && (!conv.messages || conv.messages.length === 0)) {
            continue;
          }
        }
        const key = `${conv.platform}:${conv.external_id || conv.id}`;
        if (!key || seen.has(key)) continue;
        seen.add(key);
        dedupedList.push(conv);
      }

      setConversations(dedupedList);
      if (!data?.stats) {
        setStats((prev) => ({
          ...prev,
          total_conversations: dedupedList.length,
          unread_count: dedupedList.filter((c) => c.status === "unread").length,
        }));
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || "Failed to load messages");
    } finally {
      if (isInitial) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData(true);
  }, [loadData]);

  // Selected conversation object
  const selectedConversation = useMemo(() => {
    if (!selectedId) return null;
    return conversations.find((c) => c.id === selectedId) || null;
  }, [conversations, selectedId]);

  // Auto-select first conversation on desktop if none selected
  useEffect(() => {
    if (
      !selectedId &&
      conversations.length > 0 &&
      typeof window !== "undefined" &&
      window.innerWidth >= 768
    ) {
      setSelectedId(conversations[0].id);
    }
  }, [conversations, selectedId]);

  // Handle message sync via extension
  const handleSync = async () => {
    setSyncing(true);
    setSyncError(null);
    try {
      if (extension.status === "not_installed") {
        setSyncError("extension_not_installed");
        toast.error(
          "Applivo Chrome extension is not detected. Please install and enable the extension."
        );
        return;
      }
      if (extension.status === "disconnected" || extension.status === "expired") {
        setSyncError("extension_not_connected");
        toast.error("Please connect the Applivo extension in Settings before syncing.");
        return;
      }

      const res = await extension.syncMessages();
      if (!res.ok) {
        if (res.error === "internshala_tab_missing") {
          setSyncError("internshala_tab_missing");
          toast.error("No active Internshala tab found. Please open Internshala in Chrome.");
        } else if (res.error === "internshala_signed_out") {
          setSyncError("internshala_signed_out");
          toast.error("Your Internshala session is signed out. Please sign in to Internshala.");
        } else {
          setSyncError(res.error || "sync_failed");
          toast.error(res.message || "Failed to sync messages from Internshala.");
        }
        return;
      }

      setSyncError(null);
      const count = res.synced_count ?? res.count ?? 0;
      toast.success(
        count > 0
          ? `Synced ${count} recruiter conversation(s)`
          : "Sync complete. No new messages found."
      );
      await loadData();
    } catch (err: any) {
      setSyncError("sync_error");
      toast.error(err?.message || "Sync failed. Please try again.");
    } finally {
      setSyncing(false);
    }
  };

  // Toggle read/unread status
  const handleToggleStatus = async (conv: Conversation) => {
    const nextStatus = conv.status === "unread" ? "read" : "unread";
    try {
      await messagesApi.updateStatus(conv.id, nextStatus);
      setConversations((prev) =>
        prev.map((c) =>
          c.id === conv.id ? { ...c, status: nextStatus, unread: nextStatus === "unread" } : c
        )
      );
      setStats((prev) => ({
        ...prev,
        unread_count: Math.max(0, prev.unread_count + (nextStatus === "unread" ? 1 : -1)),
      }));
    } catch {
      toast.error("Failed to update message status");
    }
  };

  // Select a conversation and mark as read if unread
  const handleSelectConversation = (conv: Conversation) => {
    setSelectedId(conv.id);
    setMobileDetailView(true);
    if (conv.status === "unread") {
      void messagesApi.updateStatus(conv.id, "read").catch(() => {});
      setConversations((prev) =>
        prev.map((c) => (c.id === conv.id ? { ...c, status: "read", unread: false } : c))
      );
      setStats((prev) => ({
        ...prev,
        unread_count: Math.max(0, prev.unread_count - 1),
      }));
    }
  };

  // Filter and search
  const filteredConversations = useMemo(() => {
    return conversations.filter((c) => {
      if (platform !== "all" && c.platform !== platform) return false;
      if (filter === "unread" && c.status !== "unread") return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const matchSender = (c.sender_name || "").toLowerCase().includes(q);
        const matchComp = (c.company || "").toLowerCase().includes(q);
        const matchJob = (c.job_title || "").toLowerCase().includes(q);
        const matchPreview = (c.preview || "").toLowerCase().includes(q);
        if (!matchSender && !matchComp && !matchJob && !matchPreview) return false;
      }
      return true;
    });
  }, [conversations, filter, search, platform]);

  // Counts for the All / Unread tabs follow the selected source.
  const scoped = useMemo(
    () => conversations.filter((c) => platform === "all" || c.platform === platform),
    [conversations, platform]
  );
  const scopedUnread = useMemo(
    () => scoped.filter((c) => c.status === "unread").length,
    [scoped]
  );

  const syncStatusLabel = useMemo(() => {
    if (syncing) return "Syncing messages...";
    if (!stats.last_synced_at) return "Not synced yet";
    return `Last synced ${formatRelativeTime(stats.last_synced_at)}`;
  }, [syncing, stats.last_synced_at]);

  const sourceLabel = selectedConversation ? platformLabel(selectedConversation.platform) : "";
  const errorText =
    syncError === "internshala_tab_missing"
      ? "Open Internshala in Chrome, then sync again."
      : syncError === "internshala_signed_out"
      ? "You’re signed out of Internshala. Sign in there, then sync again."
      : syncError === "extension_not_installed"
      ? "The Applivo Chrome extension isn’t installed or is turned off."
      : syncError === "extension_not_connected"
      ? "The Applivo extension isn’t connected. Connect it in Settings."
      : "Sync didn’t finish. Check your connection and try again.";

  return (
    <div className="dash-page w-full min-w-0 space-y-5">
      {/* ── Header ───────────────────────────────────────────── */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--app-border)] bg-[var(--app-card)] shadow-[0_2px_6px_rgba(0,0,0,0.08)]">
            <Mail className="h-5 w-5 text-[var(--app-text-dim)]" />
          </div>
          <div className="min-w-0">
            <h1 className="text-[20px] font-semibold tracking-tight text-[var(--app-text)]">Messages</h1>
            <p className="mt-0.5 text-[13px] text-[var(--app-text-dim)]">
              {loading
                ? "Loading your inbox…"
                : `${stats.total_conversations || conversations.length} conversations · ${stats.unread_count} unread · ${syncStatusLabel.charAt(0).toLowerCase()}${syncStatusLabel.slice(1)}`}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowInfo((v) => !v)}
            className={cn(ICON_BTN, "h-9 w-9", showInfo && "bg-[var(--app-nested)] text-[var(--app-text)]")}
            title="How syncing works"
            aria-label="How syncing works"
            aria-expanded={showInfo}
          >
            <Info className="h-4 w-4" />
          </button>
          <button type="button" onClick={handleSync} disabled={syncing} className={BTN}>
            <RefreshCw className={cn("h-3.5 w-3.5", syncing && "animate-spin")} />
            {syncing ? "Syncing…" : "Sync messages"}
          </button>
        </div>
      </div>

      {/* ── How syncing works ─────────────────────────────────── */}
      {showInfo && (
        <div data-testid="messages-sync-disclosure" className={cn(PANEL, "flex items-start gap-3 px-5 py-4")}>
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--app-text-dim)]" />
          <div className="min-w-0 flex-1 text-[13px] text-[var(--app-text-dim)]">
            <p className="font-medium text-[var(--app-text)]">How syncing works</p>
            <p className="mt-1">
              Sync reads your Internshala inbox in your own browser and saves those conversations (recruiter names and
              message text) to your Applivo account. The first sync runs when you press Sync messages; after that, it also
              updates while you have the Internshala chat page open. Disconnecting the extension stops it.{" "}
              <a href="/docs/privacy-policy" className="font-medium text-[var(--app-text)] underline underline-offset-2">
                Privacy policy
              </a>
            </p>
          </div>
          <button type="button" onClick={() => setShowInfo(false)} className={ICON_BTN} aria-label="Close">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* ── Sync problem ──────────────────────────────────────── */}
      {syncError && (
        <div className="flex items-center gap-3 rounded-xl border border-red-500/30 bg-red-500/[0.06] px-4 py-3">
          <AlertCircle className="h-4 w-4 shrink-0 text-red-500" />
          <p className="min-w-0 flex-1 text-[13px] text-[var(--app-text)]">{errorText}</p>
          {(syncError === "internshala_tab_missing" || syncError === "internshala_signed_out") && (
            <a href="https://internshala.com/chat" target="_blank" rel="noopener noreferrer" className={cn(BTN, "h-8 shrink-0")}>
              Open Internshala <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
          <button type="button" onClick={() => setSyncError(null)} className={ICON_BTN} aria-label="Dismiss">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* ── Inbox: one panel, list | conversation ─────────────── */}
      <div className={cn(PANEL, "flex h-[calc(100vh-210px)] min-h-[560px] overflow-hidden")}>
        {/* List */}
        <aside
          className={cn(
            mobileDetailView ? "hidden md:flex" : "flex",
            "w-full shrink-0 flex-col border-[var(--app-border)] md:w-[340px] md:border-r lg:w-[380px]",
          )}
        >
          <div className="shrink-0 space-y-3 border-b border-[var(--app-border)] p-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--app-text-dim)]" />
              <input
                type="text"
                placeholder="Search by recruiter, role or text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-9 w-full rounded-lg border border-[var(--app-border)] bg-[var(--app-bg)] pl-9 pr-8 text-[13px] text-[var(--app-text)] outline-none placeholder:text-[var(--app-text-dim)] focus:border-[var(--app-border-strong)]"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--app-text-dim)] hover:text-[var(--app-text)]"
                  aria-label="Clear search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex rounded-lg border border-[var(--app-border)] bg-[var(--app-nested)]/50 p-0.5" role="tablist">
                {(["all", "unread"] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    role="tab"
                    aria-selected={filter === f}
                    onClick={() => setFilter(f)}
                    className={cn(
                      "inline-flex h-7 items-center gap-1.5 rounded-md px-3 text-[13px] font-medium transition-colors",
                      filter === f
                        ? "bg-[var(--app-card)] text-[var(--app-text)] shadow-[0_1px_2px_rgba(0,0,0,0.08)]"
                        : "text-[var(--app-text-dim)] hover:text-[var(--app-text)]",
                    )}
                  >
                    {f === "all" ? "All" : "Unread"}
                    <span className="text-[12px] tabular-nums text-[var(--app-text-dim)]">
                      {f === "all" ? scoped.length : scopedUnread}
                    </span>
                  </button>
                ))}
              </div>

              {/* Source filter only when there is more than one source to choose from */}
              {platforms.length > 1 && (
                <select
                  aria-label="Filter by source"
                  value={platform}
                  onChange={(e) => setPlatform(e.target.value)}
                  className="h-8 rounded-lg border border-[var(--app-border)] bg-[var(--app-card)] px-2 text-[13px] text-[var(--app-text)] outline-none"
                >
                  <option value="all">All sources</option>
                  {platforms.map((p) => (
                    <option key={p.platform} value={p.platform}>
                      {platformLabel(p.platform)} ({p.count})
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="flex flex-col items-center justify-center gap-2 py-24">
                <Loader2 className="h-5 w-5 animate-spin text-[var(--app-text-dim)]" />
                <p className="text-[13px] text-[var(--app-text-dim)]">Loading conversations…</p>
              </div>
            ) : filteredConversations.length === 0 ? (
              <div className="px-6 py-16 text-center">
                <MessageSquare className="mx-auto h-5 w-5 text-[var(--app-text-dim)]" />
                <p className="mt-2 text-[13px] font-medium text-[var(--app-text)]">
                  {conversations.length === 0 ? "No conversations yet" : "Nothing matches"}
                </p>
                <p className="mx-auto mt-1 max-w-xs text-[13px] text-[var(--app-text-dim)]">
                  {conversations.length === 0
                    ? "Connect the extension, open Internshala, then sync your recruiter messages."
                    : "Try a different search or switch to All."}
                </p>
                {conversations.length === 0 && (
                  <button type="button" onClick={handleSync} disabled={syncing} className={cn(BTN, "mt-4")}>
                    <RefreshCw className={cn("h-3.5 w-3.5", syncing && "animate-spin")} />
                    {syncing ? "Syncing…" : "Sync messages"}
                  </button>
                )}
              </div>
            ) : (
              <ul>
                {filteredConversations.map((conv) => {
                  const isSelected = conv.id === selectedId;
                  const isUnread = conv.status === "unread";
                  const role = roleLine(conv);
                  return (
                    <li key={conv.id} className="border-b border-[var(--app-border)]/70 last:border-b-0">
                      <button
                        type="button"
                        onClick={() => handleSelectConversation(conv)}
                        aria-current={isSelected ? "true" : undefined}
                        className={cn(
                          "relative flex w-full items-start gap-3 px-4 py-3.5 text-left transition-colors",
                          isSelected ? "bg-[var(--app-nested)]" : "hover:bg-[var(--app-nested)]/50",
                        )}
                      >
                        {isSelected && <span className="absolute inset-y-0 left-0 w-0.5 bg-[var(--app-text)]" />}
                        <Avatar name={conv.sender_name} />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-baseline justify-between gap-2">
                            <span
                              className={cn(
                                "truncate text-[13px]",
                                isUnread ? "font-semibold text-[var(--app-text)]" : "font-medium text-[var(--app-text)]",
                              )}
                            >
                              {conv.sender_name || "Recruiter"}
                            </span>
                            <span className="flex shrink-0 items-center gap-1.5 text-[12px] text-[var(--app-text-dim)]">
                              {formatRelativeTime(conv.received_at)}
                              {isUnread && <span className="h-2 w-2 rounded-full bg-[#5b47e0]" aria-label="Unread" />}
                            </span>
                          </div>
                          {role && <p className="mt-0.5 truncate text-[12px] text-[var(--app-text-dim)]">{role}</p>}
                          <p
                            className={cn(
                              "mt-1 line-clamp-1 text-[13px]",
                              isUnread ? "text-[var(--app-text)]" : "text-[var(--app-text-dim)]",
                            )}
                          >
                            {conv.preview || "No preview"}
                          </p>
                          {platform === "all" && platforms.length > 1 && (
                            <span className="mt-1.5 inline-block rounded border border-[var(--app-border)] px-1.5 text-[11px] text-[var(--app-text-dim)]">
                              {platformLabel(conv.platform)}
                            </span>
                          )}
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </aside>

        {/* Conversation */}
        <section className={cn(mobileDetailView ? "flex" : "hidden md:flex", "min-w-0 flex-1 flex-col")}>
          {selectedConversation ? (
            <>
              <div className="flex-1 overflow-y-auto">
                <div className="mx-auto max-w-[720px] px-5 py-7 sm:px-8">
                  {/* Subject and actions */}
                  <button
                    type="button"
                    onClick={() => setMobileDetailView(false)}
                    className="mb-4 inline-flex items-center gap-1.5 text-[12.5px] text-[var(--app-text-dim)] hover:text-[var(--app-text)] md:hidden"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" /> Conversations
                  </button>
                  <div className="flex items-start justify-between gap-4">
                    <h2 className="min-w-0 text-[19px] font-semibold leading-7 tracking-tight text-[var(--app-text)]">
                      {selectedConversation.job_title || selectedConversation.subject || selectedConversation.sender_name || "Conversation"}
                    </h2>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleToggleStatus(selectedConversation)}
                      className={ICON_BTN}
                      title={selectedConversation.status === "unread" ? "Mark as read" : "Mark as unread"}
                      aria-label={selectedConversation.status === "unread" ? "Mark as read" : "Mark as unread"}
                    >
                      {selectedConversation.status === "unread" ? <CheckCheck className="h-4 w-4" /> : <MailOpen className="h-4 w-4" />}
                    </button>
                    {selectedConversation.url && (
                      <a
                        href={selectedConversation.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={ICON_BTN}
                        title={`Open in ${sourceLabel}`}
                        aria-label={`Open in ${sourceLabel}`}
                      >
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    )}
                  </div>
                  </div>
                  <div className="mt-3 flex items-center gap-3">
                    <Avatar name={selectedConversation.sender_name} />
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-medium text-[var(--app-text)]">
                        {selectedConversation.sender_name || "Recruiter"}
                      </p>
                      <p className="truncate text-[12px] text-[var(--app-text-dim)]">
                        {[selectedConversation.company && selectedConversation.company !== selectedConversation.sender_name ? selectedConversation.company : "", `via ${sourceLabel}`]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    </div>
                  </div>

                  {/* Details */}
                  <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 border-y border-[var(--app-border)] py-4 sm:grid-cols-4">
                    {[
                      ["Role", selectedConversation.job_title || "—"],
                      ["Source", sourceLabel],
                      ["Received", formatRelativeTime(selectedConversation.received_at) || "—"],
                      ["Status", selectedConversation.status === "unread" ? "Unread" : "Read"],
                    ].map(([k, v]) => (
                      <div key={k} className="min-w-0">
                        <dt className="text-[11.5px] text-[var(--app-text-dim)]">{k}</dt>
                        <dd className="mt-0.5 truncate text-[13px] text-[var(--app-text)]" title={v}>{v}</dd>
                      </div>
                    ))}
                  </dl>

                  {/* Thread */}
                  {selectedConversation.messages && selectedConversation.messages.length > 0 ? (
                    <ol className="divide-y divide-[var(--app-border)]">
                      {selectedConversation.messages.map((m, idx) => {
                        const mine = m.sender === "candidate";
                        return (
                          <li key={m.id || idx} className="py-5">
                            <div className="mb-2 flex items-baseline justify-between gap-3 text-[12px]">
                              <span className="font-medium text-[var(--app-text)]">
                                {mine ? "You" : m.sender_name || selectedConversation.sender_name}
                              </span>
                              {m.timestamp && <span className="shrink-0 text-[var(--app-text-dim)]">{formatRelativeTime(m.timestamp)}</span>}
                            </div>
                            <div className="whitespace-pre-wrap break-words text-[14px] leading-7 text-[var(--app-text)]">
                              {renderMessageContent(m.text)}
                            </div>
                          </li>
                        );
                      })}
                    </ol>
                  ) : selectedConversation.preview ? (
                    <div className="whitespace-pre-wrap break-words py-5 text-[14px] leading-7 text-[var(--app-text)]">
                      {renderMessageContent(selectedConversation.preview)}
                    </div>
                  ) : (
                    <div className="py-10 text-center">
                      <MessageSquare className="mx-auto h-5 w-5 text-[var(--app-text-dim)]" />
                      <p className="mt-2 text-[13px] font-medium text-[var(--app-text)]">No messages synced yet</p>
                      <p className="mx-auto mt-1 max-w-sm text-[13px] text-[var(--app-text-dim)]">
                        Open this conversation in {sourceLabel}, then press Sync to bring in its messages.
                      </p>
                    </div>
                  )}

                  {/* Partial thread notice */}
                  {(!selectedConversation.messages || selectedConversation.messages.length === 0) && selectedConversation.preview && (
                    <div className="flex items-start gap-2.5 rounded-lg bg-[var(--app-nested)] px-3.5 py-3 text-[12.5px] text-[var(--app-text-dim)]">
                      <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      <p>
                        Only the latest message was synced. Open it in {sourceLabel}, then press Sync to bring in the full thread.
                      </p>
                    </div>
                  )}

                  {/* Reply */}
                  {selectedConversation.url && (
                    <div className="mt-6 flex flex-wrap items-center gap-2">
                      <a
                        href={selectedConversation.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-9 items-center gap-2 rounded-lg bg-[var(--app-text)] px-3.5 text-[13px] font-medium text-[var(--app-bg)] transition-opacity hover:opacity-90"
                      >
                        Reply on {sourceLabel} <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                      <button type="button" onClick={handleSync} disabled={syncing} className={BTN}>
                        <RefreshCw className={cn("h-3.5 w-3.5", syncing && "animate-spin")} />
                        {syncing ? "Syncing…" : "Sync thread"}
                      </button>
                      <span className="text-[12px] text-[var(--app-text-dim)]">Replies are sent on {sourceLabel}.</span>
                    </div>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
              <MessageSquare className="h-5 w-5 text-[var(--app-text-dim)]" />
              <p className="mt-2 text-[13px] font-medium text-[var(--app-text)]">Select a conversation</p>
              <p className="mt-1 max-w-sm text-[13px] text-[var(--app-text-dim)]">
                Pick a recruiter on the left to read their messages.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

/* Messages is part of Pro. The server refuses Starter as well; this only says so instead of showing an error. */
export default function MessagesPage() {
  const { isPro, isLoading } = useSubscription();
  if (isLoading) return null;
  if (isPro) return <MessagesInbox />;
  return (
    <div className="dash-page w-full min-w-0">
      <div className="mx-auto flex max-w-md flex-col items-center gap-3 rounded-xl border border-[var(--app-border)] bg-[var(--app-card)] px-6 py-10 text-center">
        <Mail className="h-6 w-6 text-[var(--app-text-dim)]" />
        <h1 className="text-[18px] font-semibold tracking-tight text-[var(--app-text)]">Messages is a Pro feature</h1>
        <p className="text-[13px] leading-relaxed text-[var(--app-text-dim)]">
          Upgrade to Pro to sync recruiter conversations and read them in one inbox.
        </p>
        <a href="/subscription" className="mt-2 inline-flex h-9 items-center rounded-lg border border-[var(--app-border-strong)] px-4 text-[13px] font-semibold text-[var(--app-text)] no-underline hover:bg-[var(--app-inset)]">
          See plans
        </a>
      </div>
    </div>
  );
}
