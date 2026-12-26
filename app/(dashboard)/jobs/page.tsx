"use client";

import { limitMessage } from "@/lib/daily-limit";
import { useSubscription } from "@/lib/subscription";
import { useState, useEffect, useMemo, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { jobsApi, applicationsApi } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { getErrorMessage, cn } from "@/lib/utils";
import { sourceOptions } from "@/lib/job-sources";
import {
  X,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";
import { JobSearchBar } from "@/components/jobs/job-search-bar";
import { JobResultsToolbar } from "@/components/jobs/job-results-toolbar";
import { JobFilterSidebar, type FilterState } from "@/components/jobs/job-filter-sidebar";
import { JobRow } from "@/components/jobs/job-row";
import { JobDetailsDrawer } from "@/components/jobs/job-details-drawer";

// Modular architecture: CompanyLogo, Building2, Match details used in standardized subcomponents

export default function JobsPage() {
  const qc = useQueryClient();
  const { user } = useAuth();

  // Source filter: only the platforms the backend says this user's CURRENT plan allows.
  const { data: sourcesResp } = useQuery({
    queryKey: ["job-sources", user?.id],
    queryFn: () => jobsApi.sources().then((r) => r.data),
    staleTime: 30_000,
    refetchOnWindowFocus: true,
    enabled: !!user?.id,
  });
  const SOURCES = useMemo(() => sourceOptions(sourcesResp?.sources), [sourcesResp]);

  // Storage key for user-saved jobs
  const savedStorageKey = useMemo(
    () => `applivo_saved_jobs_${user?.id || "guest"}`,
    [user?.id]
  );
  const [savedJobsMap, setSavedJobsMap] = useState<Record<string, any>>({});
  const [viewSavedOnly, setViewSavedOnly] = useState(false);

  // Load saved jobs from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(savedStorageKey);
      if (stored) {
        setSavedJobsMap(JSON.parse(stored));
      }
    } catch {
      // ignore
    }
  }, [savedStorageKey]);

  // Persist save toggle
  const toggleSaveJob = useCallback(
    (job: any) => {
      setSavedJobsMap((prev) => {
        const next = { ...prev };
        if (next[job.id]) {
          delete next[job.id];
          toast.info("Removed from saved jobs");
        } else {
          next[job.id] = job;
          toast.success("Job saved to your bookmarks!");
        }
        try {
          localStorage.setItem(savedStorageKey, JSON.stringify(next));
        } catch {}
        return next;
      });
    },
    [savedStorageKey]
  );

  // Filter & Search states
  const [filters, setFilters] = useState<FilterState>({
    source: "",
    job_type: "",
    work_mode: "",
    min_match_score: 0,
    keyword: "",
    location: "",
    status: "",
    sort_by: "match_score",
    experience_level: "",
    salary_min: 0,
  });

  const [searchInput, setSearchInput] = useState("");
  const [locationInput, setLocationInput] = useState("");
  const [page, setPage] = useState(1);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [selectedJob, setSelectedJob] = useState<any | null>(null);
  // /jobs?job=<id> opens that job, e.g. from an application
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("job");
    if (!id) return;
    window.history.replaceState(null, "", window.location.pathname);
    jobsApi.get(id).then((r) => setSelectedJob(r.data)).catch(() => toast.error("This job is no longer in your list."));
  }, []);

  // A search typed in the extension's card arrives as /jobs?q=…
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("q");
    if (q) setSearchInput(q.slice(0, 120));
  }, []);

  // Debounce search input and location input (300ms)
  useEffect(() => {
    const handler = setTimeout(() => {
      setFilters((f) => ({
        ...f,
        keyword: searchInput,
        location: locationInput,
      }));
      setPage(1);
    }, 300);
    return () => clearTimeout(handler);
  }, [searchInput, locationInput]);

  // Query jobs from API
  const {
    data,
    isLoading,
    isRefetching,
    refetch,
    isError,
  } = useQuery({
    queryKey: ["jobs", filters, page],
    queryFn: () =>
      jobsApi
        .list({
          ...filters,
          page,
          page_size: 25,
          min_match_score: filters.min_match_score || undefined,
          location: filters.location || undefined,
          experience_level: filters.experience_level || undefined,
        })
        .then((r) => r.data),
  });

  // Query user applications to reflect applied/queued state
  const { data: userApplications } = useQuery({
    queryKey: ["user-applications"],
    queryFn: () => applicationsApi.list({ page_size: 100 }).then((r) => r.data),
    staleTime: 30_000,
  });

  const appliedJobStatusMap = useMemo(() => {
    const map: Record<string, string> = {};
    if (userApplications?.items) {
      for (const app of userApplications.items) {
        if (app.job_id) {
          map[app.job_id] = app.status;
        }
      }
    }
    return map;
  }, [userApplications]);

  // Mutations
  const { quota } = useSubscription();
  /** Says so and stops, once today's applications are used up. */
  const stopAtLimit = () => {
    const limited = limitMessage(quota);
    if (limited) toast.error(limited, { id: "daily-limit" });
    return !!limited;
  };

  const applyMutation = useMutation({
    mutationFn: (jobId: string) =>
      applicationsApi.create({ job_id: jobId, method: "auto_bot" }),
    onSuccess: () => {
      toast.success("Application queued for the Applivo agent!");
      qc.invalidateQueries({ queryKey: ["jobs"] });
      qc.invalidateQueries({ queryKey: ["user-applications"] });
    },
    onError: (err: any) =>
      toast.error(err?.response?.data?.detail ?? "Failed to queue application"),
  });

  const analyzeMutation = useMutation({
    mutationFn: (jobId: string) => jobsApi.analyze(jobId),
    onSuccess: (res, jobId) => {
      toast.success("AI match score analysis queued!");
      qc.invalidateQueries({ queryKey: ["jobs"] });
      if (selectedJob?.id === jobId) {
        jobsApi.get(jobId).then((r) => setSelectedJob(r.data)).catch(() => {});
      }
    },
    onError: (err: any) =>
      toast.error(err?.response?.data?.detail ?? "Failed to trigger analysis"),
  });

  // Manual Discovery / Scrape
  const [isScraping, setIsScraping] = useState(false);
  const handleTriggerScrape = async () => {
    if (isScraping || stopAtLimit()) return;
    setIsScraping(true);
    try {
      const src = filters.source || undefined;
      const res = await jobsApi.scrape(src);
      toast.success(
        res?.data?.message || `Job discovery started for ${src || "all allowed platforms"}.`
      );
      setTimeout(() => refetch(), 2500);
    } catch (err: any) {
      toast.error(getErrorMessage(err, "Failed to trigger job discovery"));
    } finally {
      setIsScraping(false);
    }
  };

  // CSV Export
  const [isExporting, setIsExporting] = useState(false);
  const handleExportCSV = async (scope: "matching" | "all" = "matching") => {
    if (isExporting) return;
    setIsExporting(true);
    try {
      const exportParams: Record<string, unknown> = {
        scope,
        sort_by: filters.sort_by,
      };
      if (scope === "matching") {
        if (filters.source) exportParams.source = filters.source;
        if (filters.job_type) exportParams.job_type = filters.job_type;
        if (filters.work_mode) exportParams.work_mode = filters.work_mode;
        if (filters.min_match_score > 0) exportParams.min_match_score = filters.min_match_score;
        if (filters.keyword) exportParams.keyword = filters.keyword;
        if (filters.location) exportParams.location = filters.location;
        if (filters.status) exportParams.status = filters.status;
      }
      const response = await jobsApi.exportCsv(exportParams);
      const blob = new Blob([response.data], { type: "text/csv;charset=utf-8;" });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `applivo-jobs-${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.success("Jobs CSV exported successfully!");
    } catch (err: any) {
      toast.error(err?.response?.data?.detail ?? "Failed to export CSV");
    } finally {
      setIsExporting(false);
    }
  };

  // Filter setters
  const updateFilter = (key: keyof FilterState, val: any) => {
    setFilters((f) => ({ ...f, [key]: val }));
    setPage(1);
  };

  const clearAllFilters = () => {
    setSearchInput("");
    setLocationInput("");
    setFilters({
      source: "",
      job_type: "",
      work_mode: "",
      min_match_score: 0,
      keyword: "",
      location: "",
      status: "",
      sort_by: "match_score",
      experience_level: "",
      salary_min: 0,
    });
    setViewSavedOnly(false);
    setPage(1);
  };

  // Active filter count
  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.job_type) count++;
    if (filters.work_mode) count++;
    if (filters.experience_level) count++;
    if ((filters.salary_min || 0) > 0) count++;
    if (filters.location) count++;
    if (filters.source) count++;
    return count;
  }, [filters]);

  // Displayed jobs: saved or API items
  const displayedJobs = useMemo(() => {
    let list = viewSavedOnly ? Object.values(savedJobsMap) : (data?.items ?? []);
    if (viewSavedOnly && (filters.keyword || filters.location)) {
      const kw = filters.keyword.toLowerCase();
      const loc = filters.location.toLowerCase();
      list = list.filter((j: any) => {
        const matchesKw =
          !kw ||
          j.title?.toLowerCase().includes(kw) ||
          j.company_name?.toLowerCase().includes(kw) ||
          j.description_clean?.toLowerCase().includes(kw);
        const matchesLoc =
          !loc || j.location?.toLowerCase().includes(loc);
        return matchesKw && matchesLoc;
      });
    }
    // "With salary only" filter
    if (filters.salary_min && filters.salary_min > 0) {
      list = list.filter(
        (j: any) =>
          (j.salary_max != null && j.salary_max > 0) ||
          (j.salary_min != null && j.salary_min > 0)
      );
    }
    return list;
  }, [viewSavedOnly, savedJobsMap, data?.items, filters.keyword, filters.location, filters.salary_min]);

  const savedCount = Object.keys(savedJobsMap).length;
  const totalResults = viewSavedOnly ? displayedJobs.length : data?.total ?? 0;

  return (
    <div className="w-full h-full flex flex-col min-h-0">
      {/* ── 1. Very Compact Search Bar (~50px height, shrink-0 pinned) ── */}
      <div className="shrink-0 pb-3">
        <JobSearchBar
          searchInput={searchInput}
          onSearchChange={setSearchInput}
          locationInput={locationInput}
          onLocationChange={setLocationInput}
          onSubmit={() => {
            setFilters((f) => ({ ...f, keyword: searchInput, location: locationInput }));
            setPage(1);
          }}
        />
      </div>

      {/* ── 2. Desktop Two-Column Layout (Fixed Narrow Filter Sidebar + Viewport-Aware Scrollable Results) ── */}
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row gap-6 lg:gap-8 items-stretch overflow-hidden">
        {/* Left Column: Fixed Minimal Filter Sidebar (205px desktop, pinned, scrolls internally only if content exceeds height) */}
        <div className="hidden lg:flex flex-col w-[224px] shrink-0 h-full overflow-y-auto pr-1">
          <JobFilterSidebar
            filters={filters}
            activeCount={activeFilterCount}
            onUpdateFilter={updateFilter}
            onClearAll={clearAllFilters}
          />
        </div>

        {/* Right Column: Toolbar + Scrollable Results + Pagination */}
        <div className="flex-1 min-w-0 h-full flex flex-col min-h-0">
          {/* Results Toolbar & Active Filter Chips (shrink-0 so they remain pinned) */}
          <div className="shrink-0 space-y-3 pb-4">
            <JobResultsToolbar
              totalResults={totalResults}
              viewSavedOnly={viewSavedOnly}
              savedCount={savedCount}
              onToggleSavedOnly={() => setViewSavedOnly(!viewSavedOnly)}
              sortBy={filters.sort_by}
              onSortChange={(val) => updateFilter("sort_by", val)}
              activeFilterCount={activeFilterCount}
              onOpenMobileFilters={() => setShowMobileFilters(true)}
              onRefresh={() => refetch()}
              isRefetching={isRefetching}
              onExport={() => handleExportCSV("matching")}
              isExporting={isExporting}
              onDiscover={handleTriggerScrape}
              isScraping={isScraping}
              searchKeyword={filters.keyword}
              sources={SOURCES.filter((s) => s.value !== "remoteok")}
              source={filters.source}
              onSourceChange={(val) => { updateFilter("source", val); setPage(1); }}
            />

            {/* Active Filter Chips Strip (Subtle pills with 'x' to dismiss) */}
            {activeFilterCount > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                {filters.job_type && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-[var(--app-nested)] border border-[var(--app-border)] text-[var(--app-text)]">
                    Type: {filters.job_type.replace("_", " ")}
                    <button
                      onClick={() => updateFilter("job_type", "")}
                      className="hover:opacity-75 cursor-pointer"
                      aria-label="Remove job type filter"
                    >
                      <X className="w-2.5 h-2.5" />
                    </button>
                  </span>
                )}
                {filters.work_mode && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-[var(--app-nested)] border border-[var(--app-border)] text-[var(--app-text)]">
                    Mode: {filters.work_mode}
                    <button
                      onClick={() => updateFilter("work_mode", "")}
                      className="hover:opacity-75 cursor-pointer"
                      aria-label="Remove mode filter"
                    >
                      <X className="w-2.5 h-2.5" />
                    </button>
                  </span>
                )}
                {filters.experience_level && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-[var(--app-nested)] border border-[var(--app-border)] text-[var(--app-text)]">
                    Level: {filters.experience_level}
                    <button
                      onClick={() => updateFilter("experience_level", "")}
                      className="hover:opacity-75 cursor-pointer"
                      aria-label="Remove experience filter"
                    >
                      <X className="w-2.5 h-2.5" />
                    </button>
                  </span>
                )}
                {filters.salary_min != null && filters.salary_min > 0 && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-[var(--app-nested)] border border-[var(--app-border)] text-[var(--app-text)]">
                    With salary only
                    <button
                      onClick={() => updateFilter("salary_min", 0)}
                      className="hover:opacity-75 cursor-pointer"
                      aria-label="Remove salary filter"
                    >
                      <X className="w-2.5 h-2.5" />
                    </button>
                  </span>
                )}
                {filters.location && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-[var(--app-nested)] border border-[var(--app-border)] text-[var(--app-text)]">
                    Location: {filters.location}
                    <button
                      onClick={() => {
                        setLocationInput("");
                        updateFilter("location", "");
                      }}
                      className="hover:opacity-75 cursor-pointer"
                      aria-label="Remove location filter"
                    >
                      <X className="w-2.5 h-2.5" />
                    </button>
                  </span>
                )}
                <button
                  onClick={clearAllFilters}
                  className="text-[11px] text-[var(--app-label)] hover:text-[var(--app-text)] underline underline-offset-2 ml-1 cursor-pointer"
                >
                  Clear all
                </button>
              </div>
            )}
          </div>

          {/* ── Scrollable Results List (Only this area scrolls vertically on desktop) ── */}
          <div className="flex-1 min-h-0 overflow-y-auto pr-0.5">
            {isLoading ? (
              <div
                className="rounded-xl border border-[var(--app-border)] bg-[var(--app-card)] divide-y divide-[var(--app-border)] overflow-hidden shadow-2xs"
                aria-busy="true"
              >
                {[...Array(6)].map((_, i) => (
                  <div
                    key={i}
                    className="px-4 py-3 flex items-center justify-between gap-4 animate-pulse"
                  >
                    <div className="flex items-center gap-3 flex-1">
                      <div className="w-10 h-10 rounded-xl bg-[var(--app-nested)] shrink-0" />
                      <div className="space-y-1.5 flex-1">
                        <div className="h-3.5 w-1/3 rounded bg-[var(--app-nested)]" />
                        <div className="h-2.5 w-1/2 rounded bg-[var(--app-nested)]" />
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <div className="h-3 w-16 rounded bg-[var(--app-nested)]" />
                      <div className="h-7 w-16 rounded bg-[var(--app-nested)]" />
                    </div>
                  </div>
                ))}
              </div>
            ) : isError ? (
              <div className="py-12 text-center border border-dashed border-[var(--app-border)] rounded-xl p-6 bg-[var(--app-card)]">
                <AlertCircle className="w-5 h-5 text-red-500 mx-auto mb-2" />
                <p className="text-[13.5px] font-semibold text-[var(--app-text)]">
                  Couldn&apos;t load job listings
                </p>
                <p className="text-[12px] text-[var(--app-text-dim)] mt-1 mb-3">
                  Please check your network connection and try again.
                </p>
                <button
                  onClick={() => refetch()}
                  className="h-7 px-3 rounded-md bg-[var(--app-text)] text-[var(--app-bg)] text-[12px] font-medium cursor-pointer shadow-xs"
                >
                  Retry
                </button>
              </div>
            ) : displayedJobs.length === 0 ? (
              <div className="py-12 text-center border border-dashed border-[var(--app-border)] rounded-xl p-6 bg-[var(--app-card)]">
                <p className="text-[14px] font-semibold text-[var(--app-text)]">
                  {viewSavedOnly
                    ? "No saved jobs yet"
                    : filters.keyword || filters.location
                    ? "No matching jobs found"
                    : "No opportunities available"}
                </p>
                <p className="text-[12px] text-[var(--app-text-dim)] mt-1 max-w-sm mx-auto">
                  {viewSavedOnly
                    ? "Click the bookmark icon on any job to save it for quick access."
                    : "Try clearing search keywords or discovering new jobs across platforms."}
                </p>
                <div className="mt-4 flex items-center justify-center gap-2">
                  <button
                    onClick={viewSavedOnly ? () => setViewSavedOnly(false) : clearAllFilters}
                    className="h-7 px-3 rounded-md border border-[var(--app-border)] bg-[var(--app-nested)] text-[11.5px] font-medium text-[var(--app-text)] hover:bg-[var(--app-hover)] cursor-pointer"
                  >
                    {viewSavedOnly ? "Browse All Jobs" : "Reset Filters"}
                  </button>
                  <button
                    onClick={handleTriggerScrape}
                    disabled={isScraping}
                    className="h-7 px-3 rounded-md bg-[var(--app-text)] text-[var(--app-bg)] text-[11.5px] font-medium inline-flex items-center justify-center cursor-pointer shadow-xs hover:opacity-90 transition-opacity"
                  >
                    <span>Discover Opportunities</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-[var(--app-border)] bg-[var(--app-card)] divide-y divide-[var(--app-border)] overflow-hidden shadow-2xs">
                {displayedJobs.map((job: any) => {
                  const isSaved = Boolean(savedJobsMap[job.id]);
                  const appStatus = appliedJobStatusMap[job.id];
                  const isApplying =
                    applyMutation.isPending && applyMutation.variables === job.id;

                  return (
                    <JobRow
                      key={job.id}
                      job={job}
                      isSaved={isSaved}
                      appStatus={appStatus}
                      isApplying={isApplying}
                      onSelect={() => {
                        setSelectedJob(job);
                        if (!job.description_clean || job.description_clean.trim().length < 50) {
                          jobsApi
                            .get(job.id)
                            .then((res) => {
                              if (res?.data) {
                                setSelectedJob((prev: any) =>
                                  prev?.id === job.id ? res.data : prev
                                );
                              }
                            })
                            .catch(() => {});
                        }
                      }}
                      onToggleSave={() => toggleSaveJob(job)}
                      onApply={() => { if (!stopAtLimit()) applyMutation.mutate(job.id); }}
                    />
                  );
                })}
              </div>
            )}
          </div>

          {/* ── 3. Server-Side Pagination (shrink-0 pinned below the list) ── */}
          {!viewSavedOnly && data && data.pages > 1 && (
            <div className="shrink-0 pt-2 pb-0.5">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-[12px]">
                <span className="text-[var(--app-text-dim)]">
                  Showing {(page - 1) * 25 + 1}–{Math.min(page * 25, data.total)} of{" "}
                  {data.total.toLocaleString()} opportunities
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="h-7 px-2.5 bg-[var(--app-card)] hover:bg-[var(--app-hover)] border border-[var(--app-border)] rounded-md text-[var(--app-text)] transition-colors disabled:opacity-40 disabled:cursor-not-allowed font-medium cursor-pointer"
                  >
                    ← Prev
                  </button>
                  <span className="px-2 text-[var(--app-text)] font-semibold tabular-nums">
                    Page {page} of {data.pages}
                  </span>
                  <button
                    onClick={() => setPage((p) => Math.min(data.pages, p + 1))}
                    disabled={page === data.pages}
                    className="h-7 px-2.5 bg-[var(--app-card)] hover:bg-[var(--app-hover)] border border-[var(--app-border)] rounded-md text-[var(--app-text)] transition-colors disabled:opacity-40 disabled:cursor-not-allowed font-medium cursor-pointer"
                  >
                    Next →
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── 5. Mobile Filter Drawer ── */}
      {showMobileFilters && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setShowMobileFilters(false)}
          />
          <div className="relative z-10 w-full max-w-xs bg-[var(--app-card)] p-4 h-full overflow-y-auto ml-auto flex flex-col justify-between shadow-2xl">
            <div>
              <div className="flex items-center justify-between pb-2 border-b border-[var(--app-border)]">
                <span className="font-bold text-[14px] text-[var(--app-text)]">Filters</span>
                <button
                  onClick={() => setShowMobileFilters(false)}
                  className="p-1 text-[var(--app-label)] hover:text-[var(--app-text)] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="mt-3">
                <JobFilterSidebar
                  filters={filters}
                  activeCount={activeFilterCount}
                  onUpdateFilter={updateFilter}
                  onClearAll={clearAllFilters}
                  onCloseMobile={() => setShowMobileFilters(false)}
                />
              </div>
            </div>
            <button
              onClick={() => setShowMobileFilters(false)}
              className="mt-4 w-full h-9 rounded-lg bg-[var(--app-text)] text-[var(--app-bg)] font-semibold text-[12.5px] cursor-pointer shadow-xs"
            >
              Apply Filters
            </button>
          </div>
        </div>
      )}

      {/* ── 6. Job Details Slide-Over Drawer ── */}
      <JobDetailsDrawer
        job={selectedJob}
        isSaved={selectedJob ? Boolean(savedJobsMap[selectedJob.id]) : false}
        appStatus={selectedJob ? appliedJobStatusMap[selectedJob.id] : null}
        isApplying={
          selectedJob
            ? applyMutation.isPending && applyMutation.variables === selectedJob.id
            : false
        }
        isAnalyzing={
          selectedJob
            ? analyzeMutation.isPending && analyzeMutation.variables === selectedJob.id
            : false
        }
        onClose={() => setSelectedJob(null)}
        onToggleSave={() => selectedJob && toggleSaveJob(selectedJob)}
        onApply={() => { if (selectedJob && !stopAtLimit()) applyMutation.mutate(selectedJob.id); }}
        onAnalyze={() => { if (selectedJob && !stopAtLimit()) analyzeMutation.mutate(selectedJob.id); }}
      />
    </div>
  );
}
