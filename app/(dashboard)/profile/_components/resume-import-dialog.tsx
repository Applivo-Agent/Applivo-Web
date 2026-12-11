"use client";

import React, { useState, useRef } from "react";
import {
  UploadCloud,
  FileText,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  ArrowRight,
  Briefcase,
  GraduationCap,
  Code2,
  User as UserIcon,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { onboardingApi, profileApi } from "@/lib/api";
import { buttonCls, primaryBtnCls } from "@/components/settings/controls";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface ResumeImportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
  existingProfile: any;
}

export function ResumeImportDialog({
  open,
  onOpenChange,
  onSuccess,
  existingProfile,
}: ResumeImportDialogProps) {
  const [step, setStep] = useState<"upload" | "parsing" | "review">("upload");
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isApplying, setIsApplying] = useState(false);

  // Extracted raw data
  const [parsedData, setParsedData] = useState<any>(null);

  // Checkboxes for what the user wants to apply
  const [selectedSections, setSelectedSections] = useState({
    basicInfo: true,
    summary: true,
    skills: true,
    experience: true,
    education: true,
    projects: true,
    links: true,
  });

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const resetState = () => {
    setStep("upload");
    setFile(null);
    setErrorMsg(null);
    setParsedData(null);
    setSelectedSections({
      basicInfo: true,
      summary: true,
      skills: true,
      experience: true,
      education: true,
      projects: true,
      links: true,
    });
  };

  const handleDialogClose = (newOpen: boolean) => {
    if (!newOpen) {
      resetState();
    }
    onOpenChange(newOpen);
  };

  const validateAndSetFile = (f: File) => {
    setErrorMsg(null);
    const validExtensions = [".pdf", ".docx"];
    const ext = f.name.substring(f.name.lastIndexOf(".")).toLowerCase();
    if (!validExtensions.includes(ext)) {
      setErrorMsg("Please upload a PDF (.pdf) or Word (.docx) document.");
      return;
    }

    if (f.size > 10 * 1024 * 1024) {
      setErrorMsg("File size exceeds 10MB limit.");
      return;
    }

    setFile(f);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleParse = async () => {
    if (!file) return;
    setErrorMsg(null);
    setStep("parsing");

    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await onboardingApi.parseResume(fd);
      if (res.data?.success && res.data?.data) {
        setParsedData(res.data.data);
        setStep("review");
      } else {
        setErrorMsg(res.data?.error || "Unable to extract information from this file.");
        setStep("upload");
      }
    } catch (err: any) {
      const detail = err?.response?.data?.detail || "Resume parsing failed. Please try another file.";
      setErrorMsg(detail);
      setStep("upload");
    }
  };

  const handleApply = async () => {
    if (!parsedData) return;
    setIsApplying(true);

    try {
      const payload: Record<string, any> = {};

      if (selectedSections.basicInfo) {
        if (parsedData.name) payload.full_name = parsedData.name;
        if (parsedData.phone) payload.phone = parsedData.phone;
        if (parsedData.location) payload.location = parsedData.location;
      }

      if (selectedSections.summary && parsedData.professional_summary) {
        payload.professional_summary = parsedData.professional_summary;
      }

      if (selectedSections.links) {
        if (parsedData.linkedin_url) payload.linkedin_url = parsedData.linkedin_url;
        if (parsedData.github_url) payload.github_url = parsedData.github_url;
        if (parsedData.portfolio_url) payload.portfolio_url = parsedData.portfolio_url;
      }

      if (selectedSections.experience && Array.isArray(parsedData.work_experience)) {
        const existingExp = Array.isArray(existingProfile?.work_experience)
          ? existingProfile.work_experience
          : [];
        // Append or replace
        payload.work_experience = [...parsedData.work_experience, ...existingExp];
      }

      if (selectedSections.education && Array.isArray(parsedData.education)) {
        const existingEdu = Array.isArray(existingProfile?.education)
          ? existingProfile.education
          : [];
        payload.education = [...parsedData.education, ...existingEdu];
      }

      if (selectedSections.projects && Array.isArray(parsedData.projects)) {
        const existingProj = Array.isArray(existingProfile?.projects)
          ? existingProfile.projects
          : [];
        payload.projects = [...parsedData.projects, ...existingProj];
      }

      // Update main profile fields
      if (Object.keys(payload).length > 0) {
        await profileApi.update(payload);
      }

      // Add skills if selected
      if (selectedSections.skills && Array.isArray(parsedData.skills) && parsedData.skills.length > 0) {
        const skillsToAdd = parsedData.skills
          .filter((s: any) => typeof s === "string" ? s.trim() : s?.name)
          .map((s: any) => {
            const name = typeof s === "string" ? s.trim() : s.name.trim();
            return {
              name,
              category: typeof s === "object" && s.category ? s.category : "tool",
              proficiency: "intermediate",
            };
          });

        if (skillsToAdd.length > 0) {
          try {
            await profileApi.addSkill(skillsToAdd[0]); // handles primary
            // Loop add remaining skills
            for (let i = 1; i < Math.min(skillsToAdd.length, 25); i++) {
              await profileApi.addSkill(skillsToAdd[i]).catch(() => {});
            }
          } catch {
            // Ignore duplicate errors
          }
        }
      }

      toast.success("Profile successfully updated from resume!");
      handleDialogClose(false);
      onSuccess();
    } catch {
      toast.error("Failed to apply parsed resume information.");
    } finally {
      setIsApplying(false);
    }
  };

  const extractedSkillsCount = Array.isArray(parsedData?.skills) ? parsedData.skills.length : 0;
  const extractedExpCount = Array.isArray(parsedData?.work_experience) ? parsedData.work_experience.length : 0;
  const extractedEduCount = Array.isArray(parsedData?.education) ? parsedData.education.length : 0;
  const extractedProjCount = Array.isArray(parsedData?.projects) ? parsedData.projects.length : 0;

  return (
    <Dialog open={open} onOpenChange={handleDialogClose}>
      <DialogContent className="max-w-lg border-[var(--app-border-strong)] bg-[var(--app-menu)] text-white">
        <DialogHeader>
          <DialogTitle>Import Profile from Resume</DialogTitle>
          <DialogDescription className="text-zinc-400 text-[13px]">
            Upload your resume to automatically extract skills, work history, and education. You will review everything before saving.
          </DialogDescription>
        </DialogHeader>

        {/* Phase 1: Upload Dropzone */}
        {step === "upload" && (
          <div className="space-y-4 py-3">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={cn(
                "flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center cursor-pointer transition-colors",
                isDragging
                  ? "border-white bg-[var(--app-active)]"
                  : "border-[var(--app-border-strong)] hover:border-zinc-500 bg-[var(--app-nested)]"
              )}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    validateAndSetFile(e.target.files[0]);
                  }
                }}
              />
              <UploadCloud className="h-9 w-9 text-zinc-400 mb-2" />
              <p className="text-[13px] font-medium text-white mb-0.5">
                Click to browse or drag & drop your resume
              </p>
              <p className="text-[11.5px] text-zinc-400">
                PDF or Word Document (.pdf, .docx) &middot; Up to 10MB
              </p>
            </div>

            {file && (
              <div className="flex items-center justify-between rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-nested)] p-3 text-[13px]">
                <div className="flex items-center gap-2.5 min-w-0">
                  <FileText className="h-4 w-4 text-zinc-400 shrink-0" />
                  <span className="font-medium text-white truncate">{file.name}</span>
                  <span className="text-[11.5px] text-zinc-500 shrink-0">
                    ({(file.size / 1024).toFixed(0)} KB)
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setFile(null)}
                  className="text-zinc-500 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}

            {errorMsg && (
              <div className="flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-[12.5px] text-red-400">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <DialogFooter className="gap-2 sm:gap-2 pt-2">
              <button
                type="button"
                onClick={() => handleDialogClose(false)}
                className={buttonCls}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleParse}
                disabled={!file}
                className={primaryBtnCls}
              >
                Extract Profile Data
              </button>
            </DialogFooter>
          </div>
        )}

        {/* Phase 2: Parsing Progress */}
        {step === "parsing" && (
          <div className="py-12 text-center space-y-4">
            <Loader2 className="h-8 w-8 text-white animate-spin mx-auto" />
            <div>
              <h4 className="text-[14px] font-medium text-white">Analyzing Resume Content</h4>
              <p className="text-[12.5px] text-zinc-400 mt-1 max-w-sm mx-auto">
                Extracting structured skills, work experience, degrees, and contact details...
              </p>
            </div>
          </div>
        )}

        {/* Phase 3: Review Extracted Information */}
        {step === "review" && parsedData && (
          <div className="space-y-4 py-2 text-[13px]">
            <p className="text-[12.5px] text-zinc-400">
              Select which extracted sections you want to merge into your Applivo profile:
            </p>

            <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
              {/* Basic Info */}
              {(parsedData.name || parsedData.phone || parsedData.location) && (
                <label className="flex items-start gap-3 rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-nested)] p-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedSections.basicInfo}
                    onChange={(e) =>
                      setSelectedSections({ ...selectedSections, basicInfo: e.target.checked })
                    }
                    className="mt-0.5 h-4 w-4 rounded border-zinc-700 bg-zinc-800 text-white focus:ring-0"
                  />
                  <div className="min-w-0 flex-1">
                    <span className="font-medium text-white block">Contact Information</span>
                    <span className="text-[12px] text-zinc-400 block mt-0.5">
                      {[parsedData.name, parsedData.phone, parsedData.location].filter(Boolean).join(" · ")}
                    </span>
                  </div>
                </label>
              )}

              {/* Summary */}
              {parsedData.professional_summary && (
                <label className="flex items-start gap-3 rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-nested)] p-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedSections.summary}
                    onChange={(e) =>
                      setSelectedSections({ ...selectedSections, summary: e.target.checked })
                    }
                    className="mt-0.5 h-4 w-4 rounded border-zinc-700 bg-zinc-800 text-white focus:ring-0"
                  />
                  <div className="min-w-0 flex-1">
                    <span className="font-medium text-white block">Professional Summary</span>
                    <span className="text-[12px] text-zinc-400 block mt-0.5 line-clamp-2">
                      {parsedData.professional_summary}
                    </span>
                  </div>
                </label>
              )}

              {/* Skills */}
              {extractedSkillsCount > 0 && (
                <label className="flex items-start gap-3 rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-nested)] p-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedSections.skills}
                    onChange={(e) =>
                      setSelectedSections({ ...selectedSections, skills: e.target.checked })
                    }
                    className="mt-0.5 h-4 w-4 rounded border-zinc-700 bg-zinc-800 text-white focus:ring-0"
                  />
                  <div className="min-w-0 flex-1">
                    <span className="font-medium text-white block">
                      Technical Skills ({extractedSkillsCount} found)
                    </span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {parsedData.skills.slice(0, 8).map((s: any, idx: number) => (
                        <span
                          key={idx}
                          className="rounded bg-[var(--app-menu)] border border-[var(--app-border-strong)] px-1.5 py-0.5 text-[10.5px] text-zinc-300"
                        >
                          {typeof s === "string" ? s : s.name}
                        </span>
                      ))}
                      {extractedSkillsCount > 8 && (
                        <span className="text-[11px] text-zinc-500 self-center">
                          +{extractedSkillsCount - 8} more
                        </span>
                      )}
                    </div>
                  </div>
                </label>
              )}

              {/* Experience */}
              {extractedExpCount > 0 && (
                <label className="flex items-start gap-3 rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-nested)] p-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedSections.experience}
                    onChange={(e) =>
                      setSelectedSections({ ...selectedSections, experience: e.target.checked })
                    }
                    className="mt-0.5 h-4 w-4 rounded border-zinc-700 bg-zinc-800 text-white focus:ring-0"
                  />
                  <div className="min-w-0 flex-1">
                    <span className="font-medium text-white block">
                      Work Experience ({extractedExpCount} positions detected)
                    </span>
                    <span className="text-[12px] text-zinc-400 block mt-0.5">
                      {parsedData.work_experience
                        .slice(0, 2)
                        .map((w: any) => `${w.title || "Role"} at ${w.company || "Company"}`)
                        .join(", ")}
                    </span>
                  </div>
                </label>
              )}

              {/* Education */}
              {extractedEduCount > 0 && (
                <label className="flex items-start gap-3 rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-nested)] p-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedSections.education}
                    onChange={(e) =>
                      setSelectedSections({ ...selectedSections, education: e.target.checked })
                    }
                    className="mt-0.5 h-4 w-4 rounded border-zinc-700 bg-zinc-800 text-white focus:ring-0"
                  />
                  <div className="min-w-0 flex-1">
                    <span className="font-medium text-white block">
                      Education ({extractedEduCount} credentials detected)
                    </span>
                    <span className="text-[12px] text-zinc-400 block mt-0.5">
                      {parsedData.education
                        .slice(0, 2)
                        .map((ed: any) => `${ed.degree || "Degree"} - ${ed.institution || "Institution"}`)
                        .join(", ")}
                    </span>
                  </div>
                </label>
              )}
            </div>

            <DialogFooter className="gap-2 sm:gap-2 pt-2">
              <button
                type="button"
                onClick={() => setStep("upload")}
                className={buttonCls}
                disabled={isApplying}
              >
                Back
              </button>
              <button
                type="button"
                onClick={handleApply}
                disabled={isApplying}
                className={primaryBtnCls}
              >
                {isApplying ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Applying...</span>
                  </>
                ) : (
                  <span>Apply to Profile</span>
                )}
              </button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

