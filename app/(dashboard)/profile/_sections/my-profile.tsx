"use client";

import React, { useState } from "react";
import {
  BadgeCheck,
  Edit3,
  Copy,
  Check,
  AlertCircle,
  ExternalLink,
  Globe,
  Loader2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { buttonCls, primaryBtnCls, inputCls } from "@/components/settings/controls";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

function LinkedInIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9v8.37H9.2V10.9H6.46M7.83 6.64c-.9 0-1.63.73-1.63 1.63 0 .9.73 1.63 1.63 1.63.9 0 1.63-.73 1.63-1.63 0-.9-.73-1.63-1.63-1.63Z" />
    </svg>
  );
}

function GitHubIcon({ className = "w-4 h-4" }: { className?: string }) {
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

interface MyProfileSectionProps {
  profile: any;
  user: any;
  onUpdate: (data: Record<string, any>) => Promise<any>;
  isUpdating: boolean;
}

export function MyProfileSection({ profile, user, onUpdate, isUpdating }: MyProfileSectionProps) {
  const [copiedId, setCopiedId] = useState(false);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [isEditSummaryOpen, setIsEditSummaryOpen] = useState(false);
  const [isEditLinksOpen, setIsEditLinksOpen] = useState(false);

  // Forms
  const [profileForm, setProfileForm] = useState({
    full_name: "",
    phone: "",
    location: "",
  });

  const [summaryForm, setSummaryForm] = useState({
    professional_summary: "",
    experience_level: "ENTRY",
    desired_roles: [] as string[],
    desired_roles_input: "",
  });

  const [linksForm, setLinksForm] = useState({
    linkedin_url: "",
    github_url: "",
    portfolio_url: "",
  });

  const handleCopyId = () => {
    if (!user?.id) return;
    navigator.clipboard.writeText(user.id);
    setCopiedId(true);
    toast.success("Applivo ID copied to clipboard");
    setTimeout(() => setCopiedId(false), 2000);
  };

  const getInitials = (name?: string | null, email?: string | null) => {
    if (name && name.trim()) {
      const parts = name.trim().split(/\s+/);
      if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
      return name.slice(0, 2).toUpperCase();
    }
    if (email) return email.slice(0, 2).toUpperCase();
    return "AP";
  };

  const formatExperienceLevel = (val?: string) => {
    if (!val) return "Not specified";
    const clean = val.replace(/_/g, " ").toLowerCase();
    return clean.replace(/\b\w/g, (c) => c.toUpperCase());
  };

  // Open Handlers
  const openEditProfile = () => {
    setProfileForm({
      full_name: profile?.full_name || user?.full_name || "",
      phone: profile?.phone || "",
      location: profile?.location || "",
    });
    setIsEditProfileOpen(true);
  };

  const openEditSummary = () => {
    setSummaryForm({
      professional_summary: profile?.professional_summary || "",
      experience_level: profile?.experience_level || "ENTRY",
      desired_roles: Array.isArray(profile?.desired_roles) ? [...profile.desired_roles] : [],
      desired_roles_input: "",
    });
    setIsEditSummaryOpen(true);
  };

  const openEditLinks = () => {
    setLinksForm({
      linkedin_url: profile?.linkedin_url || "",
      github_url: profile?.github_url || "",
      portfolio_url: profile?.portfolio_url || "",
    });
    setIsEditLinksOpen(true);
  };

  // Submit Handlers
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await onUpdate({
        full_name: profileForm.full_name.trim(),
        phone: profileForm.phone.trim(),
        location: profileForm.location.trim(),
      });
      setIsEditProfileOpen(false);
      toast.success("Profile information updated");
    } catch {
      toast.error("Failed to update profile");
    }
  };

  const handleSaveSummary = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      let finalRoles = [...summaryForm.desired_roles];
      if (summaryForm.desired_roles_input.trim()) {
        const extra = summaryForm.desired_roles_input.trim();
        if (!finalRoles.includes(extra)) finalRoles.push(extra);
      }
      await onUpdate({
        professional_summary: summaryForm.professional_summary.trim(),
        experience_level: summaryForm.experience_level,
        desired_roles: finalRoles,
      });
      setIsEditSummaryOpen(false);
      toast.success("Professional summary updated");
    } catch {
      toast.error("Failed to update summary");
    }
  };

  const handleSaveLinks = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await onUpdate({
        linkedin_url: sanitizeUrl(linksForm.linkedin_url),
        github_url: sanitizeUrl(linksForm.github_url),
        portfolio_url: sanitizeUrl(linksForm.portfolio_url),
      });
      setIsEditLinksOpen(false);
      toast.success("Social and portfolio links updated");
    } catch {
      toast.error("Failed to update links");
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Identity header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex items-center gap-4 min-w-0">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-[var(--app-border)] bg-[var(--app-nested)] text-[20px] font-semibold text-[var(--app-text)]">
            {getInitials(profile?.full_name || user?.full_name, user?.email)}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h2 className="truncate text-[20px] font-semibold tracking-tight text-[var(--app-text)]">
                {profile?.full_name || user?.full_name || "Anonymous User"}
              </h2>
              {user?.is_verified ? (
                <span title="Email verified" className="inline-flex"><BadgeCheck className="h-[18px] w-[18px] text-sky-500" aria-label="Verified" /></span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-md border border-amber-500/20 bg-amber-500/10 px-1.5 py-0.5 text-[11px] font-medium text-amber-500">
                  <AlertCircle className="h-3 w-3" /> Unverified
                </span>
              )}
            </div>
            <p className="mt-0.5 truncate text-[13px] text-[var(--app-text-dim)]">{user?.email || "No email"}</p>
          </div>
        </div>
        <button type="button" onClick={openEditProfile} className={cn(buttonCls, "shrink-0 self-start sm:self-auto")}>
          <Edit3 className="h-3.5 w-3.5 text-zinc-400" />
          <span>Edit Profile</span>
        </button>
      </div>

      {/* 2. Personal details */}
      <DetailCard title="Personal details" onEdit={openEditProfile}>
        <Row label="Full name">{profile?.full_name || user?.full_name || <Empty text="Not added" />}</Row>
        <Row label="Email">{user?.email || <Empty />}</Row>
        <Row label="Phone number">{profile?.phone || <Empty text="Not added" />}</Row>
        <Row label="Location">{profile?.location || <Empty text="Not added" />}</Row>
        <Row label="Applivo ID">
          <span className="inline-flex min-w-0 items-center gap-2">
            <span className="truncate font-mono text-[12px] text-[var(--app-text-dim)]">{user?.id || "—"}</span>
            <button
              type="button"
              onClick={handleCopyId}
              className="inline-flex shrink-0 items-center gap-1 text-[12px] text-[var(--app-text-dim)] hover:text-[var(--app-text)] transition-colors"
              title="Copy Applivo ID"
            >
              {copiedId ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedId ? "Copied" : "Copy"}</span>
            </button>
          </span>
        </Row>
      </DetailCard>

      {/* 3. Career summary */}
      <DetailCard
        title="Career summary"
        description="Used to match jobs and write your cover letters."
        onEdit={openEditSummary}
      >
        <Row label="Experience level">{formatExperienceLevel(profile?.experience_level)}</Row>
        <Row label="Target roles">
          {Array.isArray(profile?.desired_roles) && profile.desired_roles.length > 0 ? (
            <span className="flex flex-wrap gap-1.5">
              {profile.desired_roles.map((role: string, idx: number) => (
                <span key={idx} className="inline-flex items-center rounded-md border border-[var(--app-border)] bg-[var(--app-nested)] px-2 py-0.5 text-[12px] text-[var(--app-text)]">
                  {role}
                </span>
              ))}
            </span>
          ) : (
            <Empty text="No target roles yet" />
          )}
        </Row>
        <Row label="Summary">
          {profile?.professional_summary ? (
            <span className="block whitespace-pre-line leading-relaxed">{profile.professional_summary}</span>
          ) : (
            <Empty text="Add a short summary to improve AI cover letters" />
          )}
        </Row>
      </DetailCard>

      {/* 4. Links */}
      <DetailCard
        title="Links"
        description="Shared with recruiters when Applivo applies for you."
        onEdit={openEditLinks}
        editLabel="Edit links"
      >
        <LinkRow icon={<LinkedInIcon className="h-4 w-4 text-[#0a66c2]" />} label="LinkedIn" url={profile?.linkedin_url} strip={/^https?:\/\/(www\.)?linkedin\.com\/in\//i} />
        <LinkRow icon={<GitHubIcon className="h-4 w-4 text-[var(--app-text)]" />} label="GitHub" url={profile?.github_url} strip={/^https?:\/\/(www\.)?github\.com\//i} />
        <LinkRow icon={<Globe className="h-4 w-4 text-[var(--app-text-dim)]" />} label="Portfolio" url={profile?.portfolio_url} strip={/^https?:\/\//i} />
      </DetailCard>

      {/* --- Dialogs --- */}

      {/* Edit Profile Modal */}
      <Dialog open={isEditProfileOpen} onOpenChange={setIsEditProfileOpen}>
        <DialogContent className="max-w-md border-[var(--app-border-strong)] bg-[var(--app-menu)] text-white">
          <form onSubmit={handleSaveProfile}>
            <DialogHeader>
              <DialogTitle>Edit Profile Information</DialogTitle>
              <DialogDescription className="text-zinc-400 text-[13px]">
                Update your primary contact and personal identification details.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4 text-[13px]">
              <div>
                <label className="block text-[12px] font-medium text-zinc-300 mb-1.5">Full Name</label>
                <input
                  type="text"
                  value={profileForm.full_name}
                  onChange={(e) => setProfileForm({ ...profileForm, full_name: e.target.value })}
                  placeholder="e.g. Sudharsan S"
                  className={cn(inputCls, "max-w-none")}
                  required
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium text-zinc-300 mb-1.5">Phone Number</label>
                <input
                  type="tel"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  placeholder="e.g. +91 98765 43210"
                  className={cn(inputCls, "max-w-none")}
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium text-zinc-300 mb-1.5">Location</label>
                <input
                  type="text"
                  value={profileForm.location}
                  onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })}
                  placeholder="e.g. Bengaluru, India"
                  className={cn(inputCls, "max-w-none")}
                />
              </div>
            </div>

            <DialogFooter className="gap-2 sm:gap-2">
              <button
                type="button"
                onClick={() => setIsEditProfileOpen(false)}
                className={buttonCls}
                disabled={isUpdating}
              >
                Cancel
              </button>
              <button
                type="submit"
                className={primaryBtnCls}
                disabled={isUpdating}
              >
                {isUpdating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Save Changes"}
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Summary Modal */}
      <Dialog open={isEditSummaryOpen} onOpenChange={setIsEditSummaryOpen}>
        <DialogContent className="max-w-lg border-[var(--app-border-strong)] bg-[var(--app-menu)] text-white">
          <form onSubmit={handleSaveSummary}>
            <DialogHeader>
              <DialogTitle>Edit Professional Summary</DialogTitle>
              <DialogDescription className="text-zinc-400 text-[13px]">
                Define your target positioning and experience for tailored applications.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4 text-[13px]">
              <div>
                <label className="block text-[12px] font-medium text-zinc-300 mb-1.5">Experience Level</label>
                <select
                  value={summaryForm.experience_level}
                  onChange={(e) => setSummaryForm({ ...summaryForm, experience_level: e.target.value })}
                  className={cn(inputCls, "max-w-none bg-[var(--app-menu)]")}
                >
                  <option value="ENTRY">Entry Level (0-2 years)</option>
                  <option value="MID">Mid Level (2-5 years)</option>
                  <option value="SENIOR">Senior (5-8 years)</option>
                  <option value="LEAD">Lead / Staff (8-12 years)</option>
                  <option value="EXECUTIVE">Executive / Director (12+ years)</option>
                </select>
              </div>

              <div>
                <label className="block text-[12px] font-medium text-zinc-300 mb-1.5">Target Job Roles</label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={summaryForm.desired_roles_input}
                    onChange={(e) => setSummaryForm({ ...summaryForm, desired_roles_input: e.target.value })}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        const val = summaryForm.desired_roles_input.trim();
                        if (val && !summaryForm.desired_roles.includes(val)) {
                          setSummaryForm({
                            ...summaryForm,
                            desired_roles: [...summaryForm.desired_roles, val],
                            desired_roles_input: "",
                          });
                        }
                      }
                    }}
                    placeholder="Type a role and press Enter (e.g. Backend Engineer)"
                    className={cn(inputCls, "flex-1 max-w-none")}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const val = summaryForm.desired_roles_input.trim();
                      if (val && !summaryForm.desired_roles.includes(val)) {
                        setSummaryForm({
                          ...summaryForm,
                          desired_roles: [...summaryForm.desired_roles, val],
                          desired_roles_input: "",
                        });
                      }
                    }}
                    className={buttonCls}
                  >
                    Add
                  </button>
                </div>
                {summaryForm.desired_roles.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {summaryForm.desired_roles.map((r, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center gap-1 rounded bg-[var(--app-nested)] border border-[var(--app-border-strong)] px-2.5 py-1 text-[11.5px] text-zinc-300"
                      >
                        <span>{r}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setSummaryForm({
                              ...summaryForm,
                              desired_roles: summaryForm.desired_roles.filter((_, idx) => idx !== i),
                            })
                          }
                          className="text-zinc-500 hover:text-red-400"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-[12px] font-medium text-zinc-300 mb-1.5">Professional Summary</label>
                <textarea
                  rows={5}
                  value={summaryForm.professional_summary}
                  onChange={(e) => setSummaryForm({ ...summaryForm, professional_summary: e.target.value })}
                  placeholder="Summarize your background, core technical capabilities, and notable achievements..."
                  className="w-full rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-inset,transparent)] p-3 text-[13px] text-white placeholder:text-zinc-500 focus:border-[var(--app-border-emph,#a1a1aa)] focus:outline-none transition-colors"
                />
              </div>
            </div>

            <DialogFooter className="gap-2 sm:gap-2">
              <button
                type="button"
                onClick={() => setIsEditSummaryOpen(false)}
                className={buttonCls}
                disabled={isUpdating}
              >
                Cancel
              </button>
              <button
                type="submit"
                className={primaryBtnCls}
                disabled={isUpdating}
              >
                {isUpdating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Save Summary"}
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Links Modal */}
      <Dialog open={isEditLinksOpen} onOpenChange={setIsEditLinksOpen}>
        <DialogContent className="max-w-md border-[var(--app-border-strong)] bg-[var(--app-menu)] text-white">
          <form onSubmit={handleSaveLinks}>
            <DialogHeader>
              <DialogTitle>Edit Social & Portfolio Links</DialogTitle>
              <DialogDescription className="text-zinc-400 text-[13px]">
                Add or update links to your online presence.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4 text-[13px]">
              <div>
                <label className="block text-[12px] font-medium text-zinc-300 mb-1.5">LinkedIn Profile URL</label>
                <input
                  type="text"
                  value={linksForm.linkedin_url}
                  onChange={(e) => setLinksForm({ ...linksForm, linkedin_url: e.target.value })}
                  placeholder="https://linkedin.com/in/username"
                  className={cn(inputCls, "max-w-none")}
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium text-zinc-300 mb-1.5">GitHub Profile URL</label>
                <input
                  type="text"
                  value={linksForm.github_url}
                  onChange={(e) => setLinksForm({ ...linksForm, github_url: e.target.value })}
                  placeholder="https://github.com/username"
                  className={cn(inputCls, "max-w-none")}
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium text-zinc-300 mb-1.5">Personal Portfolio / Website</label>
                <input
                  type="text"
                  value={linksForm.portfolio_url}
                  onChange={(e) => setLinksForm({ ...linksForm, portfolio_url: e.target.value })}
                  placeholder="https://yourdomain.com"
                  className={cn(inputCls, "max-w-none")}
                />
              </div>
            </div>

            <DialogFooter className="gap-2 sm:gap-2">
              <button
                type="button"
                onClick={() => setIsEditLinksOpen(false)}
                className={buttonCls}
                disabled={isUpdating}
              >
                Cancel
              </button>
              <button
                type="submit"
                className={primaryBtnCls}
                disabled={isUpdating}
              >
                {isUpdating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Save Links"}
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}


function DetailCard({
  title,
  description,
  onEdit,
  editLabel = "Edit",
  children,
}: {
  title: string;
  description?: string;
  onEdit: () => void;
  editLabel?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-xl border border-[var(--app-border)] bg-[var(--app-card)] [html.light_&]:shadow-[0_1px_2px_rgba(24,24,27,0.04)]">
      <header className="flex items-center justify-between gap-4 border-b border-[var(--app-border)] bg-[var(--app-nested)]/40 px-5 py-3.5">
        <div className="min-w-0">
          <h3 className="text-[14px] font-semibold tracking-tight text-[var(--app-text)]">{title}</h3>
          {description && <p className="mt-0.5 text-[12px] text-[var(--app-text-dim)]">{description}</p>}
        </div>
        <button
          type="button"
          onClick={onEdit}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-md px-2 py-1 text-[12.5px] font-medium text-[var(--app-text-dim)] hover:bg-[var(--app-nested)] hover:text-[var(--app-text)] transition-colors"
        >
          <Edit3 className="h-3.5 w-3.5" />
          {editLabel}
        </button>
      </header>
      <dl>{children}</dl>
    </section>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-1 border-b border-dashed border-[var(--app-border)] px-5 py-3.5 last:border-b-0 sm:grid-cols-[200px_minmax(0,1fr)] sm:gap-6">
      <dt className="text-[13px] text-[var(--app-text-dim)]">{label}</dt>
      <dd className="min-w-0 text-[13px] text-[var(--app-text)] break-words">{children}</dd>
    </div>
  );
}

function Empty({ text = "—" }: { text?: string }) {
  return <span className="text-[var(--app-text-dim)]">{text}</span>;
}

function LinkRow({ icon, label, url, strip }: { icon: React.ReactNode; label: string; url?: string | null; strip: RegExp }) {
  return (
    <div className="grid grid-cols-1 gap-1 border-b border-dashed border-[var(--app-border)] px-5 py-3.5 last:border-b-0 sm:grid-cols-[200px_minmax(0,1fr)] sm:gap-6">
      <dt className="flex items-center gap-2 text-[13px] text-[var(--app-text-dim)]">
        {icon}
        {label}
      </dt>
      <dd className="min-w-0 text-[13px]">
        {url ? (
          <a
            href={sanitizeUrl(url)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex max-w-full items-center gap-1.5 text-[var(--app-text)] hover:underline"
          >
            <span className="truncate">{url.replace(strip, "").replace(/\/$/, "")}</span>
            <ExternalLink className="h-3 w-3 shrink-0 text-[var(--app-text-dim)]" />
          </a>
        ) : (
          <Empty text="Not added" />
        )}
      </dd>
    </div>
  );
}
