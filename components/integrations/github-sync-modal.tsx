"use client";

import React, { useState, useEffect } from "react";
import { ConnectionDialog, Loading, PrimaryButton, QuietButton, Tick, choice, hint } from "@/components/integrations/connection-dialog";
import { Star, GitFork, ExternalLink, FolderGit2 } from "lucide-react";
import { integrationsApi } from "@/lib/api";
import { toast } from "sonner";
import { cn, getErrorMessage } from "@/lib/utils";

// The server accepts at most this many repositories per sync (MAX_SELECTED_REPOS in app/services/integrations/github.py).
const MAX_REPOS = 20;

interface RepositoryItem {
  name: string;
  full_name: string;
  description: string;
  html_url: string;
  language: string;
  stargazers_count: number;
  forks_count: number;
  topics: string[];
  updated_at: string;
}

interface GitHubSyncModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function GitHubSyncModal({
  open,
  onOpenChange,
  onSuccess,
}: GitHubSyncModalProps) {
  const [loading, setLoading] = useState(false);
  const [repos, setRepos] = useState<RepositoryItem[]>([]);
  const [selectedRepos, setSelectedRepos] = useState<Set<string>>(new Set());
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    if (open) {
      loadRepositories();
    }
  }, [open]);

  const loadRepositories = async () => {
    setLoading(true);
    try {
      const resp = await integrationsApi.githubRepos();
      const list = resp.data?.repositories || [];
      setRepos(list);
      // Start from the user's saved choice; only suggest a few when they have never chosen
      const saved: string[] = resp.data?.selected || [];
      const initial = new Set<string>(
        saved.filter((n) => list.some((r: RepositoryItem) => r.name === n)).slice(0, MAX_REPOS),
      );
      if (initial.size === 0) list.slice(0, 3).forEach((r: RepositoryItem) => initial.add(r.name));
      setSelectedRepos(initial);
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, "Failed to load GitHub repositories."));
    } finally {
      setLoading(false);
    }
  };

  const toggleRepo = (name: string) => {
    const next = new Set(selectedRepos);
    if (next.has(name)) {
      next.delete(name);
    } else if (next.size >= MAX_REPOS) {
      toast.error(`You can choose up to ${MAX_REPOS} repositories. Untick one to pick another.`);
      return;
    } else {
      next.add(name);
    }
    setSelectedRepos(next);
  };

  // Keeps what is already ticked, then fills up to the limit in list order (most recently updated first).
  const selectAll = () => {
    const next = new Set(Array.from(selectedRepos).slice(0, MAX_REPOS));
    for (const r of repos) {
      if (next.size >= MAX_REPOS) break;
      next.add(r.name);
    }
    setSelectedRepos(next);
    if (repos.length > MAX_REPOS) toast.message(`Selected the first ${MAX_REPOS}. That is the most one sync can use.`);
  };
  const atLimit = selectedRepos.size >= MAX_REPOS;

  const clearAll = () => {
    setSelectedRepos(new Set());
  };

  const handleSync = async () => {
    if (selectedRepos.size === 0) {
      toast.error("Please select at least one repository to enrich your profile.");
      return;
    }

    setSyncing(true);
    try {
      const resp = await integrationsApi.githubSync(Array.from(selectedRepos));
      toast.success(`Successfully enriched profile with ${resp.data?.result?.synced_count || selectedRepos.size} projects!`);
      onSuccess?.();
      onOpenChange(false);
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, "Failed to sync GitHub projects."));
    } finally {
      setSyncing(false);
    }
  };

  return (
    <ConnectionDialog
      open={open}
      onOpenChange={onOpenChange}
      logo="/logos/github.svg"
      title="GitHub"
      description="Choose the public projects Applivo may use as proof of your skills."
      size="lg"
      footer={
        <>
          <QuietButton onClick={() => onOpenChange(false)} disabled={syncing}>Cancel</QuietButton>
          <PrimaryButton onClick={handleSync} busy={syncing} disabled={selectedRepos.size === 0}>
            {syncing ? "Adding…" : `Add ${selectedRepos.size} ${selectedRepos.size === 1 ? "project" : "projects"}`}
          </PrimaryButton>
        </>
      }
    >

        {/* Toolbar */}
        <div className={cn(hint, "flex flex-wrap items-center justify-between gap-2")}>
          <span>
            Selected <strong className="text-[var(--app-text)]">{selectedRepos.size}</strong> of {repos.length} repositories
            <span className={atLimit ? "text-[var(--app-text)]" : undefined}> · up to {MAX_REPOS}</span>
          </span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={selectAll}
              className="text-[13px] font-medium text-[var(--app-text)] hover:underline"
            >
              {repos.length > MAX_REPOS ? `Select first ${MAX_REPOS}` : "Select all"}
            </button>
            <button
              type="button"
              onClick={clearAll}
              className="text-[13px] font-medium text-[var(--app-text)] hover:underline"
            >
              Clear
            </button>
          </div>
        </div>

        {/* Repositories Scrollable List */}
        <div className="space-y-2">
          {loading ? (
            <Loading text="Reading your projects from GitHub…" />
          ) : repos.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-1.5 py-10 text-[var(--app-text-dim)] text-center">
              <FolderGit2 className="w-6 h-6" />
              <p className="text-[13px] font-medium text-[var(--app-text)]">No public repositories found</p>
              <p className="max-w-xs text-[12px]">
                Ensure you have created public repositories on your connected GitHub account.
              </p>
            </div>
          ) : (
            repos.map((repo) => {
              const isSelected = selectedRepos.has(repo.name);
              const blocked = !isSelected && atLimit;
              return (
                <div
                  key={repo.name}
                  onClick={() => toggleRepo(repo.name)}
                  className={cn(choice(isSelected), "flex items-start gap-3 p-3 text-left", blocked ? "cursor-not-allowed opacity-50" : "cursor-pointer")}
                  aria-disabled={blocked}
                >
                  <Tick checked={isSelected} onCheckedChange={() => toggleRepo(repo.name)} aria-label={repo.name} className="mt-0.5" />
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-[13px] font-semibold text-[var(--app-text)]">
                        {repo.name}
                      </span>
                      <a
                        href={repo.html_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="shrink-0 p-0.5 text-[var(--app-text-dim)] hover:text-[var(--app-text)]"
                        title="View on GitHub"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>

                    {repo.description && (
                      <p className="line-clamp-2 text-[12px] leading-[18px]">
                        {repo.description}
                      </p>
                    )}

                    <div className="flex items-center gap-3 pt-0.5 text-[12px]">
                      {repo.language && (
                        <span className="flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-[var(--app-text-dim)]" />
                          {repo.language}
                        </span>
                      )}
                      {repo.stargazers_count > 0 && (
                        <span className="flex items-center gap-1">
                          <Star className="w-3 h-3" />
                          {repo.stargazers_count}
                        </span>
                      )}
                      {repo.forks_count > 0 && (
                        <span className="flex items-center gap-1">
                          <GitFork className="w-3 h-3" />
                          {repo.forks_count}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Security & Authenticity Footnote */}
        <p className={hint}>Read-only: Applivo can see your public profile and projects, and can never change them.</p>

    </ConnectionDialog>
  );
}
