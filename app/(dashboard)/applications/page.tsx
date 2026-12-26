"use client";

import { ConfirmDialog } from "@/components/settings/controls";
import { useState, useEffect, useMemo, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { applicationsApi } from "@/lib/api";
import { applyToOne, canRun } from "@/lib/apply-one";
import { useExtension } from "@/lib/extension";
import { limitMessage } from "@/lib/daily-limit";
import { useSubscription } from "@/lib/subscription";
import { cn, getStatusLabel, timeAgo, formatDate } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { CompanyLogo } from "@/components/jobs/company-logo";
import { toast } from "sonner";
import {
  Search,
  LayoutGrid,
  List,
  RefreshCw,
  ChevronDown,
  Play,
  Loader2,
  Download,
  Trash2,
  MoreHorizontal,
  ExternalLink,
  X,
  CheckSquare,
  Square,
  Check, Layers } from "lucide-react";
import { PageIntro } from "@/components/page-intro";
import { kanbanTotals } from "@/lib/kanban-totals";

interface Application {
  bot_error?: string | null;
  id: string;
  user_id: string;
  job_id: string;
  status: string;
  job_title_snapshot: string;
  company_snapshot: string;
  match_score_at_apply?: number | null;
  recruiter_name?: string | null;
  recruiter_email?: string | null;
  interview_date?: string | null;
  offer_salary?: number | null;
  notes?: string | null;
  created_at: string;
  updated_at?: string | null;
  applied_at?: string | null;
  job?: {
    id: string;
    title: string;
    company_name: string;
    company_logo_url?: string | null;
    source?: string;
    source_url?: string;
    location?: string;
    salary_range?: string;
  };
}

const KANBAN_COLUMNS = [
  { id: "pending_approval", label: "Pending Approval" },
  { id: "queued", label: "Queued" },
  { id: "applying", label: "Applying" },
  { id: "applied", label: "Applied" },
  { id: "interview", label: "Interview" },
  { id: "offer", label: "Offer" },
  { id: "rejected", label: "Rejected / Withdrawn" },
  { id: "failed", label: "Failed / Skipped" },
];

export default function ApplicationsPage() {
  const router = useRouter();
  const qc = useQueryClient();

  // View & Pagination
  const [view, setView] = useState<"kanban" | "table">("kanban");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  // Filters & Search
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sortBy, setSortBy] = useState("newest");

  // Selection & UI State
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isExportMenuOpen, setIsExportMenuOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isManualRefreshing, setIsManualRefreshing] = useState(false);
  const [activeMenuAppId, setActiveMenuAppId] = useState<string | null>(null);

  // Modal State (Confirmation only - drawer is completely removed)
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [isBulkDeleting, setIsBulkDeleting] = useState(false);
  const [draggedAppId, setDraggedAppId] = useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<string | null>(null);

  const exportMenuRef = useRef<HTMLDivElement>(null);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Close export menu on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (exportMenuRef.current && !exportMenuRef.current.contains(e.target as Node)) {
        setIsExportMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Fetch applications
  const effectivePageSize = view === "kanban" ? 500 : pageSize;
  const { data, isLoading, isRefetching, refetch } = useQuery({
    queryKey: [
      "applications",
      {
        page: view === "kanban" ? 1 : page,
        page_size: effectivePageSize,
        search: debouncedSearch,
        status: statusFilter,
        sort_by: sortBy,
      },
    ],
    queryFn: () =>
      applicationsApi
        .list({
          page: view === "kanban" ? 1 : page,
          page_size: effectivePageSize,
          search: debouncedSearch || undefined,
          status: statusFilter || undefined,
          sort_by: sortBy,
        })
        .then((r) => r.data),
  });

  // Fetch stats for stable summary counters
  const { data: stats } = useQuery({
    queryKey: ["applications-stats"],
    queryFn: () => applicationsApi.stats().then((r) => r.data),
  });

  const isRefreshing = isManualRefreshing || isRefetching;

  // Mutations
  const approveMut = useMutation({
    mutationFn: (id: string) => applicationsApi.approve(id),
    onSuccess: () => {
      toast.success("Approved and queued for application.");
      qc.invalidateQueries({ queryKey: ["applications"] });
      qc.invalidateQueries({ queryKey: ["applications-stats"] });
    },
    onError: (err: { response?: { data?: { detail?: string } } }) =>
      toast.error(err?.response?.data?.detail || "Could not approve this application"),
  });

  const updateStatusMut = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Record<string, unknown> }) =>
      applicationsApi.updateStatus(id, payload),
    onSuccess: () => {
      toast.success("Application status updated");
      qc.invalidateQueries({ queryKey: ["applications"] });
      qc.invalidateQueries({ queryKey: ["applications-stats"] });
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.detail || "Failed to update status");
    },
  });

  const deleteMut = useMutation({
    mutationFn: (id: string) => applicationsApi.delete(id),
    onSuccess: () => {
      toast.success("Application deleted");
      setDeleteConfirmId(null);
      setSelectedIds((prev) => prev.filter((id) => id !== deleteConfirmId));
      qc.invalidateQueries({ queryKey: ["applications"] });
      qc.invalidateQueries({ queryKey: ["applications-stats"] });
    },
    onError: () => toast.error("Failed to delete application"),
  });

  const bulkMut = useMutation({
    mutationFn: (payload: { action: string; application_ids: string[]; status?: string }) =>
      applicationsApi.bulk(payload),
    onSuccess: (res: any) => {
      toast.success(res?.data?.message || "Bulk action completed");
      setSelectedIds([]);
      setIsBulkDeleting(false);
      qc.invalidateQueries({ queryKey: ["applications"] });
      qc.invalidateQueries({ queryKey: ["applications-stats"] });
    },
    onError: () => toast.error("Bulk action failed"),
  });

  const { startRun } = useExtension();
  const { quota } = useSubscription();
  const limited = limitMessage(quota);
  const applyMut = useMutation({
    mutationFn: (id: string) => applyToOne(id, startRun),
    onSuccess: (res) => {
      if (res.ok) toast.success("Press Start in the prompt on this page. Applivo then fills in and submits this application.");
      else toast.error(res.message);
    },
  });

  // Manual refresh handler
  const handleRefresh = async () => {
    if (isRefreshing) return;
    setIsManualRefreshing(true);
    try {
      await Promise.all([refetch(), qc.invalidateQueries({ queryKey: ["applications-stats"] })]);
      toast.success("Applications refreshed");
    } finally {
      setIsManualRefreshing(false);
    }
  };

  // Export CSV handler
  const handleExport = async (scope: "current_page" | "matching" | "all" | "selected") => {
    setIsExporting(true);
    setIsExportMenuOpen(false);
    try {
      const params: Record<string, unknown> = { scope };
      if (scope === "current_page") {
        params.page = page;
        params.page_size = pageSize;
        if (debouncedSearch) params.search = debouncedSearch;
        if (statusFilter) params.status = statusFilter;
        if (sortBy) params.sort_by = sortBy;
      } else if (scope === "matching") {
        if (debouncedSearch) params.search = debouncedSearch;
        if (statusFilter) params.status = statusFilter;
        if (sortBy) params.sort_by = sortBy;
      } else if (scope === "selected") {
        if (selectedIds.length === 0) {
          toast.error("No applications selected for export");
          setIsExporting(false);
          return;
        }
        params.application_ids = selectedIds.join(",");
      }

      const res = await applicationsApi.exportCsv(params);
      const blob = new Blob([res.data], { type: "text/csv;charset=utf-8;" });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      const today = new Date().toISOString().slice(0, 10);
      link.setAttribute("download", `applivo-applications-${today}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success("CSV export downloaded successfully");
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || "Export failed");
    } finally {
      setIsExporting(false);
    }
  };

  // Group applications for Kanban
  const groupedApps = useMemo(() => {
    const map: Record<string, Application[]> = {};
    KANBAN_COLUMNS.forEach((c) => {
      map[c.id] = [];
    });
    data?.items?.forEach((app: Application) => {
      const s = (app.status || "").toLowerCase();
      if (s === "failed" || s === "skipped") {
        map["failed"]?.push(app);
      } else if (map[s]) {
        map[s].push(app);
      } else if (s === "interview_scheduled" || s === "interview_completed") {
        map["interview"]?.push(app);
      } else if (s.startsWith("offer")) {
        map["offer"]?.push(app);
      } else if (s === "viewed" || s === "shortlisted") {
        map["applied"]?.push(app);
      } else if (s === "withdrawn") {
        map["rejected"]?.push(app);
      } else {
        map["queued"]?.push(app);
      }
    });
    return map;
  }, [data?.items]);

  // CRITICAL REQUIREMENT: Only render Kanban columns that have at least 1 application
  const activeKanbanColumns = useMemo(() => {
    return KANBAN_COLUMNS.filter((col) => (groupedApps[col.id]?.length || 0) > 0);
  }, [groupedApps]);

  // The board loads the newest 500. Without a filter the headers show every application, not only the loaded ones.
  const columnTotals = useMemo(() => (statusFilter || debouncedSearch ? undefined : kanbanTotals(stats)), [stats, statusFilter, debouncedSearch]);

  // Selection helpers
  const allCurrentPageSelected = useMemo(() => {
    if (!data?.items?.length) return false;
    return data.items.every((a: Application) => selectedIds.includes(a.id));
  }, [data?.items, selectedIds]);

  const toggleSelectAll = () => {
    if (allCurrentPageSelected) {
      const pageIds = new Set(data?.items?.map((a: Application) => a.id));
      setSelectedIds((prev) => prev.filter((id) => !pageIds.has(id)));
    } else {
      const newIds = new Set(selectedIds);
      data?.items?.forEach((a: Application) => newIds.add(a.id));
      setSelectedIds(Array.from(newIds));
    }
  };

  const toggleSelectRow = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  // Active filter tracking
  const isFiltered = !!(debouncedSearch || statusFilter || sortBy !== "newest");
  const activeFilterCount =
    (debouncedSearch ? 1 : 0) + (statusFilter ? 1 : 0) + (sortBy !== "newest" ? 1 : 0);

  const handleClearFilters = () => {
    setSearchInput("");
    setDebouncedSearch("");
    setStatusFilter("");
    setSortBy("newest");
    setPage(1);
  };

  return (
    <div className="dash-page relative w-full min-w-0 space-y-6">
      {/* ── 1. Page Header (Clean, minimal, no banners) ─────────────── */}
      <PageIntro icon={Layers} title="Applications" description="Track and manage your job applications." />

      {/* ── 2. Search and Filter Toolbar ─────────────────────────────── */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex flex-1 items-center gap-3 min-w-0">
          {/* Search Box */}
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--app-label)]" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by job title, company, or recruiter..."
              className="w-full pl-8 pr-8 h-8 bg-[var(--app-card)] border border-[var(--app-border)] rounded-md text-[13px] text-[var(--app-text)] placeholder-[var(--app-label)] focus:outline-none focus:border-[var(--app-border-strong)] transition-colors"
            />
            {searchInput && (
              <button
                onClick={() => setSearchInput("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--app-label)] hover:text-[var(--app-text)]"
                title="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Status Dropdown Filter */}
          <div className="relative shrink-0">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="h-8 pl-2.5 pr-7 bg-[var(--app-card)] border border-[var(--app-border)] rounded-md text-[12px] font-medium text-[var(--app-text)] focus:outline-none focus:border-[var(--app-border-strong)] transition-colors cursor-pointer appearance-none"
            >
              <option value="">All Statuses</option>
              <option value="pending_approval">Pending Approval</option>
              <option value="queued">Queued</option>
              <option value="applying">Applying</option>
              <option value="applied">Applied</option>
              <option value="interview">Interview</option>
              <option value="offer">Offers</option>
              <option value="rejected">Rejected</option>
              <option value="failed">Failed / Skipped</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-[var(--app-label)] absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Clear Filters (only when filter active) */}
          {activeFilterCount > 0 && (
            <button
              onClick={handleClearFilters}
              className="h-8 px-2.5 flex items-center gap-1.5 rounded-md text-[12px] text-[var(--app-text-dim)] hover:text-[var(--app-text)] transition-colors border border-[var(--app-border)] bg-[var(--app-card)] hover:bg-[var(--app-hover)] shrink-0"
            >
              <X className="w-3.5 h-3.5" />
              <span>Clear ({activeFilterCount})</span>
            </button>
          )}
        </div>

        {/* Right Toolbar: Sort, Export, Refresh, View Switcher */}
        <div className="flex items-center gap-2 self-start sm:self-center shrink-0">
          {/* Sort Dropdown */}
          <div className="relative">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="h-8 pl-2.5 pr-7 bg-[var(--app-card)] border border-[var(--app-border)] rounded-md text-[12px] font-medium text-[var(--app-text)] focus:outline-none focus:border-[var(--app-border-strong)] transition-colors cursor-pointer appearance-none"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="updated">Recently Updated</option>
              <option value="match_score">Highest Match Score</option>
              <option value="applied_date">Applied Date</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-[var(--app-label)] absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Export Dropdown */}
          <div className="relative" ref={exportMenuRef}>
            <button
              onClick={() => setIsExportMenuOpen((prev) => !prev)}
              disabled={isExporting}
              className="h-8 px-2.5 bg-[var(--app-card)] hover:bg-[var(--app-hover)] text-[var(--app-text)] rounded-md text-[12px] font-medium transition-colors border border-[var(--app-border)] flex items-center gap-1.5 disabled:opacity-50"
              title="Export applications to CSV"
            >
              {isExporting ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[var(--app-label)]" />
              ) : (
                <Download className="w-3.5 h-3.5 text-[var(--app-label)]" />
              )}
              <span>Export</span>
              <ChevronDown className="w-3 h-3 text-[var(--app-label)] ml-0.5" />
            </button>

            {isExportMenuOpen && (
              <div className="absolute right-0 mt-1.5 w-56 py-1 bg-[var(--app-card)] border border-[var(--app-border-strong)] rounded-lg shadow-xl z-50 text-[12px]">
                <div className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--app-label)] border-b border-[var(--app-border)]">
                  Export CSV
                </div>
                <button
                  onClick={() => handleExport("current_page")}
                  className="w-full text-left px-3 py-2 text-[var(--app-text)] hover:bg-[var(--app-hover)] transition-colors flex items-center justify-between"
                >
                  <span>Current Page</span>
                  <span className="text-[11px] text-[var(--app-label)]">{data?.items?.length || 0} rows</span>
                </button>
                <button
                  onClick={() => handleExport("matching")}
                  className="w-full text-left px-3 py-2 text-[var(--app-text)] hover:bg-[var(--app-hover)] transition-colors flex items-center justify-between"
                >
                  <span>Filtered Results</span>
                  <span className="text-[11px] text-[var(--app-label)]">{data?.total || 0} rows</span>
                </button>
                <button
                  onClick={() => handleExport("all")}
                  className="w-full text-left px-3 py-2 text-[var(--app-text)] hover:bg-[var(--app-hover)] transition-colors flex items-center justify-between"
                >
                  <span>All Applications</span>
                  <span className="text-[11px] text-[var(--app-label)]">{stats?.total || data?.total || 0} rows</span>
                </button>
                {selectedIds.length > 0 && (
                  <button
                    onClick={() => handleExport("selected")}
                    className="w-full text-left px-3 py-2 text-[var(--app-text)] hover:bg-[var(--app-hover)] transition-colors flex items-center justify-between border-t border-[var(--app-border)]"
                  >
                    <span>Selected Applications</span>
                    <span className="text-[11px] text-[var(--app-text)] font-medium">{selectedIds.length} rows</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Refresh Button */}
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="h-8 px-2.5 bg-[var(--app-card)] hover:bg-[var(--app-hover)] text-[var(--app-text)] rounded-md text-[12px] font-medium transition-colors border border-[var(--app-border)] flex items-center gap-1.5 disabled:opacity-50"
            title={isRefreshing ? "Refreshing..." : "Refresh"}
          >
            <RefreshCw className={cn("w-3.5 h-3.5 text-[var(--app-label)]", isRefreshing && "animate-spin text-[var(--app-text)]")} />
            <span className="hidden sm:inline">{isRefreshing ? "Refreshing…" : "Refresh"}</span>
          </button>

          {/* Kanban (default) / Table switcher */}
          <div className="h-8 p-0.5 bg-[var(--app-card)] rounded-md border border-[var(--app-border)] flex items-center">
            <button
              onClick={() => setView("kanban")}
              aria-pressed={view === "kanban"}
              className={cn(
                "h-7 px-2.5 flex items-center gap-1.5 rounded text-[12px] font-medium transition-colors",
                view === "kanban" ? "bg-[var(--app-hover)] text-[var(--app-text)] shadow-xs" : "text-[var(--app-label)] hover:text-[var(--app-text)]"
              )}
            >
              <LayoutGrid className="w-3.5 h-3.5" /> Kanban
            </button>
            <button
              onClick={() => setView("table")}
              aria-pressed={view === "table"}
              className={cn(
                "h-7 px-2.5 flex items-center gap-1.5 rounded text-[12px] font-medium transition-colors",
                view === "table" ? "bg-[var(--app-hover)] text-[var(--app-text)] shadow-xs" : "text-[var(--app-label)] hover:text-[var(--app-text)]"
              )}
            >
              <List className="w-3.5 h-3.5" /> Table
            </button>
          </div>
        </div>
      </div>

      {/* ── 4. Bulk Action Bar (when rows are selected) ─────────────── */}
      {selectedIds.length > 0 && (
        <div className="bg-[var(--app-card)] border border-[var(--app-border-strong)] rounded-lg p-2.5 flex flex-wrap items-center justify-between gap-3 shadow-md">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-[var(--app-nested)] border border-[var(--app-border)] text-[var(--app-text)] font-medium">
              {selectedIds.length} selected
            </span>
            <span className="text-[12px] text-[var(--app-text-dim)]">Bulk operations:</span>
          </div>

          <div className="flex items-center gap-2">
            {/* Quick Status Move */}
            <select
              onChange={(e) => {
                if (e.target.value) {
                  bulkMut.mutate({
                    action: "update_status",
                    application_ids: selectedIds,
                    status: e.target.value,
                  });
                  e.target.value = "";
                }
              }}
              defaultValue=""
              className="h-7 px-2 bg-[var(--app-card)] hover:bg-[var(--app-hover)] border border-[var(--app-border)] rounded text-[12px] text-[var(--app-text)] focus:outline-none"
            >
              <option value="" disabled>
                Move Status...
              </option>
              <option value="applied">Applied</option>
              <option value="interview">Interview</option>
              <option value="offer">Offer</option>
              <option value="rejected">Rejected</option>
            </select>

            {/* Bulk Export */}
            <button
              onClick={() => handleExport("selected")}
              className="h-7 px-2.5 flex items-center gap-1 rounded bg-[var(--app-card)] hover:bg-[var(--app-hover)] border border-[var(--app-border)] text-[12px] text-[var(--app-text)]"
            >
              <Download className="w-3.5 h-3.5 text-[var(--app-label)]" /> Export CSV
            </button>

            {/* Bulk Delete */}
            <button
              onClick={() => setIsBulkDeleting(true)}
              className="h-7 px-2.5 flex items-center gap-1 rounded bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-[12px] text-rose-500 dark:text-rose-400"
            >
              <Trash2 className="w-3.5 h-3.5" /> Delete
            </button>

            <button
              onClick={() => setSelectedIds([])}
              className="h-7 w-7 flex items-center justify-center rounded text-[var(--app-label)] hover:text-[var(--app-text)]"
              title="Deselect all"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ── 5. Main Content Area: Kanban or Table ───────────────────── */}
      {isLoading ? (
        <div className="bg-[var(--app-card)] border border-[var(--app-border)] rounded-lg p-16 flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-7 h-7 animate-spin text-[var(--app-label)]" />
          <p className="text-[13px] text-[var(--app-text-dim)]">Loading applications...</p>
        </div>
      ) : view === "kanban" ? (
        /* ── Kanban View (Only renders columns with >0 applications) ── */
        <div className="w-full min-w-0 max-w-full overflow-hidden">
          {activeKanbanColumns.length === 0 ? (
            <div className="py-16 text-center border border-dashed border-[var(--app-border)] rounded-lg bg-[var(--app-card)]">
              <p className="text-[13px] text-[var(--app-text-dim)]">
                {isFiltered ? "No applications match the active filters." : "No applications found."}
              </p>
              {activeFilterCount > 0 && (
                <button
                  onClick={handleClearFilters}
                  className="mt-2 text-[12px] text-[var(--app-text)] hover:underline font-medium"
                >
                  Clear all filters
                </button>
              )}
            </div>
          ) : (
            <div className="w-full overflow-x-auto pb-4 scrollbar-thin">
              <div className="flex gap-3 min-w-max pb-1">
                {activeKanbanColumns.map((col) => {
                  const colApps = groupedApps[col.id] || [];
                  const isOver = dragOverColumn === col.id;

                  return (
                    <div
                      key={col.id}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setDragOverColumn(col.id);
                      }}
                      onDragLeave={() => {
                        if (dragOverColumn === col.id) setDragOverColumn(null);
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        setDragOverColumn(null);
                        if (draggedAppId) {
                          // Dropping on Queued means "approve": only pending items can be queued for the extension.
                          if (col.id === "queued") approveMut.mutate(draggedAppId);
                          else updateStatusMut.mutate({ id: draggedAppId, payload: { status: col.id } });
                          setDraggedAppId(null);
                        }
                      }}
                      className={cn(
                        "w-[280px] shrink-0 bg-[var(--app-card)] border rounded-lg p-2.5 flex flex-col max-h-[76vh] transition-colors",
                        isOver
                          ? "border-[var(--app-border-strong)] bg-[var(--app-hover)]"
                          : "border-[var(--app-border)]"
                      )}
                    >
                      {/* Column Header */}
                      <div className="flex items-center justify-between pb-2 mb-2 border-b border-[var(--app-border)] shrink-0">
                        <span className="text-[12px] font-medium text-[var(--app-text)]">{col.label}</span>
                        <span className="px-1.5 py-0.2 rounded text-[11px] font-mono bg-[var(--app-nested)] text-[var(--app-label)] border border-[var(--app-border)]">
                          {(columnTotals?.[col.id] ?? colApps.length).toLocaleString()}
                        </span>
                      </div>

                      {/* Column Cards (Click navigates to /applications/[id]) */}
                      <div className="flex-1 overflow-y-auto space-y-2 pr-0.5 scrollbar-thin">
                        {colApps.map((app) => (
                          <div
                            key={app.id}
                            draggable
                            onDragStart={() => setDraggedAppId(app.id)}
                            onDragEnd={() => setDraggedAppId(null)}
                            onClick={() => router.push(`/applications/detail/?id=${app.id}`)}
                            className="p-3 bg-[var(--app-nested)] hover:bg-[var(--app-hover)] border border-[var(--app-border)] hover:border-[var(--app-border-strong)] rounded-md transition-all cursor-pointer relative group shadow-xs"
                          >
                            {/* Top Row: Score/Status & Action Menu */}
                            <div className="flex items-center justify-between gap-1 mb-2">
                              <div>
                                {app.match_score_at_apply ? (
                                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded border border-[var(--app-border-strong)] bg-[var(--app-card)] text-[var(--app-text)] font-medium">
                                    {Math.round(app.match_score_at_apply)}% Match
                                  </span>
                                ) : (
                                  <span className="text-[10px] font-medium px-1.5 py-0.5 rounded border border-[var(--app-border)] bg-[var(--app-card)] text-[var(--app-label)]">
                                    {getStatusLabel(app.status)}
                                  </span>
                                )}
                              </div>

                              {/* Card action menu */}
                              <div className="relative">
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setActiveMenuAppId((prev) => (prev === app.id ? null : app.id));
                                  }}
                                  className="w-5 h-5 flex items-center justify-center text-[var(--app-label)] hover:text-[var(--app-text)] rounded"
                                >
                                  <MoreHorizontal className="w-3.5 h-3.5" />
                                </button>

                                {activeMenuAppId === app.id && (
                                  <div
                                    onClick={(e) => e.stopPropagation()}
                                    className="absolute right-0 mt-1 w-36 py-1 bg-[var(--app-card)] border border-[var(--app-border-strong)] rounded-md shadow-xl z-30 text-[11px]"
                                  >
                                    <button
                                      onClick={() => {
                                        router.push(`/applications/detail/?id=${app.id}`);
                                        setActiveMenuAppId(null);
                                      }}
                                      className="w-full text-left px-3 py-1.5 hover:bg-[var(--app-hover)] text-[var(--app-text)]"
                                    >
                                      View Details
                                    </button>
                                    {app.job?.source_url && (
                                      <a
                                        href={app.job.source_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="w-full text-left px-3 py-1.5 hover:bg-[var(--app-hover)] text-[var(--app-text)] flex items-center justify-between"
                                      >
                                        <span>Job Posting</span>
                                        <ExternalLink className="w-3 h-3 text-[var(--app-label)]" />
                                      </a>
                                    )}
                                    <button
                                      onClick={() => {
                                        setDeleteConfirmId(app.id);
                                        setActiveMenuAppId(null);
                                      }}
                                      className="w-full text-left px-3 py-1.5 hover:bg-rose-500/10 text-rose-500 border-t border-[var(--app-border)]"
                                    >
                                      Delete
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Role & Company with Logo */}
                            <div className="flex items-start gap-2.5 mb-2.5">
                              <CompanyLogo companyName={app.company_snapshot} src={app.job?.company_logo_url} size="sm" />
                              <div className="min-w-0 flex-1">
                                <p
                                  className="text-[13px] font-medium text-[var(--app-text)] leading-snug line-clamp-2"
                                  title={app.job_title_snapshot}
                                >
                                  {app.job_title_snapshot || "Untitled Role"}
                                </p>
                                <p
                                  className="text-[11px] text-[var(--app-text-dim)] truncate mt-0.5"
                                  title={app.company_snapshot}
                                >
                                  {app.company_snapshot || "—"}
                                </p>
                              </div>
                            </div>

                            {/* Why it was not sent */}
                            {col.id === "failed" && app.bot_error && (
                              <p className="mb-2.5 line-clamp-2 text-[11px] leading-4 text-[var(--app-text-dim)]" title={app.bot_error}>
                                {app.bot_error.replace(/^UNVERIFIED: /, "")}
                              </p>
                            )}

                            {/* Bottom Row: Date & Action */}
                            <div className="flex items-center justify-between pt-2 border-t border-[var(--app-border)] text-[11px] text-[var(--app-label)]">
                              <span>{timeAgo(app.created_at)}</span>

                              {col.id === "pending_approval" && (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    approveMut.mutate(app.id);
                                  }}
                                  className="px-2 py-0.5 bg-[var(--app-text)] text-[var(--app-bg)] font-medium rounded text-[11px] hover:opacity-90 transition-opacity"
                                >
                                  Approve
                                </button>
                              )}
                              {col.id === "queued" && !canRun(app.job?.source) && app.job?.source_url && (
                                <a
                                  href={app.job.source_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={(e) => e.stopPropagation()}
                                  className="px-2 py-0.5 bg-[var(--app-card)] text-[var(--app-text)] border border-[var(--app-border)] hover:bg-[var(--app-hover)] rounded text-[11px] flex items-center gap-1 transition-colors"
                                  title="Applivo cannot apply on this site by itself. Opens the posting."
                                >
                                  <ExternalLink className="w-2.5 h-2.5" /> Apply on site
                                </a>
                              )}
                              {col.id === "queued" && canRun(app.job?.source) && (
                                <button
                                  disabled={applyMut.isPending}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (limited) toast.error(limited, { id: "daily-limit" });
                                    else applyMut.mutate(app.id);
                                  }}
                                  className="px-2 py-0.5 bg-[var(--app-card)] text-[var(--app-text)] border border-[var(--app-border)] hover:bg-[var(--app-hover)] rounded text-[11px] flex items-center gap-1 transition-colors"
                                  title="Fill in and submit this application"
                                >
                                  <Play className="w-2.5 h-2.5" /> Apply
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* ── Table View (Minimalist, scannable, no side drawer) ─────── */
        <div className="w-full min-w-0 bg-[var(--app-card)] border border-[var(--app-border)] rounded-lg overflow-hidden flex flex-col shadow-xs">
          <div className="w-full overflow-x-auto">
            <table className="w-full table-fixed text-left border-collapse min-w-[900px]">
              <thead>
                <tr className="border-b border-[var(--app-border)] bg-[var(--app-nested)] text-[11px] uppercase tracking-wider text-[var(--app-label)] font-medium">
                  {/* 1. Selection Checkbox */}
                  <th className="w-12 pl-5 pr-2 py-3.5 text-left">
                    <button
                      onClick={toggleSelectAll}
                      className="text-[var(--app-label)] hover:text-[var(--app-text)]"
                      title={allCurrentPageSelected ? "Deselect page" : "Select page"}
                    >
                      {allCurrentPageSelected ? (
                        <CheckSquare className="w-4 h-4 text-[var(--app-text)]" />
                      ) : (
                        <Square className="w-4 h-4 text-[var(--app-label)]" />
                      )}
                    </button>
                  </th>

                  {/* 2. Role & Company */}
                  <th className="px-5 py-3.5">Role & Company</th>

                  {/* 3. Status */}
                  <th className="px-5 py-3.5 w-[140px]">Status</th>

                  {/* 4. Match Score */}
                  <th className="px-5 py-3.5 w-[96px]">Match</th>

                  {/* 5. Date Added */}
                  <th className="px-5 py-3.5 w-[128px]">Date Added</th>

                  {/* 6. Recruiter */}
                  <th className="px-5 py-3.5 w-[160px]">Recruiter</th>

                  {/* 7. Actions */}
                  <th className="px-5 py-3.5 w-[148px] text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[var(--app-border)] text-[13px]">
                {data?.items?.map((app: Application) => {
                  const isSelected = selectedIds.includes(app.id);

                  return (
                    <tr
                      key={app.id}
                      onClick={() => router.push(`/applications/detail/?id=${app.id}`)}
                      className={cn(
                        "hover:bg-[var(--app-hover)] transition-colors cursor-pointer group",
                        isSelected && "bg-[var(--app-hover)]"
                      )}
                    >
                      {/* Checkbox */}
                      <td
                        className="pl-5 pr-2 py-4 text-left"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleSelectRow(app.id);
                        }}
                      >
                        <button className="text-[var(--app-label)] hover:text-[var(--app-text)]">
                          {isSelected ? (
                            <CheckSquare className="w-4 h-4 text-[var(--app-text)]" />
                          ) : (
                            <Square className="w-4 h-4 text-[var(--app-label)]" />
                          )}
                        </button>
                      </td>

                      {/* Role & Company with Logo */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3.5 min-w-0">
                          <CompanyLogo companyName={app.company_snapshot} src={app.job?.company_logo_url} size="sm" />
                          <div className="min-w-0 flex-1">
                            <p
                              className="font-medium text-[var(--app-text)] hover:underline truncate leading-tight"
                              title={app.job_title_snapshot}
                            >
                              {app.job_title_snapshot || "Untitled Role"}
                            </p>
                            <p
                              className="text-[12.5px] text-[var(--app-text-dim)] truncate mt-1"
                              title={app.company_snapshot}
                            >
                              {app.company_snapshot || "—"}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Status Badge (Neutral) */}
                      <td className="px-5 py-4">
                        <span className="inline-block px-2.5 py-1 text-[11.5px] font-medium rounded-md border border-[var(--app-border-strong)] bg-[var(--app-nested)] text-[var(--app-text)] whitespace-nowrap">
                          {getStatusLabel(app.status)}
                        </span>
                      </td>

                      {/* Match Score */}
                      <td className="px-5 py-4">
                        {app.match_score_at_apply ? (
                          <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[var(--app-nested)] border border-[var(--app-border)] text-[var(--app-text)] font-medium">
                            {Math.round(app.match_score_at_apply)}%
                          </span>
                        ) : (
                          <span className="text-[var(--app-label)] text-[12px]">—</span>
                        )}
                      </td>

                      {/* Date Added */}
                      <td className="px-5 py-4 text-[12.5px] text-[var(--app-text-dim)] whitespace-nowrap tabular-nums">
                        {formatDate(app.created_at)}
                      </td>

                      {/* Recruiter */}
                      <td className="px-5 py-4 text-[12.5px] text-[var(--app-text-dim)] truncate">
                        {app.recruiter_name ? (
                          <span title={`${app.recruiter_name} ${app.recruiter_email ? `(${app.recruiter_email})` : ""}`}>
                            {app.recruiter_name}
                          </span>
                        ) : (
                          <span className="text-[var(--app-label)]">—</span>
                        )}
                      </td>

                      {/* Actions */}
                      <td
                        className="px-5 py-4 text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex items-center justify-end gap-2">
                          {app.status === "pending_approval" ? (
                            <button
                              onClick={() => approveMut.mutate(app.id)}
                              className="h-6 px-2 bg-[var(--app-text)] text-[var(--app-bg)] text-[11px] font-medium rounded hover:opacity-90 transition-opacity"
                            >
                              Approve
                            </button>
                          ) : (
                            <button
                              onClick={() => router.push(`/applications/detail/?id=${app.id}`)}
                              className="h-6 px-2 bg-[var(--app-nested)] hover:bg-[var(--app-hover)] text-[var(--app-text)] text-[11px] font-medium rounded border border-[var(--app-border)] transition-colors"
                            >
                              View
                            </button>
                          )}

                          {app.job?.source_url ? (
                            <a
                              href={app.job.source_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="h-6 w-6 flex items-center justify-center text-[var(--app-label)] hover:text-[var(--app-text)] rounded hover:bg-[var(--app-hover)]"
                              title="Open original job posting"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          ) : (
                            <span className="h-6 w-6" aria-hidden />
                          )}

                          <button
                            onClick={() => setDeleteConfirmId(app.id)}
                            className="h-6 w-6 flex items-center justify-center text-[var(--app-label)] hover:text-rose-500 rounded hover:bg-rose-500/10"
                            title="Delete application"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}

                {data?.items?.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-12 text-center">
                      <p className="text-[13px] text-[var(--app-text-dim)]">
                        {isFiltered ? "No applications match the active filters." : "No applications found."}
                      </p>
                      {activeFilterCount > 0 && (
                        <button
                          onClick={handleClearFilters}
                          className="mt-2 text-[12px] text-[var(--app-text)] hover:underline font-medium"
                        >
                          Clear all filters
                        </button>
                      )}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls */}
          {data && (
            <div className="px-4 py-2.5 border-t border-[var(--app-border)] bg-[var(--app-nested)] flex flex-wrap items-center justify-between gap-3 text-[12px] text-[var(--app-text-dim)]">
              <div className="flex items-center gap-3">
                <span>
                  Showing {data.total > 0 ? (page - 1) * pageSize + 1 : 0}–
                  {Math.min(page * pageSize, data.total)} of {data.total} applications
                </span>

                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] text-[var(--app-label)]">Per page:</span>
                  <select
                    value={pageSize}
                    onChange={(e) => {
                      setPageSize(Number(e.target.value));
                      setPage(1);
                    }}
                    className="h-6 px-1.5 bg-[var(--app-card)] border border-[var(--app-border)] rounded text-[11px] text-[var(--app-text)] focus:outline-none"
                  >
                    <option value={20}>20</option>
                    <option value={50}>50</option>
                    <option value={100}>100</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="h-7 px-2.5 bg-[var(--app-card)] hover:bg-[var(--app-hover)] border border-[var(--app-border)] text-[var(--app-text)] rounded text-[12px] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <span className="px-2 text-[var(--app-text-dim)]">
                  Page {data.pages > 0 ? page : 0} of {data.pages || 0}
                </span>
                <button
                  onClick={() => setPage((p) => Math.min(data.pages, p + 1))}
                  disabled={page >= data.pages}
                  className="h-7 px-2.5 bg-[var(--app-card)] hover:bg-[var(--app-hover)] border border-[var(--app-border)] text-[var(--app-text)] rounded text-[12px] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── 6. Single Delete Confirmation Dialog ───────────────────── */}
      <ConfirmDialog open={Boolean(deleteConfirmId)} onOpenChange={(open) => { if (!open) setDeleteConfirmId(null); }} destructive busy={deleteMut.isPending}
        title="Delete this application?" description="The application and its history are removed. This cannot be undone."
        confirmLabel="Delete" onConfirm={() => { if (deleteConfirmId) deleteMut.mutate(deleteConfirmId); }} />

      {/* ── 7. Bulk Delete Confirmation Dialog ─────────────────────── */}
      <ConfirmDialog open={isBulkDeleting} onOpenChange={setIsBulkDeleting} destructive busy={bulkMut.isPending}
        title={`Delete ${selectedIds.length} ${selectedIds.length === 1 ? "application" : "applications"}?`} description="They are removed with their history. This cannot be undone."
        confirmLabel="Delete" onConfirm={() => bulkMut.mutate({ action: "delete", application_ids: selectedIds })} />
    </div>
  );
}
