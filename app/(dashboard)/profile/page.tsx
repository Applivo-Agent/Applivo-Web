"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  User as UserIcon,
  Code,
  Briefcase,
  GraduationCap,
  FolderGit2,
  SlidersHorizontal,
  ShieldCheck,
  FileText,
  UploadCloud,
  Check,
  Loader2, UserRound } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { profileApi, subscriptionsApi } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { buttonCls, primaryBtnCls } from "@/components/settings/controls";
import { ApplivoLoader } from "@/components/applivo-loader";

// Subsections
import { MyProfileSection } from "./_sections/my-profile";
import { SkillsSection } from "./_sections/skills";
import { ExperienceSection } from "./_sections/experience";
import { CredentialsSection } from "./_sections/credentials";
import { EducationSection } from "./_sections/education";
import { ProjectsSection } from "./_sections/projects";
import { CareerPreferencesSection } from "./_sections/preferences";
import { AccountDetailsSection } from "./_sections/account";
import { ResumeImportDialog } from "@/components/resumes/resume-import-dialog";
import { PageIntro } from "@/components/page-intro";

export const PROFILE_TABS = [
  { id: "profile", label: "My Profile", icon: UserIcon },
  { id: "skills", label: "Skills", icon: Code },
  { id: "experience", label: "Experience", icon: Briefcase },
  { id: "education", label: "Education", icon: GraduationCap },
  { id: "projects", label: "Projects", icon: FolderGit2 },
  { id: "preferences", label: "Career Preferences", icon: SlidersHorizontal },
  { id: "account", label: "Account Details", icon: ShieldCheck },
] as const;

export type ProfileTabId = (typeof PROFILE_TABS)[number]["id"];
const TAB_IDS = PROFILE_TABS.map((t) => t.id) as string[];

function readUrlTab(): ProfileTabId {
  if (typeof window === "undefined") return "profile";
  const q = new URLSearchParams(window.location.search);
  const tab = q.get("tab");
  return (TAB_IDS.includes(tab ?? "") ? tab : "profile") as ProfileTabId;
}

export default function ProfilePage() {
  const { user } = useAuth();
  const qc = useQueryClient();

  const [activeTab, setActiveTab] = useState<ProfileTabId>("profile");
  const [isResumeModalOpen, setIsResumeModalOpen] = useState(false);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  // Synchronize Tab with URL query parameter
  const switchTab = useCallback((nextId: string) => {
    const id = (TAB_IDS.includes(nextId) ? nextId : "profile") as ProfileTabId;
    setActiveTab(id);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("tab", id);
      window.history.pushState({}, "", url.toString());
    }
  }, []);

  useEffect(() => {
    const handlePopState = () => setActiveTab(readUrlTab());
    setActiveTab(readUrlTab());
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    tabRefs.current[activeTab]?.scrollIntoView({
      block: "nearest",
      inline: "center",
      behavior: "smooth",
    });
  }, [activeTab]);

  // Keyboard navigation for horizontal tabs
  const onTabKeyDown = (e: React.KeyboardEvent, index: number) => {
    const move =
      e.key === "ArrowRight"
        ? 1
        : e.key === "ArrowLeft"
        ? -1
        : e.key === "Home"
        ? -99
        : e.key === "End"
        ? 99
        : 0;
    if (!move) return;
    e.preventDefault();
    const nextTab =
      move === -99
        ? PROFILE_TABS[0]
        : move === 99
        ? PROFILE_TABS[PROFILE_TABS.length - 1]
        : PROFILE_TABS[(index + move + PROFILE_TABS.length) % PROFILE_TABS.length];
    switchTab(nextTab.id);
    tabRefs.current[nextTab.id]?.focus();
  };

  // Queries
  const { data: profile, isLoading: isProfileLoading } = useQuery({
    queryKey: ["profile"],
    queryFn: () => profileApi.get().then((r) => r.data),
    staleTime: 60000,
  });

  const { data: skills = [], isLoading: isSkillsLoading } = useQuery({
    queryKey: ["profile-skills"],
    queryFn: () => profileApi.listSkills().then((r) => r.data),
    staleTime: 60000,
  });

  const { data: subscription } = useQuery({
    queryKey: ["subscription"],
    queryFn: () => subscriptionsApi.current().then((r) => r.data).catch(() => null),
    staleTime: 120000,
  });

  // Mutations
  const mutUpdateProfile = useMutation({
    mutationFn: (data: Record<string, any>) => profileApi.update(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["profile"] });
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.detail || "Failed to update profile";
      toast.error(typeof msg === "string" ? msg : "Update failed");
    },
  });

  const mutAddSkill = useMutation({
    mutationFn: (data: { name: string; category?: string; proficiency?: string }) =>
      profileApi.addSkill(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["profile-skills"] });
      qc.invalidateQueries({ queryKey: ["profile"] });
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.detail || "Failed to add skill";
      toast.error(typeof msg === "string" ? msg : "Add skill failed");
    },
  });

  const mutDeleteSkill = useMutation({
    mutationFn: (skillId: string) => profileApi.deleteSkill(skillId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["profile-skills"] });
      qc.invalidateQueries({ queryKey: ["profile"] });
      toast.success("Skill removed");
    },
    onError: () => toast.error("Failed to remove skill"),
  });

  if (isProfileLoading && !profile) {
    return (
      <div className="dash-page flex items-center justify-center min-h-[60vh]">
        <ApplivoLoader text="Loading your profile..." />
      </div>
    );
  }

  return (
    <div className="dash-page w-full min-w-0 pb-16">
      <PageIntro icon={UserRound} title="Profile" description="Your details, experience and skills, used to match and fill applications." className="mb-6" />
      {/* 1. Section tabs, pinned to the top of the page, with the resume import on the right */}
      <nav aria-label="Profile sections" className="relative mb-8 flex items-end justify-between gap-4 border-b border-[var(--app-border)]">
        <div
          role="tablist"
          aria-orientation="horizontal"
          className="no-scrollbar -mb-px flex min-w-0 items-center gap-1 overflow-x-auto"
        >
          {PROFILE_TABS.map((tabItem, idx) => {
            const active = tabItem.id === activeTab;
            const Icon = tabItem.icon;
            return (
              <button
                key={tabItem.id}
                ref={(el) => {
                  tabRefs.current[tabItem.id] = el;
                }}
                role="tab"
                type="button"
                id={`profile-tab-${tabItem.id}`}
                aria-selected={active}
                aria-controls="profile-panel"
                tabIndex={active ? 0 : -1}
                onClick={() => switchTab(tabItem.id)}
                onKeyDown={(e) => onTabKeyDown(e, idx)}
                className={cn(
                  "relative flex items-center gap-2 h-10 shrink-0 whitespace-nowrap rounded-t-md px-3.5 text-[13px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]",
                  active
                    ? "font-medium text-white bg-[var(--app-active)]/50"
                    : "text-zinc-400 hover:text-zinc-100 hover:bg-[var(--app-nested)]/40"
                )}
              >
                <Icon className={cn("h-3.5 w-3.5", active ? "text-white" : "text-zinc-500")} />
                <span>{tabItem.label}</span>
                <span
                  className={cn(
                    "absolute inset-x-2 bottom-0 h-0.5 rounded-full transition-colors",
                    active ? "bg-white" : "bg-transparent"
                  )}
                  aria-hidden
                />
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={() => setIsResumeModalOpen(true)}
          className={cn(buttonCls, "shrink-0 mb-1.5")}
          aria-label="Import from Resume"
          title="Extract and merge profile data from an existing resume"
        >
          <UploadCloud className="h-4 w-4 text-zinc-400" />
          <span className="hidden sm:inline">Import from Resume</span>
        </button>
      </nav>

      {/* 3. Section Content Panels */}
      <main id="profile-panel" role="tabpanel" aria-labelledby={`profile-tab-${activeTab}`} className="w-full min-w-0">
        {activeTab === "profile" && (
          <MyProfileSection
            profile={profile}
            user={user}
            onUpdate={(data) => mutUpdateProfile.mutateAsync(data)}
            isUpdating={mutUpdateProfile.isPending}
          />
        )}

        {activeTab === "skills" && (
          <SkillsSection
            skills={skills}
            onAddSkill={(sk) => mutAddSkill.mutateAsync(sk)}
            onDeleteSkill={(id) => mutDeleteSkill.mutateAsync(id)}
            isAdding={mutAddSkill.isPending}
            isDeleting={mutDeleteSkill.isPending}
          />
        )}

        {activeTab === "experience" && (
          <ExperienceSection
            experienceList={profile?.work_experience || []}
            onUpdate={(data) => mutUpdateProfile.mutateAsync(data)}
            isUpdating={mutUpdateProfile.isPending}
          />
        )}

        {activeTab === "education" && (
          <>
            <EducationSection
              educationList={profile?.education || []}
              onUpdate={(data) => mutUpdateProfile.mutateAsync(data)}
              isUpdating={mutUpdateProfile.isPending}
            />
            <CredentialsSection profile={profile} onUpdate={(data) => mutUpdateProfile.mutateAsync(data)} isUpdating={mutUpdateProfile.isPending} />
          </>
        )}

        {activeTab === "projects" && (
          <ProjectsSection
            projectsList={profile?.projects || []}
            onUpdate={(data) => mutUpdateProfile.mutateAsync(data)}
            isUpdating={mutUpdateProfile.isPending}
          />
        )}

        {activeTab === "preferences" && (
          <CareerPreferencesSection
            profile={profile}
            onUpdate={(data) => mutUpdateProfile.mutateAsync(data)}
            isUpdating={mutUpdateProfile.isPending}
          />
        )}

        {activeTab === "account" && (
          <AccountDetailsSection
            user={user}
            profile={profile}
            subscription={subscription}
          />
        )}
      </main>

      {/* Resume Import Dialog */}
      <ResumeImportDialog
        open={isResumeModalOpen}
        onOpenChange={setIsResumeModalOpen}
        onSuccess={() => {
          qc.invalidateQueries({ queryKey: ["profile"] });
          qc.invalidateQueries({ queryKey: ["profile-skills"] });
        }}
      />
    </div>
  );
}
