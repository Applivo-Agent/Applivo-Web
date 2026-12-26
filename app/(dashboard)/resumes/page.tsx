"use client";

import { useConfirm } from "@/components/ui/use-confirm";
import { RESUME_RULE } from "@/lib/resume-files";
import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { resumesApi } from "@/lib/api";
import { useSubscription } from "@/lib/subscription";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import {
  Bookmark,
  SlidersHorizontal,
  ListFilter,
  Palette,
  ChevronDown,
  ChevronRight,
  Upload,
  Plus,
  FileText,
  Check,
} from "lucide-react";
import { HeroBanner } from "@/components/resumes/hero-banner";
import { TemplateCard, TemplateItem } from "@/components/resumes/template-card";
import { UploadedResumeCard, UserResumeItem } from "@/components/resumes/uploaded-resume-card";
import { ResumeUploadModal } from "@/components/resumes/resume-upload-modal";
import { ResumeImportDialog } from "@/components/resumes/resume-import-dialog";
import { TemplatePreviewModal } from "@/components/resumes/template-preview-modal";
import { ResumeCustomizeModal } from "@/components/resumes/resume-customize-modal";

// ── Forma Template Catalog Mapped to Backend LaTeX Templates ────────────────
const TEMPLATE_CATALOG: TemplateItem[] = [
  // ── Freshly Published ──
  {
    id: "default",
    name: "default",
    displayName: "Bold Accent Resume",
    creator: "Gary Stewart",
    publishedText: "Published today",
    style: "modern",
    industry: "product",
    isPopular: true,
    isAtsFriendly: true,
    description: "Modern layout with a bold left accent column, ideal for product, design, and growth roles.",
  },
  {
    id: "resume_professional",
    name: "resume_professional",
    displayName: "Classic Professional CV",
    creator: "Gary Stewart",
    publishedText: "Published today",
    style: "professional",
    industry: "finance",
    isAtsFriendly: true,
    description: "Refined two-column corporate structure optimized for executive, corporate, and finance positions.",
  },
  {
    id: "resume_puneet",
    name: "resume_puneet",
    displayName: "Modern Personal Profile",
    creator: "Gary Stewart",
    publishedText: "Published today",
    style: "modern",
    industry: "software",
    isPopular: true,
    isAtsFriendly: true,
    description: "Sleek contemporary layout with a strong personal branding focus and clean section dividers.",
  },
  {
    id: "resume_executive",
    name: "resume_executive",
    displayName: "Minimal Executive Resume",
    creator: "Maria Pearl",
    publishedText: "Published yesterday",
    style: "minimal",
    industry: "executive",
    isAtsFriendly: true,
    description: "Ultra-clean minimalist document with structured bullet points and high-density readability.",
  },

  // ── AI-Generated Templates ──
  {
    id: "resume_iiit",
    name: "resume_iiit",
    displayName: "Clean Starter Resume",
    creator: "Thomas Luke",
    publishedText: "Updated this week",
    style: "academic",
    industry: "software",
    isAiGenerated: true,
    isAtsFriendly: true,
    description: "Balanced, structured layout designed for early-career engineers and new graduates.",
  },
  {
    id: "resume_harshibar",
    name: "resume_harshibar",
    displayName: "Editorial Style CV",
    creator: "Mark Moore",
    publishedText: "Updated this week",
    style: "editorial",
    industry: "marketing",
    isAiGenerated: true,
    description: "High-contrast editorial typography with academic publication, teaching, and research sections.",
  },
  {
    id: "resume_academic",
    name: "resume_academic",
    displayName: "Structured Skills Resume",
    creator: "Jerry Hernandez",
    publishedText: "Updated this week",
    style: "modern",
    industry: "marketing",
    isAiGenerated: true,
    isPopular: true,
    description: "Refined banner header with structured portfolio and skill highlight sections.",
  },
];

export default function ResumesPage() {
  const qc = useQueryClient();
  const { isPro, isPremium } = useSubscription();

  // Queries
  const { data: resumes, isLoading: resumesLoading } = useQuery({
    queryKey: ["resumes"],
    queryFn: () => resumesApi.list().then((r) => r.data),
  });

  const { data: templatesResp, isLoading: templatesLoading } = useQuery({
    queryKey: ["latex-templates"],
    queryFn: () => resumesApi.getLatexTemplates().then((r) => r.data),
  });

  // Mutations
  const uploadMut = useMutation({
    mutationFn: (file: File) => {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("name", file.name.replace(/\.pdf$/i, ""));
      return resumesApi.upload(fd);
    },
    onSuccess: (_res, file) => {
      toast.success("Resume uploaded. Check what we found for your profile.");
      setImportFile(file);              // the same review step as "Import from Resume" on the Profile page
      qc.invalidateQueries({ queryKey: ["resumes"] });
    },
    onError: (err: any) =>
      toast.error(err?.response?.data?.detail || "Failed to upload resume"),
  });

  const setDefaultMut = useMutation({
    mutationFn: (id: string) => resumesApi.setDefault(id),
    onSuccess: () => {
      toast.success("Primary resume updated");
      qc.invalidateQueries({ queryKey: ["resumes"] });
    },
    onError: (err: any) =>
      toast.error(err?.response?.data?.detail || "Failed to set default resume"),
  });

  const deleteMut = useMutation({
    mutationFn: (id: string) => resumesApi.delete(id),
    onSuccess: () => {
      toast.success("Resume deleted");
      qc.invalidateQueries({ queryKey: ["resumes"] });
    },
    onError: (err: any) =>
      toast.error(err?.response?.data?.detail || "Failed to delete resume"),
  });

  const selectTemplateMut = useMutation({
    mutationFn: (name: string) => {
      // Map aliases to backend supported LaTeX templates
      const backendName = name === "resume_executive" ? "resume_professional" : name;
      return resumesApi.selectLatexTemplate(backendName);
    },
    onSuccess: () => {
      toast.success("Active LaTeX resume template updated!");
      qc.invalidateQueries({ queryKey: ["latex-templates"] });
    },
    onError: (err: any) =>
      toast.error(err?.response?.data?.detail || "Failed to change template"),
  });

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRole, setSelectedRole] = useState("");
  const [selectedStyle, setSelectedStyle] = useState("");
  const [selectedIndustry, setSelectedIndustry] = useState("");
  const [creationType, setCreationType] = useState<"all" | "standard" | "ai">("all");
  const [savedOnly, setSavedOnly] = useState(false);
  const [savedTemplates, setSavedTemplates] = useState<string[]>(["default", "resume_puneet"]);

  // Modals & Popovers state
  const [ask, confirmBox] = useConfirm();
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [previewTemplate, setPreviewTemplate] = useState<TemplateItem | null>(null);
  const [customizeResume, setCustomizeResume] = useState<any | null>(null);
  const [creationTypeOpen, setCreationTypeOpen] = useState(false);
  const [styleOpen, setStyleOpen] = useState(false);
  const [industryOpen, setIndustryOpen] = useState(false);

  const activeTemplateName = templatesResp?.selected || "default";

  // Filter templates
  const filteredTemplates = useMemo(() => {
    return TEMPLATE_CATALOG.filter((t) => {
      if (savedOnly && !savedTemplates.includes(t.name)) return false;
      if (creationType === "ai" && !t.isAiGenerated) return false;
      if (creationType === "standard" && t.isAiGenerated) return false;
      if (selectedStyle && t.style !== selectedStyle) return false;
      if (selectedRole && t.industry !== selectedRole) return false;
      if (selectedIndustry && t.industry !== selectedIndustry) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const matchesName = t.displayName.toLowerCase().includes(q);
        const matchesDesc = (t.description || "").toLowerCase().includes(q);
        const matchesCreator = (t.creator || "").toLowerCase().includes(q);
        const matchesStyle = (t.style || "").toLowerCase().includes(q);
        if (!matchesName && !matchesDesc && !matchesCreator && !matchesStyle) return false;
      }
      return true;
    });
  }, [savedOnly, savedTemplates, creationType, selectedStyle, selectedRole, selectedIndustry, searchQuery]);

  // Freshly published collection (First 4)
  const freshlyPublished = useMemo(() => {
    return filteredTemplates.filter((t) => !t.isAiGenerated).slice(0, 4);
  }, [filteredTemplates]);

  // AI Generated collection (Remaining or AI tagged)
  const aiGeneratedTemplates = useMemo(() => {
    const aiList = filteredTemplates.filter((t) => t.isAiGenerated);
    return aiList.length ? aiList.slice(0, 4) : filteredTemplates.slice(4, 8);
  }, [filteredTemplates]);

  // Most Popular collection (Top 4 templates)
  const mostPopularTemplates = useMemo(() => {
    return filteredTemplates.filter((t) => t.isPopular || t.isAtsFriendly).slice(0, 4);
  }, [filteredTemplates]);

  // Primary uploaded resume
  const primaryResume = useMemo(() => {
    return (resumes || []).find((r: any) => Boolean(r.is_default)) || resumes?.[0];
  }, [resumes]);

  // Clean Silent Blob Download Handler (Does NOT open raw API URL in browser tab)
  const handleDownload = async (resumeId: string, filename?: string) => {
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("applivo_token") || localStorage.getItem("token") || "" : "";
      toast.info("Preparing download...");
      const response = await fetch(`/api/resumes/${resumeId}/file`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error("Download failed");
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename || "resume.pdf";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success("Resume downloaded");
    } catch {
      toast.error("Failed to download resume file");
    }
  };

  return (
    <div className="w-full min-w-0 space-y-4 pb-12">
      {/* ── 1. Search Hero Banner (Forma Style) ── */}
      <HeroBanner
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedRole={selectedRole}
        onRoleChange={setSelectedRole}
        selectedStyle={selectedStyle}
        onStyleChange={setSelectedStyle}
      />

      {/* ── 2. Compact Filter Toolbar (Exact Match to Forma Reference) ── */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
        {/* Left Filter Controls */}
        <div className="flex flex-wrap items-center gap-1.5">
          {/* 1. Saved Button */}
          <button
            type="button"
            onClick={() => setSavedOnly(!savedOnly)}
            className={cn(
              "h-7 px-2.5 rounded-lg text-[11.5px] font-medium border transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs",
              savedOnly
                ? "bg-[var(--app-text)] text-[var(--app-bg)] border-[var(--app-text)] font-semibold"
                : "bg-[var(--app-card)] text-[var(--app-text)] border-[var(--app-border)] hover:border-[var(--app-border-strong)]"
            )}
          >
            <Bookmark className={cn("w-3 h-3", savedOnly ? "fill-current" : "text-[var(--app-label)]")} />
            <span>Saved</span>
          </button>

          {/* 2. Creation Type Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setCreationTypeOpen(!creationTypeOpen);
                setStyleOpen(false);
                setIndustryOpen(false);
              }}
              className={cn(
                "h-7 px-2.5 rounded-lg text-[11.5px] font-medium border transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs",
                creationType !== "all"
                  ? "bg-[var(--app-text)] text-[var(--app-bg)] border-[var(--app-text)] font-semibold"
                  : "bg-[var(--app-card)] text-[var(--app-text)] border-[var(--app-border)] hover:border-[var(--app-border-strong)]"
              )}
            >
              <ListFilter className="w-3 h-3 text-[var(--app-label)]" />
              <span>{creationType === "all" ? "Creation Type" : creationType === "ai" ? "AI Generated" : "Standard"}</span>
            </button>

            {creationTypeOpen && (
              <div className="absolute left-0 top-full mt-1.5 z-30 w-48 rounded-xl bg-[var(--app-card)] border border-[var(--app-border-strong)] shadow-xl p-1 text-[12px] animate-in fade-in zoom-in-95 duration-100">
                <button
                  type="button"
                  onClick={() => {
                    setCreationType("all");
                    setCreationTypeOpen(false);
                  }}
                  className={cn(
                    "w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left cursor-pointer",
                    creationType === "all" ? "bg-[var(--app-active)] text-[var(--app-text)] font-semibold" : "text-[var(--app-text)] hover:bg-[var(--app-hover)]"
                  )}
                >
                  <span>All Creation Types</span>
                  {creationType === "all" && <Check className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCreationType("standard");
                    setCreationTypeOpen(false);
                  }}
                  className={cn(
                    "w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left cursor-pointer",
                    creationType === "standard" ? "bg-[var(--app-active)] text-[var(--app-text)] font-semibold" : "text-[var(--app-text)] hover:bg-[var(--app-hover)]"
                  )}
                >
                  <span>Standard Templates</span>
                  {creationType === "standard" && <Check className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCreationType("ai");
                    setCreationTypeOpen(false);
                  }}
                  className={cn(
                    "w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left cursor-pointer",
                    creationType === "ai" ? "bg-[var(--app-active)] text-[var(--app-text)] font-semibold" : "text-[var(--app-text)] hover:bg-[var(--app-hover)]"
                  )}
                >
                  <span>AI Generated</span>
                  {creationType === "ai" && <Check className="w-3.5 h-3.5" />}
                </button>
              </div>
            )}
          </div>

          {/* 3. Style Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setStyleOpen(!styleOpen);
                setCreationTypeOpen(false);
                setIndustryOpen(false);
              }}
              className={cn(
                "h-7 px-2.5 rounded-lg text-[11.5px] font-medium border transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs",
                selectedStyle
                  ? "bg-[var(--app-text)] text-[var(--app-bg)] border-[var(--app-text)] font-semibold"
                  : "bg-[var(--app-card)] text-[var(--app-text)] border-[var(--app-border)] hover:border-[var(--app-border-strong)]"
              )}
            >
              <Palette className="w-3 h-3 text-[var(--app-label)]" />
              <span>{selectedStyle ? selectedStyle.charAt(0).toUpperCase() + selectedStyle.slice(1) : "Style"}</span>
            </button>

            {styleOpen && (
              <div className="absolute left-0 top-full mt-1.5 z-30 w-44 rounded-xl bg-[var(--app-card)] border border-[var(--app-border-strong)] shadow-xl p-1 text-[11.5px] animate-in fade-in zoom-in-95 duration-100">
                {[
                  { id: "", label: "All Styles" },
                  { id: "modern", label: "Modern" },
                  { id: "professional", label: "Professional" },
                  { id: "academic", label: "Academic" },
                  { id: "minimal", label: "Minimal" },
                  { id: "editorial", label: "Editorial" },
                ].map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      setSelectedStyle(s.id);
                      setStyleOpen(false);
                    }}
                    className={cn(
                      "w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left cursor-pointer",
                      selectedStyle === s.id ? "bg-[var(--app-active)] text-[var(--app-text)] font-semibold" : "text-[var(--app-text)] hover:bg-[var(--app-hover)]"
                    )}
                  >
                    <span>{s.label}</span>
                    {selectedStyle === s.id && <Check className="w-3.5 h-3.5" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 4. Industry Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setIndustryOpen(!industryOpen);
                setCreationTypeOpen(false);
                setStyleOpen(false);
              }}
              className={cn(
                "h-7 px-2.5 rounded-lg text-[11.5px] font-medium border transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs",
                selectedIndustry
                  ? "bg-[var(--app-text)] text-[var(--app-bg)] border-[var(--app-text)] font-semibold"
                  : "bg-[var(--app-card)] text-[var(--app-text)] border-[var(--app-border)] hover:border-[var(--app-border-strong)]"
              )}
            >
              <span>{selectedIndustry ? selectedIndustry.charAt(0).toUpperCase() + selectedIndustry.slice(1) : "Industry"}</span>
              <ChevronDown className="w-3 h-3 text-[var(--app-label)]" />
            </button>

            {industryOpen && (
              <div className="absolute left-0 top-full mt-1.5 z-30 w-48 rounded-xl bg-[var(--app-card)] border border-[var(--app-border-strong)] shadow-xl p-1 text-[11.5px] animate-in fade-in zoom-in-95 duration-100">
                {[
                  { id: "", label: "All Industries" },
                  { id: "software", label: "Software Engineering" },
                  { id: "product", label: "Product Management" },
                  { id: "marketing", label: "Marketing & Growth" },
                  { id: "finance", label: "Finance & Operations" },
                  { id: "executive", label: "Executive & Leadership" },
                ].map((ind) => (
                  <button
                    key={ind.id}
                    type="button"
                    onClick={() => {
                      setSelectedIndustry(ind.id);
                      setIndustryOpen(false);
                    }}
                    className={cn(
                      "w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left cursor-pointer",
                      selectedIndustry === ind.id ? "bg-[var(--app-active)] text-[var(--app-text)] font-semibold" : "text-[var(--app-text)] hover:bg-[var(--app-hover)]"
                    )}
                  >
                    <span>{ind.label}</span>
                    {selectedIndustry === ind.id && <Check className="w-3.5 h-3.5" />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── 3. Your Resume (User's Uploaded Resumes In Same Card Format) ── */}
      <section className="space-y-2 pt-1">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-[14px] font-semibold text-[var(--app-text)] tracking-tight">
              Your Resume
            </h3>
            <p className="text-[12px] text-[var(--app-text-dim)]">
              Your uploaded resume, ready to customize.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setUploadModalOpen(true)}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[var(--app-text)] px-3 text-[12.5px] font-semibold text-[var(--app-bg)] hover:opacity-90 transition-opacity cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload Resume</span>
          </button>
        </div>

        {/* Render uploaded resumes in 4-column grid with identical card geometry */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {resumes && resumes.length > 0 ? (
            resumes.map((r: any) => (
              <UploadedResumeCard
                key={r.id}
                resume={r}
                isPrimary={Boolean(r.is_default)}
                onSelectPrimary={() => setDefaultMut.mutate(r.id)}
                onDelete={() => {
                  void ask({ title: `Delete ${r.name}?`, description: "The file is removed from Applivo. This cannot be undone.", confirmLabel: "Delete", destructive: true })
                    .then((yes) => { if (yes) deleteMut.mutate(r.id); });
                }}
                onDownload={() => handleDownload(r.id, r.name)}
                onPreview={() => setCustomizeResume(r)}
              />
            ))
          ) : (
            // Empty state placeholder matching exact card proportions
            <div
              onClick={() => setUploadModalOpen(true)}
              className="flex flex-col items-center justify-center p-4 rounded-xl border border-dashed border-[var(--app-border-strong)] bg-[var(--app-card)] hover:border-[var(--app-text-dim)] transition-all cursor-pointer min-h-[190px] text-center space-y-1.5 group shadow-2xs"
            >
              <div className="w-8 h-8 rounded-full bg-[var(--app-inset)] flex items-center justify-center text-[var(--app-text-dim)] group-hover:text-[var(--app-text)] group-hover:scale-105 transition-all">
                <Plus className="w-4 h-4" />
              </div>
              <div className="space-y-0.5">
                <p className="text-[12.5px] font-semibold text-[var(--app-text)]">
                  Upload your resume
                </p>
                <p className="text-[11px] text-[var(--app-text-dim)] max-w-xs">
                  {RESUME_RULE}
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ── 4. Freshly Published Templates ── */}
      <section id="templates-catalog-section" className="space-y-2 pt-2 scroll-mt-6">
        <div className="flex items-center gap-1 text-[14px] font-semibold text-[var(--app-text)] tracking-tight">
          <span>Freshly Published</span>
          <ChevronRight className="w-3.5 h-3.5 text-[var(--app-text-dim)]" />
        </div>
        <p className="text-[12px] text-[var(--app-text-dim)] -mt-1.5">
          Our newest templates, hot off the press.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {freshlyPublished.map((tpl) => (
            <TemplateCard
              key={tpl.id}
              template={tpl}
              isSelected={activeTemplateName === tpl.name}
              isLocked={Boolean(tpl.tier && !isPro && !isPremium)}
              onSelect={() => selectTemplateMut.mutate(tpl.name)}
              onPreview={() => setPreviewTemplate(tpl)}
            />
          ))}
        </div>
      </section>

      {/* ── 5. AI-Generated Templates ── */}
      <section className="space-y-2 pt-2">
        <div className="flex items-center gap-1 text-[14px] font-semibold text-[var(--app-text)] tracking-tight">
          <span>AI-Generated Templates</span>
          <ChevronRight className="w-3.5 h-3.5 text-[var(--app-text-dim)]" />
        </div>
        <p className="text-[12px] text-[var(--app-text-dim)] -mt-1.5">
          Templates created by AI based on job roles, experience level, and industry needs.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {aiGeneratedTemplates.map((tpl) => (
            <TemplateCard
              key={tpl.id}
              template={tpl}
              isSelected={activeTemplateName === tpl.name}
              isLocked={Boolean(tpl.tier && !isPro && !isPremium)}
              onSelect={() => selectTemplateMut.mutate(tpl.name)}
              onPreview={() => setPreviewTemplate(tpl)}
            />
          ))}
        </div>
      </section>

      {/* ── 6. Most Popular Templates ── */}
      {mostPopularTemplates.length > 0 && (
        <section className="space-y-2 pt-2">
          <div className="flex items-center gap-1 text-[14px] font-semibold text-[var(--app-text)] tracking-tight">
            <span>Most Popular Templates</span>
            <ChevronRight className="w-3.5 h-3.5 text-[var(--app-text-dim)]" />
          </div>
          <p className="text-[12px] text-[var(--app-text-dim)] -mt-1.5">
            Frequently used templates with proven results across top tech, product, and engineering roles.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {mostPopularTemplates.map((tpl) => (
              <TemplateCard
                key={`popular-${tpl.id}`}
                template={tpl}
                isSelected={activeTemplateName === tpl.name}
                isLocked={Boolean(tpl.tier && !isPro && !isPremium)}
                onSelect={() => selectTemplateMut.mutate(tpl.name)}
                onPreview={() => setPreviewTemplate(tpl)}
              />
            ))}
          </div>
        </section>
      )}

      {confirmBox}

      {/* ── Upload Resume Modal ── */}
      <ResumeUploadModal
        isOpen={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        onUpload={(file) => uploadMut.mutateAsync(file)}
        isUploading={uploadMut.isPending}
      />

      {/* ── What the uploaded resume says, reviewed before it goes into the profile ── */}
      <ResumeImportDialog
        open={Boolean(importFile)}
        initialFile={importFile}
        onOpenChange={(open) => { if (!open) setImportFile(null); }}
        onSuccess={() => {
          qc.invalidateQueries({ queryKey: ["profile"] });
          qc.invalidateQueries({ queryKey: ["profile-skills"] });
        }}
      />

      {/* ── Detailed Template Preview Modal ── */}
      <TemplatePreviewModal
        template={previewTemplate}
        isSelected={activeTemplateName === previewTemplate?.name}
        isLocked={Boolean(previewTemplate?.tier && !isPro && !isPremium)}
        onClose={() => setPreviewTemplate(null)}
        onSelect={() => {
          if (previewTemplate) {
            selectTemplateMut.mutate(previewTemplate.name);
          }
        }}
      />

      {/* ── Resume Customize Modal (Opens when user clicks Customize on uploaded resume) ── */}
      <ResumeCustomizeModal
        resume={customizeResume}
        isOpen={Boolean(customizeResume)}
        isPrimary={Boolean(customizeResume?.is_default)}
        templates={TEMPLATE_CATALOG}
        activeTemplateName={activeTemplateName}
        onClose={() => setCustomizeResume(null)}
        onSelectTemplate={(tplName) => {
          selectTemplateMut.mutate(tplName);
          setCustomizeResume(null);
        }}
        onSetPrimary={() => {
          if (customizeResume) {
            setDefaultMut.mutate(customizeResume.id);
            setCustomizeResume(null);
          }
        }}
        onDownload={() => {
          if (customizeResume) {
            handleDownload(customizeResume.id, customizeResume.name);
          }
        }}
      />
    </div>
  );
}
