"use client";

import React, { useState } from "react";
import {
  GraduationCap,
  Plus,
  Edit3,
  Trash2,
  Calendar,
  Building2,
  Award,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { buttonCls, primaryBtnCls, dangerBtnCls, inputCls, ConfirmDialog } from "@/components/settings/controls";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export interface EducationItem {
  degree: string;
  field?: string;
  institution: string;
  start_date?: string | null;            // from a resume: "2023-08"
  end_date?: string | null;
  start_year?: string | number;
  graduation_year?: string | number | null;
  year?: string | number; // backwards compatibility
  is_current?: boolean;
  gpa?: string | number;
  description?: string;
}

interface EducationSectionProps {
  educationList: EducationItem[];
  onUpdate: (data: Record<string, any>) => Promise<any>;
  isUpdating: boolean;
}

export function EducationSection({
  educationList = [],
  onUpdate,
  isUpdating,
}: EducationSectionProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [deleteIndex, setDeleteIndex] = useState<number | null>(null);

  const [form, setForm] = useState({
    degree: "",
    field: "",
    institution: "",
    start_year: "",
    graduation_year: "",
    is_current: false,
    gpa: "",
    description: "",
  });

  const openAdd = () => {
    setEditingIndex(null);
    setForm({
      degree: "",
      field: "",
      institution: "",
      start_year: "",
      graduation_year: "",
      is_current: false,
      gpa: "",
      description: "",
    });
    setIsModalOpen(true);
  };

  const openEdit = (index: number) => {
    const item = educationList[index];
    if (!item) return;
    setEditingIndex(index);
    setForm({
      degree: item.degree || "",
      field: item.field || "",
      institution: item.institution || "",
      start_year: item.start_year ? String(item.start_year) : (item.start_date ?? "").slice(0, 4),
      graduation_year: item.graduation_year
        ? String(item.graduation_year)
        : item.year
        ? String(item.year)
        : (item.end_date ?? "").slice(0, 4),
      is_current: Boolean(item.is_current),
      gpa: item.gpa ? String(item.gpa) : "",
      description: item.description || "",
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.degree.trim() || !form.institution.trim()) {
      toast.error("Degree and Institution are required.");
      return;
    }

    const newItem: EducationItem = {
      degree: form.degree.trim(),
      field: form.field.trim(),
      institution: form.institution.trim(),
      start_year: form.start_year.trim(),
      graduation_year: form.is_current ? null : form.graduation_year.trim(),
      year: form.is_current ? "Present" : form.graduation_year.trim(),
      is_current: form.is_current,
      gpa: form.gpa.trim(),
      description: form.description.trim(),
    };

    let updatedList: EducationItem[];
    if (editingIndex !== null && editingIndex >= 0) {
      updatedList = educationList.map((item, idx) => (idx === editingIndex ? newItem : item));
    } else {
      updatedList = [newItem, ...educationList];
    }

    try {
      await onUpdate({ education: updatedList });
      setIsModalOpen(false);
      toast.success(editingIndex !== null ? "Education updated" : "Education added");
    } catch {
      toast.error("Failed to save education record.");
    }
  };

  const confirmDelete = async () => {
    if (deleteIndex === null) return;
    const updatedList = educationList.filter((_, idx) => idx !== deleteIndex);
    try {
      await onUpdate({ education: updatedList });
      toast.success("Education record removed");
    } catch {
      toast.error("Failed to delete education");
    } finally {
      setDeleteIndex(null);
    }
  };

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-xl border border-[var(--app-border)] bg-[var(--app-card)] [html.light_&]:shadow-[0_1px_2px_rgba(24,24,27,0.04)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--app-border)] bg-[var(--app-nested)]/40 px-5 py-3.5">
          <div>
            <h3 className="text-[14px] font-semibold text-[var(--app-text)] tracking-tight">Education</h3>
            <p className="text-[12px] text-[var(--app-text-dim)] mt-0.5">
              Degrees, institutions, academic specializations, and credentials.
            </p>
          </div>
          <button type="button" onClick={openAdd} className={cn(buttonCls, "shrink-0 self-start sm:self-auto")}>
            <Plus className="h-3.5 w-3.5" />
            <span>Add Education</span>
          </button>
        </div>

        {/* Education List */}
        {educationList.length > 0 ? (
          <div>
            {educationList.map((edu, index) => {
              const startYear = edu.start_year ? String(edu.start_year) : (edu.start_date ?? "").slice(0, 4);
              const endYear = edu.is_current ? "Present" : edu.graduation_year ? String(edu.graduation_year) : edu.year ? String(edu.year) : (edu.end_date ?? "").slice(0, 4);
              const period = startYear && endYear ? `${startYear} – ${endYear}` : endYear || startYear || "";

              return (
                <div
                  key={index}
                  className="px-5 py-4 border-b border-dashed border-[var(--app-border)] last:border-b-0 transition-colors hover:bg-[var(--app-nested)]/30"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-[14px] font-semibold text-[var(--app-text)] tracking-tight">
                          {edu.degree}
                          {edu.field && <span className="font-normal text-zinc-300"> in {edu.field}</span>}
                        </h4>
                        {edu.is_current && (
                          <span className="inline-flex items-center gap-1 rounded bg-blue-500/10 border border-blue-500/20 px-2 py-0.5 text-[10.5px] font-medium text-blue-400">
                            Currently Enrolled
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-zinc-400 mt-1">
                        <span className="font-medium text-zinc-200">{edu.institution}</span>
                        {period && (
                          <>
                            <span className="text-zinc-600">&middot;</span>
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="h-3 w-3 text-zinc-500" />
                              {period}
                            </span>
                          </>
                        )}
                        {edu.gpa && (
                          <>
                            <span className="text-zinc-600">&middot;</span>
                            <span className="inline-flex items-center gap-1 text-zinc-300 font-medium">
                              GPA / Grade: {edu.gpa}
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 self-start">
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

                  {edu.description && (
                    <p className="text-[13px] leading-relaxed text-zinc-300 mt-2 whitespace-pre-line">
                      {edu.description}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="m-5 py-10 text-center border border-dashed border-[var(--app-border)] rounded-lg">
            <GraduationCap className="h-8 w-8 text-zinc-500 mx-auto mb-2" />
            <h4 className="text-[14px] font-medium text-white mb-1">No education records added</h4>
            <p className="text-[12.5px] text-zinc-400 max-w-sm mx-auto mb-4">
              Add your university degrees, colleges, or formal diplomas to complete your educational background.
            </p>
            <button type="button" onClick={openAdd} className={buttonCls}>
              <Plus className="h-3.5 w-3.5" />
              <span>Add Education</span>
            </button>
          </div>
        )}
      </section>

      {/* Add / Edit Education Dialog */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-md">
          <form onSubmit={handleSave}>
            <DialogHeader>
              <DialogTitle>{editingIndex !== null ? "Edit Education" : "Add Education"}</DialogTitle>
              <DialogDescription>
                Enter details about your degree, institution, and graduation timeline.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-3.5 py-4 text-[13px]">
              <div>
                <label className="block text-[12px] font-medium text-zinc-300 mb-1">Degree *</label>
                <input
                  type="text"
                  value={form.degree}
                  onChange={(e) => setForm({ ...form, degree: e.target.value })}
                  placeholder="e.g. Bachelor of Technology (B.Tech) or Master of Science"
                  className={cn(inputCls, "max-w-none")}
                  required
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium text-zinc-300 mb-1">Field of Study</label>
                <input
                  type="text"
                  value={form.field}
                  onChange={(e) => setForm({ ...form, field: e.target.value })}
                  placeholder="e.g. Computer Science and Engineering"
                  className={cn(inputCls, "max-w-none")}
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium text-zinc-300 mb-1">Institution / University *</label>
                <input
                  type="text"
                  value={form.institution}
                  onChange={(e) => setForm({ ...form, institution: e.target.value })}
                  placeholder="e.g. University of California, Berkeley"
                  className={cn(inputCls, "max-w-none")}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-zinc-300 mb-1">Start Year</label>
                  <input
                    type="text"
                    value={form.start_year}
                    onChange={(e) => setForm({ ...form, start_year: e.target.value })}
                    placeholder="e.g. 2018"
                    className={cn(inputCls, "max-w-none")}
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-zinc-300 mb-1">Graduation Year</label>
                  <input
                    type="text"
                    value={form.graduation_year}
                    onChange={(e) => setForm({ ...form, graduation_year: e.target.value })}
                    placeholder="e.g. 2022"
                    disabled={form.is_current}
                    className={cn(inputCls, "max-w-none disabled:opacity-40")}
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="edu_is_current"
                  checked={form.is_current}
                  onChange={(e) => setForm({ ...form, is_current: e.target.checked })}
                  className="h-4 w-4 rounded border-zinc-700 bg-zinc-800 text-white focus:ring-0"
                />
                <label htmlFor="edu_is_current" className="text-[12.5px] text-zinc-300 cursor-pointer">
                  I am currently enrolled here
                </label>
              </div>

              <div>
                <label className="block text-[12px] font-medium text-zinc-300 mb-1">GPA / Grade / Percentage (Optional)</label>
                <input
                  type="text"
                  value={form.gpa}
                  onChange={(e) => setForm({ ...form, gpa: e.target.value })}
                  placeholder="e.g. 3.9 / 4.0 or 8.5 CGPA"
                  className={cn(inputCls, "max-w-none")}
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium text-zinc-300 mb-1">Description / Honors (Optional)</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Notable coursework, Dean's list, academic honors, or thesis title..."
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
                {isUpdating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Save Education"}
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={deleteIndex !== null}
        onOpenChange={(open) => !open && setDeleteIndex(null)}
        title="Remove Education"
        description="Are you sure you want to remove this education record from your profile? This action cannot be undone."
        confirmLabel="Delete Education"
        destructive
        busy={isUpdating}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
