"use client";

import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { agentApi } from "./api";
import { toast } from "sonner";
import { useAuth } from "./auth";

interface AgentStatus {
  is_running: boolean;
  current_task: string | null;
  last_run: string | null;
  next_run_at: string | null;
  tasks_today: number;
  tasks_succeeded: number;
  tasks_failed: number;
  jobs_found_today: number;
  applications_today: number;
}

interface PersistedTask {
  task: string;
  startedAt: number; // timestamp
}

interface AgentStatusContextType {
  status: AgentStatus | null;
  isLoading: boolean;
  isWorking: boolean;
  currentTask: string | null;
  /** Still in the step before the task itself: the extension reads what was already applied to. */
  preparing: boolean;
  /** `before` runs first, while the button already shows the task as running. */
  runTask: (taskType: string, before?: () => Promise<void>) => Promise<void>;
  isMutating: boolean;
}

const STORAGE_KEY = "applivo_agent_task";
const MAX_TASK_AGE_MS = 30 * 60 * 1000; // 30 minutes safety cap

function readStoredTask(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: PersistedTask = JSON.parse(raw);
    const age = Date.now() - parsed.startedAt;
    if (age > MAX_TASK_AGE_MS) {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return parsed.task;
  } catch {
    localStorage.removeItem(STORAGE_KEY);
    return null;
  }
}

function writeStoredTask(task: string | null) {
  if (typeof window === "undefined") return;
  if (!task) {
    localStorage.removeItem(STORAGE_KEY);
    return;
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ task, startedAt: Date.now() }));
}

/** Everything a task can change. Matched by the first part of the key, so filtered lists are included. */
const CHANGED = ["dashboard", "queue-status", "jobs", "applications", "applications-stats", "quota-usage", "analytics-perf"];

interface FinishedTask { task_type: string; status: string; result?: Record<string, unknown> | null }

function outcome({ task_type, status, result }: FinishedTask): string | null {
  if (status.toUpperCase() === "FAILED") return null;
  const r = (result ?? {}) as Record<string, number | boolean | undefined>;
  const n = (key: string) => Number(r[key] ?? 0);
  const some = (count: number, one: string, many = one + "s") => `${count} ${count === 1 ? one : many}`;
  switch (task_type.toUpperCase()) {
    case "SCRAPE_JOBS": {
      if (r.refresh_failed) {          // never call these new: say how old they are
        const hours = Math.max(1, Math.round((Date.now() - Date.parse(String((result ?? {}).collected_at ?? ""))) / 3_600_000)) || 0;
        return `Internshala could not be reached just now. ${n("jobs_new") ? `Added ${some(n("jobs_new"), "job")}` : "The jobs you have are"} from ${hours ? `about ${some(hours, "hour")} ago` : "an earlier visit"}. Try again later.`;
      }
      return (n("jobs_new") ? `${some(n("jobs_new"), "new job")} found` : "No new jobs right now") + (n("already_applied") ? `. ${n("already_applied")} you already applied to were left out.` : ".");
    }
    case "ANALYZE_JOB":
      return r.budget_exhausted && !n("analyzed") ? "Your AI limit is used up for now." : (n("analyzed") ? `${some(n("analyzed"), "job")} analyzed.` : "Every job is already analyzed.") + (n("no_details") ? ` ${some(n("no_details"), "job")} without a description could not be scored.` : "");
    case "ANALYZE_AND_QUEUE": {
      const left = [n("already_applied") && `${n("already_applied")} already applied`, n("other_city") && `${n("other_city")} in another city`, n("not_scored") && `${n("not_scored")} not analyzed yet`].filter(Boolean);
      return (n("queued") ? `${some(n("queued"), "job")} queued` : "Nothing new to queue") + (left.length ? `. Left out: ${left.join(", ")}.` : ".");
    }
    default:
      return null;
  }
}

const AgentStatusContext = createContext<AgentStatusContextType | null>(null);

export function AgentStatusProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  // Restore optimistic task from localStorage on mount so it survives
  // page navigation, hard refreshes, and tab switches.
  const [optimisticTask, setOptimisticTask] = useState<string | null>(readStoredTask);

  // From the click until the server says it is finished. It lives here, above the pages, so moving between pages keeps it.
  const run = useRef<{ phase: "starting" | "started"; since: number } | null>(optimisticTask ? { phase: "started", since: 0 } : null);
  const lastRefresh = useRef(0);
  const [preparing, setPreparing] = useState(false);

  const refreshLists = useCallback(() => {
    lastRefresh.current = Date.now();
    void queryClient.invalidateQueries({ predicate: (q) => CHANGED.includes(String(q.queryKey[0])) });
  }, [queryClient]);

  const { data: status, isLoading, dataUpdatedAt } = useQuery({
    queryKey: ["agent-status"],
    queryFn: () => agentApi.status().then((r) => r.data),
    staleTime: 2000,
    enabled: !!user,
    refetchInterval: (query) => {
      if (!user) return false;
      const data = query.state.data as AgentStatus | undefined;
      return data?.is_running || run.current ? 1000 : 10000;
    },
  });

  // Sync optimisticTask with backend status and localStorage
  useEffect(() => {
    if (!status) return;

    if (status.is_running) {
      if (run.current?.phase !== "starting") run.current ??= { phase: "started", since: 0 };
      if (status.current_task) {
        setOptimisticTask(status.current_task);
        writeStoredTask(status.current_task);
      }
      if (Date.now() - lastRefresh.current > 5000) refreshLists();        // counts and lists grow while it works
      return;
    }

    // Not running. An answer from before the start says nothing about this run.
    if (run.current && (run.current.phase === "starting" || dataUpdatedAt < run.current.since)) return;
    const mine = !!run.current?.since;
    if (run.current) {
      run.current = null;
      refreshLists();
      if (mine) {
        void agentApi.tasks({ limit: 1 }).then(({ data }) => {
          const task = (data as FinishedTask[])[0];
          if (!task) return;
          const text = outcome(task);
          if (text) toast.success(text, { id: "agent-task-done" });
          else if (task.status.toUpperCase() === "FAILED") toast.error("This task did not finish. Please try again.", { id: "agent-task-done" });
        }).catch(() => {});
      }
    }
    setOptimisticTask(null);
    writeStoredTask(null);
  }, [status, dataUpdatedAt, refreshLists]);

  const runMutation = useMutation({
    mutationFn: async (variables: { taskType: string; before?: () => Promise<void> }) => {
      if (variables.before) {
        setPreparing(true);
        try { await variables.before().catch(() => {}); } finally { setPreparing(false); }
      }
      return agentApi.run({ task_type: variables.taskType });
    },
    onSuccess: () => {
      run.current = { phase: "started", since: Date.now() };
      queryClient.invalidateQueries({ queryKey: ["agent-status"] });
    },
    onError: (err: unknown) => {
      const response = (err as { response?: { status?: number; data?: { detail?: string } } } | null)?.response;
      const status = response?.status;
      if (status === 403) {
        toast.error("This needs a plan.", {
          id: "agent-needs-plan",
          description: "Choose a plan to find, match and apply to jobs.",
          action: { label: "See plans", onClick: () => { window.location.href = "/subscription"; } },
        });
      } else if (status === 409) {
        run.current = { phase: "started", since: 0 };           // already running, started elsewhere: follow that one
        void queryClient.invalidateQueries({ queryKey: ["agent-status"] });
        return;
      } else {
        toast.error(status === 429 && typeof response?.data?.detail === "string" ? response.data.detail : "Could not start this task. Please try again.");      // the daily limit, or too many starts in an hour
      }
      run.current = null;
      // Clear stored task on error so UI doesn't stay stuck
      setOptimisticTask(null);
      writeStoredTask(null);
    },
  });

  const runTask = useCallback(
    async (taskType: string, before?: () => Promise<void>) => {
      run.current = { phase: "starting", since: 0 };
      setOptimisticTask(taskType);
      writeStoredTask(taskType);
      await runMutation.mutateAsync({ taskType, before });
    },
    [runMutation]
  );

  // Backend returns uppercase enum values (SCRAPE_JOBS) but frontend keys are lowercase
  const normalizeTask = (task: string | null): string | null => {
    if (!task) return null;
    const map: Record<string, string> = {
      scrape_jobs: "scrape_jobs",
      analyze_jobs: "analyze_jobs",
      analyze_job: "analyze_jobs",
      queue_jobs: "queue_jobs",
      analyze_and_queue: "queue_jobs",
      apply_queued: "apply_queued",
      apply_que: "apply_queued",
      // Uppercase variants from backend enum
      SCRAPE_JOBS: "scrape_jobs",
      ANALYZE_JOB: "analyze_jobs",
      ANALYZE_AND_QUEUE: "queue_jobs",
      APPLY_QUEUED: "apply_queued",
    };
    return map[task] || task.toLowerCase();
  };

  const currentTaskLabel = normalizeTask(status?.current_task || optimisticTask || null);
  const isWorking = !!status?.is_running || runMutation.isPending || !!currentTaskLabel;

  return (
    <AgentStatusContext.Provider
      value={{
        status: status || null,
        isLoading,
        isWorking,
        currentTask: currentTaskLabel,
        preparing,
        runTask,
        isMutating: runMutation.isPending,
      }}
    >
      {children}
    </AgentStatusContext.Provider>
  );
}

export function useAgentStatus() {
  const context = useContext(AgentStatusContext);
  if (!context) {
    throw new Error("useAgentStatus must be used within an AgentStatusProvider");
  }
  return context;
}
