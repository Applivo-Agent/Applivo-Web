"use client";

import React, { useState } from "react";
import { Upload, FileText, CheckCircle2, AlertCircle, Loader2, X, Plus, Trash2 } from "lucide-react";
import { useDropzone } from "react-dropzone";
import { onboardingApi } from "@/lib/api";
import { toast } from "sonner";
import { RESUME_ACCEPT, RESUME_MAX_BYTES, RESUME_RULE, resumeRejection } from "@/lib/resume-files";

export interface ParsedEducation {
  degree: string;
  field: string;
  institution: string;
  graduation_year: string;
  gpa: string;
}

export interface ParsedExperience {
  title: string;
  company: string;
  start_date: string;
  end_date: string;
  is_current: boolean;
  description: string;
}

export interface ParsedResumePayload {
  name?: string;
  professional_summary?: string;
  career_goals?: string;
  unique_value_proposition?: string;
  phone?: string;
  email?: string;
  location?: string;
  linkedin_url?: string;
  github_url?: string;
  portfolio_url?: string;
  education?: ParsedEducation[];
  work_experience?: ParsedExperience[];
  skills?: string[];
}

interface ResumeStepProps {
  /** A resume is already saved from an earlier visit. */
  hasResume?: boolean;
  resumeFile: File | null;
  onResumeFileChange: (file: File | null) => void;
  onApplyParsedData: (data: ParsedResumePayload) => void;
}

export function ResumeStep({
  hasResume = false,
  resumeFile,
  onResumeFileChange,
  onApplyParsedData,
}: ResumeStepProps) {
  const [isParsing, setIsParsing] = useState(false);
  const [parsedData, setParsedData] = useState<ParsedResumePayload | null>(null);
  const [showReview, setShowReview] = useState(false);

  /** Keep what was read and fill in the other steps with it. */
  const update = (data: ParsedResumePayload) => {
    setParsedData(data);
    onApplyParsedData(data);
  };

  const handleParse = async (file: File) => {
    setIsParsing(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const resp = await onboardingApi.parseResume(formData);
      const res = resp.data;

      if (res.success && res.data) {
        const raw = res.data;
        // Normalize education
        const eduList: ParsedEducation[] = (raw.education || []).map((e: any) => ({
          degree: e.degree || "",
          field: e.field || "",
          institution: e.institution || e.university || e.college || "",
          graduation_year: String(e.year || e.graduation_year || e.grad_year || "").slice(0, 4),
          gpa: e.gpa ? String(e.gpa) : "",
        }));

        // Normalize experience
        const expList: ParsedExperience[] = (raw.work_experience || raw.experience || []).map((e: any) => ({
          title: e.title || "",
          company: e.company || "",
          start_date: e.start_date || "",
          end_date: e.end_date || "",
          is_current: !!e.is_current,
          description: e.description || (Array.isArray(e.bullets) ? e.bullets.join("\n") : ""),
        }));

        // Normalize skills
        const skillsList: string[] = Array.from(
          new Set(
            (raw.skills || [])
              .map((s: any) => (typeof s === "string" ? s : s?.name || s?.skill || ""))
              .map((s: string) => s.trim())
              .filter(Boolean)
          )
        );

        const structured: ParsedResumePayload = {
          name: raw.name || "",
          professional_summary: raw.professional_summary || "",
          career_goals: raw.career_goals || "",
          unique_value_proposition: raw.unique_value_proposition || "",
          phone: raw.phone || "",
          email: raw.email || "",
          location: raw.location || "",
          linkedin_url: raw.linkedin_url || "",
          github_url: raw.github_url || "",
          portfolio_url: raw.portfolio_url || "",
          education: eduList,
          work_experience: expList,
          skills: skillsList,
        };

        update(structured);
        setShowReview(true);
      } else {
        onResumeFileChange(null);
        toast.error(res.error || "We could not read that file.");
      }
    } catch (err: any) {
      onResumeFileChange(null);
      const msg = err?.response?.data?.detail || "We could not read that file. Please try again.";
      toast.error(typeof msg === "string" ? msg : "Parsing failed.");
    } finally {
      setIsParsing(false);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: RESUME_ACCEPT,
    maxFiles: 1,
    maxSize: RESUME_MAX_BYTES,
    onDropRejected: (rejected) => toast.error(resumeRejection(rejected[0])),
    onDrop: (files) => {
      const file = files[0];
      if (file) {
        onResumeFileChange(file);
        void handleParse(file);
      }
    },
  });

  const removeEducation = (index: number) => {
    if (!parsedData?.education) return;
    update({
      ...parsedData,
      education: parsedData.education.filter((_, i) => i !== index),
    });
  };

  const removeExperience = (index: number) => {
    if (!parsedData?.work_experience) return;
    update({
      ...parsedData,
      work_experience: parsedData.work_experience.filter((_, i) => i !== index),
    });
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-[17px] font-semibold text-[var(--app-text)] tracking-tight">
          Upload Your Resume
        </h2>
        <p className="text-[12.5px] text-[var(--app-text-dim)] mt-0.5">
          We read your education, experience, skills and contact details from it, so you do not have to type them.
        </p>
      </div>

      {!showReview ? (
        <div className="space-y-4">
          <div
            {...getRootProps()}
            className={`border border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
              isDragActive
                ? "border-[var(--app-text-dim)] bg-[var(--app-nested)]"
                : "border-[var(--app-border-strong)] bg-[var(--app-nested)] hover:border-[var(--app-border-emph)] hover:bg-[var(--app-active)]"
            }`}
          >
            <input {...getInputProps()} />
            {isParsing ? (
              <div className="py-6 flex flex-col items-center justify-center gap-2">
                <Loader2 className="w-8 h-8 text-[var(--app-text-dim)] animate-spin" />
                <p className="text-[13px] font-medium text-[var(--app-text)]">
                  Reading your resume…
                </p>
                <p className="text-[11.5px] text-[var(--app-label)]">
                  This takes a few seconds.
                </p>
              </div>
            ) : resumeFile ? (
              <div className="py-4 flex flex-col items-center justify-center gap-2">
                <FileText className="w-8 h-8 text-[var(--app-text)]" />
                <p className="text-[13px] font-semibold text-[var(--app-text)]">
                  {resumeFile.name}
                </p>
                <p className="text-[11.5px] text-[var(--app-text-dim)]">
                  {(resumeFile.size / 1024).toFixed(0)} KB · Click or drag to replace
                </p>
              </div>
            ) : (
              <div className="py-4 flex flex-col items-center justify-center gap-2">
                <div className="w-10 h-10 rounded-full bg-[var(--app-nested)] border border-[var(--app-border-strong)] flex items-center justify-center mb-1 text-[var(--app-text-dim)]">
                  <Upload className="w-5 h-5" />
                </div>
                <p className="text-[13px] font-medium text-[var(--app-text)]">
                  {hasResume ? "Your resume is saved. Drop another file here to replace it" : "Drag and drop your resume here"}
                </p>
                <p className="text-[11.5px] text-[var(--app-label)]">
                  or click to choose a file · {RESUME_RULE}
                </p>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 text-[11.5px] text-[var(--app-label)] justify-center">
            <CheckCircle2 className="w-3.5 h-3.5 text-[var(--app-text-dim)]" />
            <span>Only used for your profile and your applications</span>
          </div>
        </div>
      ) : (
        /* Parsed Data Review Panel */
        <div className="rounded-xl border border-[var(--app-border-strong)] bg-[var(--app-nested)] p-4 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--app-border-strong)]">
            <div>
              <h3 className="text-[13.5px] font-semibold text-[var(--app-text)]">
                What we found
              </h3>
              <p className="text-[11.5px] text-[var(--app-text-dim)] mt-0.5">
                Remove anything that is wrong, then continue. You can edit the rest in the next steps.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowReview(false)}
              className="text-[11.5px] text-[var(--app-text-dim)] hover:text-[var(--app-text)] transition-colors"
            >
              Choose another file
            </button>
          </div>

          <div className="space-y-3.5 text-[12.5px]">
            {/* Identity & Contact Summary */}
            <div className="p-3 rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-nested)] space-y-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--app-text-dim)]">
                Personal & Contact
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[var(--app-text)]">
                <div>
                  <span className="text-[var(--app-label)] block text-[10.5px]">Full Name</span>
                  <span className="font-medium">{parsedData?.name || "Not extracted"}</span>
                </div>
                <div>
                  <span className="text-[var(--app-label)] block text-[10.5px]">Location</span>
                  <span>{parsedData?.location || "Not extracted"}</span>
                </div>
                <div>
                  <span className="text-[var(--app-label)] block text-[10.5px]">Phone</span>
                  <span>{parsedData?.phone || "Not extracted"}</span>
                </div>
                <div>
                  <span className="text-[var(--app-label)] block text-[10.5px]">LinkedIn / GitHub</span>
                  <span className="truncate block">
                    {parsedData?.linkedin_url || parsedData?.github_url || "Not extracted"}
                  </span>
                </div>
              </div>
            </div>

            {/* Extracted Education */}
            <div className="p-3 rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-nested)] space-y-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--app-text-dim)]">
                Education ({parsedData?.education?.length || 0})
              </span>
              {!parsedData?.education?.length ? (
                <p className="text-[var(--app-label)] text-[11.5px]">No education records extracted.</p>
              ) : (
                <div className="space-y-1.5">
                  {parsedData.education.map((edu, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between gap-2 p-2 rounded border border-[var(--app-border-strong)] bg-[var(--app-nested)]"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-[var(--app-text)] truncate">
                          {edu.degree} {edu.field ? `in ${edu.field}` : ""}
                        </p>
                        <p className="text-[11px] text-[var(--app-label)]">
                          {edu.institution} {edu.graduation_year ? `· ${edu.graduation_year}` : ""}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeEducation(idx)}
                        className="text-[var(--app-label)] hover:text-red-400 p-1"
                        title="Remove entry"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Extracted Experience */}
            <div className="p-3 rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-nested)] space-y-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--app-text-dim)]">
                Work Experience ({parsedData?.work_experience?.length || 0})
              </span>
              {!parsedData?.work_experience?.length ? (
                <p className="text-[var(--app-label)] text-[11.5px]">No work experience records extracted.</p>
              ) : (
                <div className="space-y-1.5">
                  {parsedData.work_experience.map((exp, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between gap-2 p-2 rounded border border-[var(--app-border-strong)] bg-[var(--app-nested)]"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-[var(--app-text)] truncate">
                          {exp.title || "Role / Contributor"} · {exp.company || "Organization"}
                        </p>
                        <p className="text-[11px] text-[var(--app-label)]">
                          {exp.start_date || ""} {exp.end_date ? `– ${exp.end_date}` : exp.is_current ? "– Present" : ""}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeExperience(idx)}
                        className="text-[var(--app-label)] hover:text-red-400 p-1"
                        title="Remove entry"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Extracted Skills */}
            {parsedData?.skills && parsedData.skills.length > 0 && (
              <div className="p-3 rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-nested)] space-y-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--app-text-dim)]">
                  Skills ({parsedData.skills.length})
                </span>
                <div className="flex flex-wrap gap-1">
                  {parsedData.skills.slice(0, 15).map((sk) => (
                    <span
                      key={sk}
                      className="px-2 py-0.5 rounded bg-[var(--app-nested)] text-[var(--app-text)] border border-[var(--app-border-strong)] text-[11px]"
                    >
                      {sk}
                    </span>
                  ))}
                  {parsedData.skills.length > 15 && (
                    <span className="px-2 py-0.5 text-[var(--app-label)] text-[11px]">
                      +{parsedData.skills.length - 15} more
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

