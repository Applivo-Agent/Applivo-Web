"use client";

import React, { useState } from "react";
import { Upload, FileText, CheckCircle2, AlertCircle, Loader2, X, Plus, Trash2 } from "lucide-react";
import { useDropzone } from "react-dropzone";
import { onboardingApi } from "@/lib/api";
import { toast } from "sonner";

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
  resumeFile: File | null;
  onResumeFileChange: (file: File | null) => void;
  onApplyParsedData: (data: ParsedResumePayload) => void;
}

export function ResumeStep({
  resumeFile,
  onResumeFileChange,
  onApplyParsedData,
}: ResumeStepProps) {
  const [isParsing, setIsParsing] = useState(false);
  const [parsedData, setParsedData] = useState<ParsedResumePayload | null>(null);
  const [showReview, setShowReview] = useState(false);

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

        setParsedData(structured);
        setShowReview(true);
        toast.success("Resume parsed successfully! Review the extracted information below.");
      } else {
        toast.error(res.error || "Could not parse resume format.");
      }
    } catch (err: any) {
      const msg = err?.response?.data?.detail || "Error uploading or parsing resume.";
      toast.error(typeof msg === "string" ? msg : "Parsing failed.");
    } finally {
      setIsParsing(false);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { "application/pdf": [".pdf"] },
    maxFiles: 1,
    onDrop: (files) => {
      const file = files[0];
      if (file) {
        onResumeFileChange(file);
        void handleParse(file);
      }
    },
  });

  const handleApply = () => {
    if (!parsedData) return;
    onApplyParsedData(parsedData);
    setShowReview(false);
    toast.success("Resume data successfully applied across all onboarding steps.");
  };

  const removeEducation = (index: number) => {
    if (!parsedData?.education) return;
    setParsedData({
      ...parsedData,
      education: parsedData.education.filter((_, i) => i !== index),
    });
  };

  const removeExperience = (index: number) => {
    if (!parsedData?.work_experience) return;
    setParsedData({
      ...parsedData,
      work_experience: parsedData.work_experience.filter((_, i) => i !== index),
    });
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-[17px] font-semibold text-zinc-100 tracking-tight">
          Upload Your Resume
        </h2>
        <p className="text-[12.5px] text-zinc-400 mt-0.5">
          Upload your PDF resume to automatically populate education, work history, skills, and contact details.
        </p>
      </div>

      {!showReview ? (
        <div className="space-y-4">
          <div
            {...getRootProps()}
            className={`border border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
              isDragActive
                ? "border-zinc-300 bg-zinc-800/40"
                : "border-zinc-800 bg-zinc-950/60 hover:border-zinc-700 hover:bg-zinc-900/40"
            }`}
          >
            <input {...getInputProps()} />
            {isParsing ? (
              <div className="py-6 flex flex-col items-center justify-center gap-2">
                <Loader2 className="w-8 h-8 text-zinc-400 animate-spin" />
                <p className="text-[13px] font-medium text-zinc-200">
                  Parsing resume structure and extracting sections…
                </p>
                <p className="text-[11.5px] text-zinc-500">
                  This takes about 2-3 seconds using localized heuristics.
                </p>
              </div>
            ) : resumeFile ? (
              <div className="py-4 flex flex-col items-center justify-center gap-2">
                <FileText className="w-8 h-8 text-zinc-300" />
                <p className="text-[13px] font-semibold text-zinc-100">
                  {resumeFile.name}
                </p>
                <p className="text-[11.5px] text-zinc-400">
                  {(resumeFile.size / 1024).toFixed(0)} KB · Click or drag to replace
                </p>
              </div>
            ) : (
              <div className="py-4 flex flex-col items-center justify-center gap-2">
                <div className="w-10 h-10 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center mb-1 text-zinc-400">
                  <Upload className="w-5 h-5" />
                </div>
                <p className="text-[13px] font-medium text-zinc-200">
                  Drag and drop your PDF resume here
                </p>
                <p className="text-[11.5px] text-zinc-500">
                  or click to select file from your computer (PDF only, up to 10MB)
                </p>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 text-[11.5px] text-zinc-500 justify-center">
            <CheckCircle2 className="w-3.5 h-3.5 text-zinc-400" />
            <span>Encrypted at rest · Parsed without storing third-party data</span>
          </div>
        </div>
      ) : (
        /* Parsed Data Review Panel */
        <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-4 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
            <div>
              <h3 className="text-[13.5px] font-semibold text-zinc-100">
                Extracted Data Review
              </h3>
              <p className="text-[11.5px] text-zinc-400 mt-0.5">
                Review and edit extracted details before applying them to the form.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowReview(false)}
              className="text-[11.5px] text-zinc-400 hover:text-white transition-colors"
            >
              Re-upload PDF
            </button>
          </div>

          <div className="max-h-[340px] overflow-y-auto space-y-3.5 pr-1 text-[12.5px]">
            {/* Identity & Contact Summary */}
            <div className="p-3 rounded-lg border border-zinc-800 bg-zinc-900/50 space-y-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                Personal & Contact
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-zinc-300">
                <div>
                  <span className="text-zinc-500 block text-[10.5px]">Full Name</span>
                  <span className="font-medium">{parsedData?.name || "Not extracted"}</span>
                </div>
                <div>
                  <span className="text-zinc-500 block text-[10.5px]">Location</span>
                  <span>{parsedData?.location || "Not extracted"}</span>
                </div>
                <div>
                  <span className="text-zinc-500 block text-[10.5px]">Phone</span>
                  <span>{parsedData?.phone || "Not extracted"}</span>
                </div>
                <div>
                  <span className="text-zinc-500 block text-[10.5px]">LinkedIn / GitHub</span>
                  <span className="truncate block">
                    {parsedData?.linkedin_url || parsedData?.github_url || "Not extracted"}
                  </span>
                </div>
              </div>
            </div>

            {/* Extracted Education */}
            <div className="p-3 rounded-lg border border-zinc-800 bg-zinc-900/50 space-y-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                Education ({parsedData?.education?.length || 0})
              </span>
              {!parsedData?.education?.length ? (
                <p className="text-zinc-500 text-[11.5px]">No education records extracted.</p>
              ) : (
                <div className="space-y-1.5">
                  {parsedData.education.map((edu, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between gap-2 p-2 rounded border border-zinc-800/80 bg-zinc-950/60"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-zinc-200 truncate">
                          {edu.degree} {edu.field ? `in ${edu.field}` : ""}
                        </p>
                        <p className="text-[11px] text-zinc-500">
                          {edu.institution} {edu.graduation_year ? `· ${edu.graduation_year}` : ""}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeEducation(idx)}
                        className="text-zinc-500 hover:text-red-400 p-1"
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
            <div className="p-3 rounded-lg border border-zinc-800 bg-zinc-900/50 space-y-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                Work Experience ({parsedData?.work_experience?.length || 0})
              </span>
              {!parsedData?.work_experience?.length ? (
                <p className="text-zinc-500 text-[11.5px]">No work experience records extracted.</p>
              ) : (
                <div className="space-y-1.5">
                  {parsedData.work_experience.map((exp, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between gap-2 p-2 rounded border border-zinc-800/80 bg-zinc-950/60"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-zinc-200 truncate">
                          {exp.title || "Role / Contributor"} · {exp.company || "Organization"}
                        </p>
                        <p className="text-[11px] text-zinc-500">
                          {exp.start_date || ""} {exp.end_date ? `– ${exp.end_date}` : exp.is_current ? "– Present" : ""}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeExperience(idx)}
                        className="text-zinc-500 hover:text-red-400 p-1"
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
              <div className="p-3 rounded-lg border border-zinc-800 bg-zinc-900/50 space-y-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  Skills ({parsedData.skills.length})
                </span>
                <div className="flex flex-wrap gap-1">
                  {parsedData.skills.slice(0, 15).map((sk) => (
                    <span
                      key={sk}
                      className="px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 border border-zinc-700/60 text-[11px]"
                    >
                      {sk}
                    </span>
                  ))}
                  {parsedData.skills.length > 15 && (
                    <span className="px-2 py-0.5 text-zinc-500 text-[11px]">
                      +{parsedData.skills.length - 15} more
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Action buttons */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-2.5">
            <button
              type="button"
              onClick={() => setShowReview(false)}
              className="w-full sm:w-auto px-4 h-9 rounded-lg border border-zinc-700 bg-zinc-900/60 text-zinc-300 hover:text-white text-[12.5px] font-medium transition-colors cursor-pointer"
            >
              Back to Upload
            </button>
            <button
              type="button"
              onClick={handleApply}
              className="w-full sm:w-auto px-5 h-9 inline-flex items-center justify-center gap-1.5 rounded-lg bg-white text-zinc-950 hover:bg-zinc-200 text-[12.5px] font-semibold transition-colors cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              Apply to Profile & Continue
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

