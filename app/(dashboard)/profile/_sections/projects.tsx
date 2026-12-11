"use client";

import React, { useState } from "react";
import {
  FolderGit2,
  Plus,
  Edit3,
  Trash2,
  ExternalLink,
  Calendar,
  Check,
  Bookmark,
  Loader2,
  Code2,
  Layers,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { buttonCls, primaryBtnCls, inputCls, ConfirmDialog } from "@/components/settings/controls";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

function GitHubIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
    </svg>
  );
}

function sanitizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (!/^https?:\/\//i.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return trimmed;
}

export interface ProjectItem {
  name: string;
  short_description?: string;
  description?: string;
  technologies?: string[] | string;
  github_url?: string;
  github?: string; // backwards compatibility
  live_url?: string;
  demo?: string; // backwards compatibility
  image_url?: string;
  start_date?: string;
  end_date?: string;
  is_featured?: boolean;
}

interface ProjectsSectionProps {
  projectsList: ProjectItem[];
  onUpdate: (data: Record<string, any>) => Promise<any>;
  isUpdating: boolean;
}

export function ProjectsSection({
  projectsList = [],
  onUpdate,
  isUpdating,
}: ProjectsSectionProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [deleteIndex, setDeleteIndex] = useState<number | null>(null);

  const [form, setForm] = useState({
    name: "",
    short_description: "",
    description: "",
    technologies: "",
    github_url: "",
    live_url: "",
    start_date: "",
    end_date: "",
    is_featured: false,
  });

  const openAdd = () => {
    setEditingIndex(null);
    setForm({
      name: "",
      short_description: "",
      description: "",
      technologies: "",
      github_url: "",
      live_url: "",
      start_date: "",
      end_date: "",
      is_featured: false,
    });
    setIsModalOpen(true);
  };

  const openEdit = (index: number) => {
    const item = projectsList[index];
    if (!item) return;
    setEditingIndex(index);

    // Imported projects may use other keys (title/link/url/tech_stack/date): the server normalizes them on load,
    // and these fallbacks keep the form filled even for an entry that has not been through it.
    const raw = item as ProjectItem & Record<string, unknown>;
    const str = (v: unknown) => (typeof v === "string" ? v : "");
    const tech = raw.technologies ?? raw.tech_stack;
    const techString = Array.isArray(tech) ? tech.join(", ") : typeof tech === "string" ? tech : "";
    const link = str(raw.link) || str(raw.url);
    const isGithub = /github\.com\//i.test(link);

    setForm({
      name: item.name || str(raw.title),
      short_description: item.short_description || "",
      description: item.description || "",
      technologies: techString,
      github_url: item.github_url || item.github || (isGithub ? link : ""),
      live_url: item.live_url || item.demo || str(raw.homepage) || (!isGithub ? link : ""),
      start_date: item.start_date || "",
      end_date: item.end_date || str(raw.date),
      is_featured: Boolean(item.is_featured),
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error("Project name is required.");
      return;
    }

    const techArray = form.technologies
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    const newItem: ProjectItem = {
      name: form.name.trim(),
      short_description: form.short_description.trim(),
      description: form.description.trim(),
      technologies: techArray,
      github_url: sanitizeUrl(form.github_url),
      live_url: sanitizeUrl(form.live_url),
      start_date: form.start_date.trim(),
      end_date: form.end_date.trim(),
      is_featured: form.is_featured,
    };

    let updatedList: ProjectItem[];
    if (editingIndex !== null && editingIndex >= 0) {
      updatedList = projectsList.map((item, idx) => (idx === editingIndex ? newItem : item));
    } else {
      updatedList = [newItem, ...projectsList];
    }

    try {
      await onUpdate({ projects: updatedList });
      setIsModalOpen(false);
      toast.success(editingIndex !== null ? "Project updated" : "Project added");
    } catch {
      toast.error("Failed to save project.");
    }
  };

  const handleToggleFeatured = async (index: number) => {
    const item = projectsList[index];
    if (!item) return;
    const updated = projectsList.map((p, idx) => {
      if (idx === index) {
        return { ...p, is_featured: !p.is_featured };
      }
      return p;
    });

    try {
      await onUpdate({ projects: updated });
      toast.success(item.is_featured ? "Project unfeatured" : "Project marked as featured");
    } catch {
      toast.error("Failed to update project");
    }
  };

  const confirmDelete = async () => {
    if (deleteIndex === null) return;
    const updatedList = projectsList.filter((_, idx) => idx !== deleteIndex);
    try {
      await onUpdate({ projects: updatedList });
      toast.success("Project removed");
    } catch {
      toast.error("Failed to delete project");
    } finally {
      setDeleteIndex(null);
    }
  };

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-xl border border-[var(--app-border)] bg-[var(--app-card)] [html.light_&]:shadow-[0_1px_2px_rgba(24,24,27,0.04)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--app-border)] bg-[var(--app-nested)]/40 px-5 py-3.5">
          <div>
            <h3 className="text-[14px] font-semibold text-[var(--app-text)] tracking-tight">Technical Projects</h3>
            <p className="text-[12px] text-[var(--app-text-dim)] mt-0.5">
              Showcase technical systems, open-source repositories, and live applications.
            </p>
          </div>
          <button type="button" onClick={openAdd} className={cn(buttonCls, "shrink-0 self-start sm:self-auto")}>
            <Plus className="h-3.5 w-3.5" />
            <span>Add Project</span>
          </button>
        </div>

        {/* Projects Grid */}
        {projectsList.length > 0 ? (
          <div>
            {projectsList.map((project, index) => {
              const techList = Array.isArray(project.technologies)
                ? project.technologies
                : typeof project.technologies === "string" && project.technologies
                ? project.technologies.split(",").map((t) => t.trim())
                : [];

              const githubLink = project.github_url || project.github;
              const liveLink = project.live_url || project.demo;
              const dates = project.start_date
                ? project.end_date
                  ? `${project.start_date} – ${project.end_date}`
                  : project.start_date
                : "";

              return (
                <div
                  key={index}
                  className={cn(
                    "px-5 py-4 border-b border-dashed border-[var(--app-border)] last:border-b-0 transition-colors hover:bg-[var(--app-nested)]/30"
                  )}
                >
                  <div>
                    {/* Header: Title, Featured Pill, Actions */}
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-[14px] font-semibold text-[var(--app-text)] tracking-tight break-words">
                            {project.name}
                          </h4>
                          {project.is_featured && (
                            <span className="inline-flex items-center gap-1 rounded bg-zinc-800 border border-zinc-700 px-2 py-0.5 text-[10.5px] font-medium text-zinc-300">
                              <Bookmark className="h-2.5 w-2.5 text-zinc-400" /> Featured
                            </span>
                          )}
                        </div>
                        {dates && (
                          <div className="flex items-center gap-1 text-[11.5px] text-zinc-500 mt-0.5">
                            <Calendar className="h-3 w-3 text-zinc-600" />
                            <span>{dates}</span>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleToggleFeatured(index)}
                          className={cn(
                            "h-7 w-7 inline-flex items-center justify-center rounded-md transition-colors hover:bg-[var(--app-nested)]",
                            project.is_featured
                              ? "text-[var(--app-text)]"
                              : "text-[var(--app-text-dim)] hover:text-[var(--app-text)]"
                          )}
                          title={project.is_featured ? "Unmark featured" : "Mark as featured"}
                        >
                          <Bookmark className={cn("h-3.5 w-3.5", project.is_featured && "fill-current")} />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(index)}
                          className="h-7 w-7 inline-flex items-center justify-center rounded-md text-[var(--app-text-dim)] hover:bg-[var(--app-nested)] hover:text-[var(--app-text)] transition-colors"
                          title="Edit"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteIndex(index)}
                          className="h-7 w-7 inline-flex items-center justify-center rounded-md text-[var(--app-text-dim)] hover:bg-red-500/10 hover:text-red-400 transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Short Description */}
                    {project.short_description && (
                      <p className="text-[12.5px] font-medium text-zinc-300 mb-2">
                        {project.short_description}
                      </p>
                    )}

                    {/* Detailed Description */}
                    {project.description && (
                      <p className="text-[13px] leading-relaxed text-[var(--app-text-dim)] whitespace-pre-line line-clamp-2 max-w-3xl">
                        {project.description}
                      </p>
                    )}

                    {/* Tech Stack Chips */}
                    {techList.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-2.5">
                        {techList.map((t, tIdx) => (
                          <span
                            key={tIdx}
                            className="rounded bg-[var(--app-menu)] border border-[var(--app-border-strong)] px-2 py-0.5 text-[11px] font-medium text-zinc-300"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Links Row */}
                  <div className="flex items-center gap-2 mt-2.5 text-[12px] empty:hidden">
                    {githubLink && (
                      <a
                        href={sanitizeUrl(githubLink)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-md border border-[var(--app-border-strong)] bg-[var(--app-menu)] px-2.5 py-1 text-zinc-300 hover:text-white hover:border-zinc-400 transition-colors"
                      >
                        <GitHubIcon className="h-3.5 w-3.5" />
                        <span>Source</span>
                        <ExternalLink className="h-3 w-3 text-zinc-500" />
                      </a>
                    )}
                    {liveLink && (
                      <a
                        href={sanitizeUrl(liveLink)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-md border border-[var(--app-border-strong)] bg-[var(--app-menu)] px-2.5 py-1 text-emerald-400 hover:text-emerald-300 hover:border-emerald-500/40 transition-colors"
                      >
                        <span>Live Demo</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="m-5 py-10 text-center border border-dashed border-[var(--app-border)] rounded-lg">
            <Code2 className="h-8 w-8 text-zinc-500 mx-auto mb-2" />
            <h4 className="text-[14px] font-medium text-white mb-1">No technical projects listed</h4>
            <p className="text-[12.5px] text-zinc-400 max-w-sm mx-auto mb-4">
              Add personal projects, open-source repositories, or deployed apps to showcase your engineering expertise.
            </p>
            <button type="button" onClick={openAdd} className={buttonCls}>
              <Plus className="h-3.5 w-3.5" />
              <span>Add Your First Project</span>
            </button>
          </div>
        )}
      </section>

      {/* Add / Edit Project Dialog */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-lg border-[var(--app-border-strong)] bg-[var(--app-menu)] text-white">
          <form onSubmit={handleSave}>
            <DialogHeader>
              <DialogTitle>{editingIndex !== null ? "Edit Project" : "Add Technical Project"}</DialogTitle>
              <DialogDescription className="text-zinc-400 text-[13px]">
                Add details about your application, tech stack, and repository links.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-3.5 py-4 text-[13px]">
              <div>
                <label className="block text-[12px] font-medium text-zinc-300 mb-1">Project Name *</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Applivo AI Orchestrator"
                  className={cn(inputCls, "max-w-none")}
                  required
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium text-zinc-300 mb-1">One-line Summary</label>
                <input
                  type="text"
                  value={form.short_description}
                  onChange={(e) => setForm({ ...form, short_description: e.target.value })}
                  placeholder="e.g. Autonomous job search engine with real-time recruiter messaging"
                  className={cn(inputCls, "max-w-none")}
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium text-zinc-300 mb-1">Technologies Used</label>
                <input
                  type="text"
                  value={form.technologies}
                  onChange={(e) => setForm({ ...form, technologies: e.target.value })}
                  placeholder="Comma-separated: React, Next.js, FastAPI, PostgreSQL, Docker"
                  className={cn(inputCls, "max-w-none")}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-zinc-300 mb-1">GitHub Repository URL</label>
                  <input
                    type="text"
                    value={form.github_url}
                    onChange={(e) => setForm({ ...form, github_url: e.target.value })}
                    placeholder="https://github.com/user/project"
                    className={cn(inputCls, "max-w-none")}
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-zinc-300 mb-1">Live Deployment URL</label>
                  <input
                    type="text"
                    value={form.live_url}
                    onChange={(e) => setForm({ ...form, live_url: e.target.value })}
                    placeholder="https://project-demo.com"
                    className={cn(inputCls, "max-w-none")}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-zinc-300 mb-1">Start Date (Optional)</label>
                  <input
                    type="text"
                    value={form.start_date}
                    onChange={(e) => setForm({ ...form, start_date: e.target.value })}
                    placeholder="e.g. Jan 2024"
                    className={cn(inputCls, "max-w-none")}
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-zinc-300 mb-1">End Date (Optional)</label>
                  <input
                    type="text"
                    value={form.end_date}
                    onChange={(e) => setForm({ ...form, end_date: e.target.value })}
                    placeholder="e.g. Apr 2024 or Present"
                    className={cn(inputCls, "max-w-none")}
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="project_is_featured"
                  checked={form.is_featured}
                  onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
                  className="h-4 w-4 rounded border-zinc-700 bg-zinc-800 text-white focus:ring-0"
                />
                <label htmlFor="project_is_featured" className="text-[12.5px] text-zinc-300 cursor-pointer">
                  Feature this project prominently on my profile
                </label>
              </div>

              <div>
                <label className="block text-[12px] font-medium text-zinc-300 mb-1">Detailed Description</label>
                <textarea
                  rows={4}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Detail the architecture, engineering challenges solved, metrics, or performance gains..."
                  className="w-full rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-inset,transparent)] p-3 text-[13px] text-white placeholder:text-zinc-500 focus:border-[var(--app-border-emph,#a1a1aa)] focus:outline-none transition-colors"
                />
              </div>
            </div>

            <DialogFooter className="gap-2 sm:gap-2">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className={buttonCls}
                disabled={isUpdating}
              >
                Cancel
              </button>
              <button type="submit" className={primaryBtnCls} disabled={isUpdating}>
                {isUpdating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Save Project"}
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={deleteIndex !== null}
        onOpenChange={(open) => !open && setDeleteIndex(null)}
        title="Remove Project"
        description="Are you sure you want to remove this project? This action cannot be undone."
        confirmLabel="Delete Project"
        destructive
        busy={isUpdating}
        onConfirm={confirmDelete}
      />
    </div>
  );
}

