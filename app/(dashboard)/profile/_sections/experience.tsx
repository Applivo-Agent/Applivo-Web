"use client";

import React, { useState } from "react";
import {
  Briefcase,
  Plus,
  Edit3,
  Trash2,
  Calendar,
  MapPin,
  Building2,
  CheckCircle2,
  Loader2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { buttonCls, primaryBtnCls, dangerBtnCls, inputCls, ConfirmDialog } from "@/components/settings/controls";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export interface ExperienceItem {
  title: string;
  company: string;
  employment_type?: string;
  location?: string;
  start_date?: string;
  start?: string; // backwards compatibility
  end_date?: string | null;
  end?: string | null;
  is_current?: boolean;
  description?: string;
  technologies?: string[] | string;
  bullets?: string[];
}

interface ExperienceSectionProps {
  experienceList: ExperienceItem[];
  onUpdate: (data: Record<string, any>) => Promise<any>;
  isUpdating: boolean;
}

export function ExperienceSection({
  experienceList = [],
  onUpdate,
  isUpdating,
}: ExperienceSectionProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [deleteIndex, setDeleteIndex] = useState<number | null>(null);

  const [form, setForm] = useState({
    title: "",
    company: "",
    employment_type: "Full-time",
    location: "",
    start_date: "",
    end_date: "",
    is_current: false,
    description: "",
    technologies: "",
  });

  const openAdd = () => {
    setEditingIndex(null);
    setForm({
      title: "",
      company: "",
      employment_type: "Full-time",
      location: "",
      start_date: "",
      end_date: "",
      is_current: false,
      description: "",
      technologies: "",
    });
    setIsModalOpen(true);
  };

  const openEdit = (index: number) => {
    const item = experienceList[index];
    if (!item) return;
    setEditingIndex(index);

    const techString = Array.isArray(item.technologies)
      ? item.technologies.join(", ")
      : typeof item.technologies === "string"
      ? item.technologies
      : "";

    setForm({
      title: item.title || "",
      company: item.company || "",
      employment_type: item.employment_type || "Full-time",
      location: item.location || "",
      start_date: item.start_date || item.start || "",
      end_date: item.end_date || item.end || "",
      is_current: Boolean(item.is_current),
      description: item.description || (item.bullets ? item.bullets.join("\n") : ""),
      technologies: techString,
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.company.trim()) {
      toast.error("Job title and company name are required.");
      return;
    }

    const techArray = form.technologies
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    const newItem: ExperienceItem = {
      title: form.title.trim(),
      company: form.company.trim(),
      employment_type: form.employment_type,
      location: form.location.trim(),
      start_date: form.start_date.trim(),
      end_date: form.is_current ? null : form.end_date.trim(),
      is_current: form.is_current,
      description: form.description.trim(),
      technologies: techArray,
    };

    let updatedList: ExperienceItem[];
    if (editingIndex !== null && editingIndex >= 0) {
      updatedList = experienceList.map((item, idx) => (idx === editingIndex ? newItem : item));
    } else {
      updatedList = [newItem, ...experienceList];
    }

    try {
      await onUpdate({ work_experience: updatedList });
      setIsModalOpen(false);
      toast.success(editingIndex !== null ? "Experience updated" : "Experience added");
    } catch {
      toast.error("Failed to save experience record.");
    }
  };

  const handleToggleCurrent = async (index: number) => {
    const item = experienceList[index];
    if (!item) return;
    const updated = experienceList.map((exp, idx) => {
      if (idx === index) {
        const nextCurrent = !exp.is_current;
        return {
          ...exp,
          is_current: nextCurrent,
          end_date: nextCurrent ? null : exp.end_date,
        };
      }
      return exp;
    });

    try {
      await onUpdate({ work_experience: updated });
      toast.success("Updated employment status");
    } catch {
      toast.error("Failed to update status");
    }
  };

  const confirmDelete = async () => {
    if (deleteIndex === null) return;
    const updatedList = experienceList.filter((_, idx) => idx !== deleteIndex);
    try {
      await onUpdate({ work_experience: updatedList });
      toast.success("Experience record removed");
    } catch {
      toast.error("Failed to delete experience");
    } finally {
      setDeleteIndex(null);
    }
  };

  const formatDateDisplay = (dateStr?: string | null) => {
    if (!dateStr) return "";
    return dateStr;
  };

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-xl border border-[var(--app-border)] bg-[var(--app-card)] [html.light_&]:shadow-[0_1px_2px_rgba(24,24,27,0.04)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--app-border)] bg-[var(--app-nested)]/40 px-5 py-3.5">
          <div>
            <h3 className="text-[14px] font-semibold text-[var(--app-text)] tracking-tight">Work Experience</h3>
            <p className="text-[12px] text-[var(--app-text-dim)] mt-0.5">
              Add your career history, past positions, and technical responsibilities.
            </p>
          </div>
          <button type="button" onClick={openAdd} className={cn(buttonCls, "shrink-0 self-start sm:self-auto")}>
            <Plus className="h-3.5 w-3.5" />
            <span>Add Experience</span>
          </button>
        </div>

        {/* Experience List */}
        {experienceList.length > 0 ? (
          <div>
            {experienceList.map((exp, index) => {
              const startDate = exp.start_date || exp.start || "Start date not set";
              const endDate = exp.is_current ? "Present" : exp.end_date || exp.end || "End date not set";
              const techList = Array.isArray(exp.technologies)
                ? exp.technologies
                : typeof exp.technologies === "string" && exp.technologies
                ? exp.technologies.split(",").map((t) => t.trim())
                : [];

              return (
                <div
                  key={index}
                  className="px-5 py-4 border-b border-dashed border-[var(--app-border)] last:border-b-0 transition-colors hover:bg-[var(--app-nested)]/30"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-[14px] font-semibold text-[var(--app-text)] tracking-tight">
                          {exp.title}
                        </h4>
                        {exp.is_current && (
                          <span className="inline-flex items-center gap-1 rounded bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 text-[10.5px] font-medium text-emerald-400">
                            Current Role
                          </span>
                        )}
                        {exp.employment_type && (
                          <span className="rounded bg-[var(--app-menu)] border border-[var(--app-border-strong)] px-2 py-0.5 text-[11px] text-zinc-400">
                            {exp.employment_type}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-zinc-400 mt-1">
                        <span className="font-medium text-zinc-200">{exp.company}</span>
                        {exp.location && (
                          <>
                            <span className="text-zinc-600">&middot;</span>
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3 w-3 text-zinc-500" />
                              {exp.location}
                            </span>
                          </>
                        )}
                        <span className="text-zinc-600">&middot;</span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3 w-3 text-zinc-500" />
                          {startDate} &ndash; {endDate}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 self-start">
                      <button
                        type="button"
                        onClick={() => handleToggleCurrent(index)}
                        className="h-7 px-2 rounded-md text-[12px] font-medium text-[var(--app-text-dim)] hover:bg-[var(--app-nested)] hover:text-[var(--app-text)] transition-colors"
                      >
                        {exp.is_current ? "Unmark Current" : "Mark Current"}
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

                  {exp.description && (
                    <p className="text-[13px] leading-relaxed text-[var(--app-text-dim)] mt-2 whitespace-pre-line">
                      {exp.description}
                    </p>
                  )}

                  {techList.length > 0 && (
                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] text-zinc-500 mr-1">Technologies:</span>
                      {techList.map((tech, tIdx) => (
                        <span
                          key={tIdx}
                          className="rounded bg-[var(--app-menu)] border border-[var(--app-border-strong)] px-2 py-0.5 text-[11px] text-zinc-300"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="m-5 py-10 text-center border border-dashed border-[var(--app-border)] rounded-lg">
            <Briefcase className="h-8 w-8 text-zinc-500 mx-auto mb-2" />
            <h4 className="text-[14px] font-medium text-white mb-1">No work experience listed</h4>
            <p className="text-[12.5px] text-zinc-400 max-w-sm mx-auto mb-4">
              Add your current and previous roles to give recruiters and hiring agents a comprehensive view of your background.
            </p>
            <button type="button" onClick={openAdd} className={buttonCls}>
              <Plus className="h-3.5 w-3.5" />
              <span>Add Your First Experience</span>
            </button>
          </div>
        )}
      </section>

      {/* Add / Edit Experience Dialog */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-lg border-[var(--app-border-strong)] bg-[var(--app-menu)] text-white">
          <form onSubmit={handleSave}>
            <DialogHeader>
              <DialogTitle>{editingIndex !== null ? "Edit Work Experience" : "Add Work Experience"}</DialogTitle>
              <DialogDescription className="text-zinc-400 text-[13px]">
                Enter details about your position, company, and responsibilities.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-3.5 py-4 text-[13px]">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-zinc-300 mb-1">Job Title *</label>
                  <input
                    type="text"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g. Senior Backend Engineer"
                    className={cn(inputCls, "max-w-none")}
                    required
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-zinc-300 mb-1">Company Name *</label>
                  <input
                    type="text"
                    value={form.company}
                    onChange={(e) => setForm({ ...form, company: e.target.value })}
                    placeholder="e.g. Stripe"
                    className={cn(inputCls, "max-w-none")}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-zinc-300 mb-1">Employment Type</label>
                  <select
                    value={form.employment_type}
                    onChange={(e) => setForm({ ...form, employment_type: e.target.value })}
                    className={cn(inputCls, "max-w-none bg-[var(--app-menu)]")}
                  >
                    <option value="Full-time">Full-time</option>
                    <option value="Part-time">Part-time</option>
                    <option value="Contract">Contract</option>
                    <option value="Internship">Internship</option>
                    <option value="Freelance">Freelance</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-zinc-300 mb-1">Location</label>
                  <input
                    type="text"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    placeholder="e.g. San Francisco, CA or Remote"
                    className={cn(inputCls, "max-w-none")}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-zinc-300 mb-1">Start Date</label>
                  <input
                    type="text"
                    value={form.start_date}
                    onChange={(e) => setForm({ ...form, start_date: e.target.value })}
                    placeholder="e.g. Jan 2022 or 2022-01"
                    className={cn(inputCls, "max-w-none")}
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-zinc-300 mb-1">End Date</label>
                  <input
                    type="text"
                    value={form.end_date}
                    onChange={(e) => setForm({ ...form, end_date: e.target.value })}
                    placeholder="e.g. Dec 2023 or 2023-12"
                    disabled={form.is_current}
                    className={cn(inputCls, "max-w-none disabled:opacity-40")}
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="is_current_checkbox"
                  checked={form.is_current}
                  onChange={(e) => setForm({ ...form, is_current: e.target.checked })}
                  className="h-4 w-4 rounded border-zinc-700 bg-zinc-800 text-white focus:ring-0"
                />
                <label htmlFor="is_current_checkbox" className="text-[12.5px] text-zinc-300 cursor-pointer">
                  I currently work in this role
                </label>
              </div>

              <div>
                <label className="block text-[12px] font-medium text-zinc-300 mb-1">Technologies Used</label>
                <input
                  type="text"
                  value={form.technologies}
                  onChange={(e) => setForm({ ...form, technologies: e.target.value })}
                  placeholder="Comma-separated: Python, FastAPI, Docker, PostgreSQL"
                  className={cn(inputCls, "max-w-none")}
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium text-zinc-300 mb-1">Description & Responsibilities</label>
                <textarea
                  rows={4}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe your primary accomplishments, systems built, and impact..."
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
                {isUpdating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Save Experience"}
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={deleteIndex !== null}
        onOpenChange={(open) => !open && setDeleteIndex(null)}
        title="Remove Experience"
        description="Are you sure you want to remove this experience record from your profile? This action cannot be undone."
        confirmLabel="Delete Experience"
        destructive
        busy={isUpdating}
        onConfirm={confirmDelete}
      />
    </div>
  );
}

