"use client";

import { TagInput } from "@/components/settings/controls";
import { JOB_TITLES } from "@/lib/job-titles";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/lib/auth";
import { onboardingApi, resumesApi } from "@/lib/api";
import { toast } from "sonner";
import {
  ChevronRight,
  ChevronLeft,
  Check,
  Plus,
  Trash2,
  Loader2,
} from "lucide-react";

import { OnboardingHeader } from "@/components/onboarding/onboarding-header";
import { ResumeStep, type ParsedResumePayload } from "@/components/onboarding/resume-step";
import { SkillsStep, type SkillEntry } from "@/components/onboarding/skills-step";
import { inferCategory } from "@/lib/skillTaxonomy";

/** The steps in the order they are shown. The resume comes first because it fills in most of the others.
 *  `done` is the name the server reports when the step has been saved. */
const STEP_LIST = [
  { key: "resume", label: "Resume", done: "resume" },
  { key: "basic", label: "Basic Info", done: "basic_info" },
  { key: "education", label: "Education", done: "education" },
  { key: "experience", label: "Experience", done: "work_experience" },
  { key: "skills", label: "Skills", done: "skills" },
  { key: "contact", label: "Contact", done: "contact_info" },
  { key: "preferences", label: "Job Preferences", done: "job_preferences" },
  { key: "automation", label: "Automation", done: "platform_setup" },
] as const;
type StepKey = (typeof STEP_LIST)[number]["key"];
const STEPS = STEP_LIST.map((s) => s.label);

interface EduEntry {
  degree: string;
  field: string;
  institution: string;
  graduation_year: string;
  gpa: string;
}

interface ExpEntry {
  title: string;
  company: string;
  start_date: string;
  end_date: string;
  is_current: boolean;
  description: string;
}

interface BasicForm {
  full_name: string;
  professional_summary: string;
  career_goals: string;
  unique_value_proposition: string;
}

interface ContactForm {
  phone: string;
  location: string;
  linkedin_url: string;
  github_url: string;
  portfolio_url: string;
  notification_email: string;
}

interface JobPreferencesForm {
  desired_roles: string;
  desired_locations: string;
  open_to_remote: boolean;
  open_to_hybrid: boolean;
  min_salary: number;
  preferred_industries: string;
}

type ApiFailure = { response?: { data?: { detail?: string | { msg?: string }[] } } } | null | undefined;

export default function OnboardingPage() {
  const router = useRouter();
  const { user, refreshUser } = useAuth();
  const [step, setStep] = useState(0);
  const stepKey: StepKey = STEP_LIST[step].key;
  const cardBody = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [mounted, setMounted] = useState(false);

  // Form states
  const [basic, setBasic] = useState<BasicForm>({
    full_name: "",
    professional_summary: "",
    career_goals: "",
    unique_value_proposition: "",
  });

  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [hasResume, setHasResume] = useState(false);      // one is already saved on the server
  const savedFile = useRef<File | null>(null);            // the file that was uploaded, so Back and Continue do not send it again

  const [education, setEducation] = useState<EduEntry[]>([
    { degree: "", field: "", institution: "", graduation_year: "", gpa: "" },
  ]);

  const [experience, setExperience] = useState<ExpEntry[]>([
    { title: "", company: "", start_date: "", end_date: "", is_current: false, description: "" },
  ]);

  const [skills, setSkills] = useState<SkillEntry[]>([]);

  const [contact, setContact] = useState<ContactForm>({
    phone: "",
    location: "",
    linkedin_url: "",
    github_url: "",
    portfolio_url: "",
    notification_email: "",
  });

  const [jobPrefs, setJobPrefs] = useState<JobPreferencesForm>({
    desired_roles: "",
    desired_locations: "",
    open_to_remote: true,
    open_to_hybrid: true,
    min_salary: 0,
    preferred_industries: "",
  });

  const [automation, setAutomation] = useState({
    auto_apply_enabled: false,
    auto_apply_threshold: 60,
    auto_apply_daily_limit: 10,
    require_apply_approval: true,
    notify_via_email: true,
    notify_via_telegram: false,
    notify_new_jobs: true,
    notify_applications: true,
    notify_interviews: true,
    telegram_chat_id: "",
  });

  // The signed-in app's graphite colours (globals.css), as on every page after this one.
  useEffect(() => {
    document.documentElement.classList.add("app-graphite");
    return () => document.documentElement.classList.remove("app-graphite");
  }, []);

  useEffect(() => {
    cardBody.current?.scrollTo({ top: 0 });
  }, [step]);

  useEffect(() => {
    setMounted(true);

    const loadStatus = async () => {
      try {
        const token = localStorage.getItem("applivo_token");
        if (!token) {
          router.replace("/login");
          return;
        }

        const res = await onboardingApi.status();
        const data = res.data;

        if (data.onboarding_completed) {
          const params = new URLSearchParams(window.location.search);
          const plan = params.get("plan");
          if (plan) {
            router.replace(`/subscription?plan=${plan}`);
          } else {
            router.replace("/dashboard");
          }
          return;
        }

        // Restore saved progress if available
        if (data.saved_data) {
          const s = data.saved_data;
          setHasResume(Boolean(s.has_resume));
          if (s.basic) {
            setBasic((prev) => ({
              ...prev,
              full_name: s.basic.full_name || user?.full_name || prev.full_name,
              professional_summary: s.basic.professional_summary || prev.professional_summary,
              career_goals: s.basic.career_goals || prev.career_goals,
              unique_value_proposition: s.basic.unique_value_proposition || prev.unique_value_proposition,
            }));
          }
          if (s.contact) {
            setContact((prev) => ({
              ...prev,
              phone: s.contact.phone || prev.phone,
              location: s.contact.location || prev.location,
              linkedin_url: s.contact.linkedin_url || prev.linkedin_url,
              github_url: s.contact.github_url || prev.github_url,
              portfolio_url: s.contact.portfolio_url || prev.portfolio_url,
              notification_email: s.contact.notification_email || user?.email || prev.notification_email,
            }));
          }
          if (s.education && s.education.length > 0) {
            setEducation(s.education.map((e: Partial<EduEntry> & { year?: string | number }) => ({
              degree: e.degree || "",
              field: e.field || "",
              institution: e.institution || "",
              graduation_year: String(e.year || e.graduation_year || ""),
              gpa: String(e.gpa || ""),
            })));
          }
          if (s.work_experience && s.work_experience.length > 0) {
            setExperience(s.work_experience.map((e: Partial<ExpEntry>) => ({
              title: e.title || "",
              company: e.company || "",
              start_date: e.start_date || "",
              end_date: e.end_date || "",
              is_current: Boolean(e.is_current),
              description: e.description || "",
            })));
          }
          if (s.skills && s.skills.length > 0) {
            setSkills(s.skills.map((sk: Partial<SkillEntry>) => ({
              name: sk.name || "",
              category: sk.category || "General",
              is_primary: Boolean(sk.is_primary),
            })));
          }
          if (s.job_preferences) {
            setJobPrefs((prev) => ({
              ...prev,
              desired_roles: s.job_preferences.desired_roles || prev.desired_roles,
              desired_locations: s.job_preferences.desired_locations || prev.desired_locations,
              open_to_remote: s.job_preferences.open_to_remote ?? prev.open_to_remote,
              open_to_hybrid: s.job_preferences.open_to_hybrid ?? prev.open_to_hybrid,
              min_salary: s.job_preferences.min_salary ?? prev.min_salary,
              preferred_industries: s.job_preferences.preferred_industries || prev.preferred_industries,
            }));
          }
          if (s.automation) {
            setAutomation((prev) => ({
              ...prev,
              ...s.automation,
            }));
          }
        }

        // Determine step index based on completed steps:
        const completed: string[] = data.completed_steps || [];
        const firstOpen = STEP_LIST.findIndex((x) => !completed.includes(x.done));
        const nextIndex = firstOpen === -1 ? STEP_LIST.length - 1 : firstOpen;
        setStep(nextIndex);
      } catch (err) {
        console.warn("Could not load onboarding status:", err);
      } finally {
        setInitialLoading(false);
      }
    };

    loadStatus();
  }, [router, user]);

  // What was read from the resume fills in the other steps. Called again when the user removes an entry in the review.
  const handleApplyParsedResume = (data: ParsedResumePayload) => {
    setBasic((prev) => ({
      ...prev,
      full_name: data.name || prev.full_name,
      professional_summary: data.professional_summary || prev.professional_summary,
      career_goals: data.career_goals || prev.career_goals,
      unique_value_proposition: data.unique_value_proposition || prev.unique_value_proposition,
    }));
    setContact((prev) => ({
      ...prev,
      phone: data.phone || prev.phone,
      location: data.location || prev.location,
      linkedin_url: data.linkedin_url || prev.linkedin_url,
      github_url: data.github_url || prev.github_url,
      portfolio_url: data.portfolio_url || prev.portfolio_url,
    }));
    setEducation(data.education?.length ? data.education : [{ degree: "", field: "", institution: "", graduation_year: "", gpa: "" }]);
    setExperience(data.work_experience?.length ? data.work_experience : [{ title: "", company: "", start_date: "", end_date: "", is_current: false, description: "" }]);
    if (data.skills?.length) {
      setSkills(data.skills.map((name) => ({ name, category: inferCategory(name), is_primary: false })));
    }
  };

  /** Save the resume when its step is left, not at the very end: closing the page no longer loses it. */
  const saveResume = async (): Promise<boolean> => {
    if (!resumeFile || resumeFile === savedFile.current) {
      if (resumeFile || hasResume) return true;
      toast.error("Upload your resume to continue.");
      return false;
    }
    const fd = new FormData();
    fd.append("file", resumeFile);
    fd.append("name", resumeFile.name.replace(/\.(pdf|docx)$/i, ""));
    await resumesApi.upload(fd);
    savedFile.current = resumeFile;
    setHasResume(true);
    return true;
  };

  const updateEducationField = (index: number, key: keyof EduEntry, value: string) => {
    setEducation((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [key]: value };
      return next;
    });
  };

  const updateExperienceField = (index: number, key: keyof ExpEntry, value: string | boolean) => {
    setExperience((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [key]: value } as ExpEntry;
      return next;
    });
  };

  const next = () => setStep((s) => Math.min(s + 1, STEPS.length - 1));
  const prev = () => setStep((s) => Math.max(s - 1, 0));

  const submit = async () => {
    setLoading(true);
    try {
      const stepEndpoints: Partial<Record<StepKey, [string, Record<string, unknown>]>> = {
        basic: ["basic-info", { ...basic }],
        education: [
          "education",
          {
            education: education
              .filter((edu) => edu.institution || edu.degree)
              .map((edu) => ({
                degree: edu.degree,
                field: edu.field,
                institution: edu.institution,
                year: parseInt(edu.graduation_year) || null,
                gpa: parseFloat(edu.gpa) || null,
              })),
          },
        ],
        experience: [
          "work-experience",
          {
            experience: experience
              .filter((exp) => exp.company || exp.title)
              .map((exp) => ({
                title: exp.title || "Contributor",
                company: exp.company || "Organization",
                start_date: exp.start_date,
                end_date: exp.end_date || null,
                is_current: exp.is_current,
                description: exp.description,
              })),
          },
        ],
        skills: [
          "skills",
          {
            skills: skills
              .filter((sk) => sk.name.trim())
              .map((sk) => ({
                name: sk.name,
                category: sk.category || "General",
              })),
          },
        ],
        contact: ["contact-info", { ...contact }],
        preferences: [
          "job-preferences",
          {
            desired_roles: jobPrefs.desired_roles
              .split(",")
              .map((r) => r.trim())
              .filter(Boolean),
            desired_locations: jobPrefs.desired_locations
              .split(",")
              .map((l) => l.trim())
              .filter(Boolean),
            open_to_remote: jobPrefs.open_to_remote,
            open_to_hybrid: jobPrefs.open_to_hybrid,
            min_salary: jobPrefs.min_salary,
            preferred_industries: jobPrefs.preferred_industries
              .split(",")
              .map((i) => i.trim())
              .filter(Boolean),
          },
        ],
        automation: ["platform-setup", { ...automation }],
      };

      if (stepKey === "resume" && !(await saveResume())) return;
      const endpoint = stepEndpoints[stepKey];
      if (endpoint) await onboardingApi.complete(endpoint[0], endpoint[1]);

      if (step === STEPS.length - 1) {
        // Finalize and send the welcome email. An error stays on this page: nothing is reported as complete that is not.
        await onboardingApi.finish();
        await refreshUser();

        toast.success("Profile complete! Welcome to Applivo.");

        const params = new URLSearchParams(window.location.search);
        const planParam = params.get("plan");
        const intervalParam = params.get("interval") || "monthly";

        if (planParam) {
          router.push(`/subscription?plan=${planParam}&interval=${intervalParam}`);
        } else {
          router.push("/subscription");
        }
      } else {
        next();
      }
    } catch (err: unknown) {
      const errorDetail = (err as ApiFailure)?.response?.data?.detail;
      const errorMessage = Array.isArray(errorDetail)
        ? errorDetail[0]?.msg || "Invalid input"
        : typeof errorDetail === "string"
        ? errorDetail
        : "Error saving this step";
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (!mounted || initialLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--app-bg)] text-[var(--app-text)]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-[var(--app-label)]" />
          <p className="text-xs text-[var(--app-text-dim)]">Loading profile status...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--app-bg)] text-[var(--app-text)] flex justify-center px-4 py-8 sm:py-12">
      <div className="w-full max-w-2xl">
        {/* Unified Brand Header with Progress */}
        <OnboardingHeader currentStep={step} steps={STEPS} />

        {/* Step Card */}
        <div className="rounded-2xl border border-[var(--app-border-strong)] bg-[var(--app-card)] flex flex-col sm:h-[clamp(460px,calc(100dvh-270px),680px)]">
          <div ref={cardBody} className="min-h-0 flex-1 overflow-y-auto p-6 sm:px-8 sm:pt-8">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={step}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.12 }}
            >
              {/* Basic Information */}
              {stepKey === "basic" && (
                <div className="space-y-4">
                  <div>
                    <h2 className="text-[17px] font-semibold text-[var(--app-text)] tracking-tight">
                      Tell us about yourself
                    </h2>
                    <p className="text-[12.5px] text-[var(--app-text-dim)] mt-0.5">
                      Your identity and executive summary will be included in generated job applications.
                    </p>
                  </div>

                  <div className="space-y-3.5 pt-1">
                    <div>
                      <label className="block text-[11.5px] font-medium text-[var(--app-text-dim)] mb-1">
                        Full Name
                      </label>
                      <input
                        type="text"
                        value={basic.full_name}
                        onChange={(e) => setBasic({ ...basic, full_name: e.target.value })}
                        placeholder="e.g. Sudharsan R"
                        className="w-full h-9 px-3 rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-inset)] text-[13px] text-[var(--app-text)] placeholder:text-[var(--app-label)] focus:outline-none focus:border-[var(--app-text-dim)] transition-colors"
                      />
                    </div>

                    <div>
                      <label className="block text-[11.5px] font-medium text-[var(--app-text-dim)] mb-1">
                        Professional Summary
                      </label>
                      <textarea
                        rows={3}
                        value={basic.professional_summary}
                        onChange={(e) => setBasic({ ...basic, professional_summary: e.target.value })}
                        placeholder="Brief 2-3 sentence overview of your domain expertise and experience…"
                        className="w-full p-3 rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-inset)] text-[13px] text-[var(--app-text)] placeholder:text-[var(--app-label)] focus:outline-none focus:border-[var(--app-text-dim)] transition-colors resize-none leading-relaxed"
                      />
                    </div>

                    <div>
                      <label className="block text-[11.5px] font-medium text-[var(--app-text-dim)] mb-1">
                        Career Goals
                      </label>
                      <textarea
                        rows={2}
                        value={basic.career_goals}
                        onChange={(e) => setBasic({ ...basic, career_goals: e.target.value })}
                        placeholder="What technical problems or roles are you targeting next?"
                        className="w-full p-3 rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-inset)] text-[13px] text-[var(--app-text)] placeholder:text-[var(--app-label)] focus:outline-none focus:border-[var(--app-text-dim)] transition-colors resize-none leading-relaxed"
                      />
                    </div>

                    <div>
                      <label className="block text-[11.5px] font-medium text-[var(--app-text-dim)] mb-1">
                        Unique Value Proposition
                      </label>
                      <textarea
                        rows={2}
                        value={basic.unique_value_proposition}
                        onChange={(e) => setBasic({ ...basic, unique_value_proposition: e.target.value })}
                        placeholder="What distinctive strengths or achievements set you apart?"
                        className="w-full p-3 rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-inset)] text-[13px] text-[var(--app-text)] placeholder:text-[var(--app-label)] focus:outline-none focus:border-[var(--app-text-dim)] transition-colors resize-none leading-relaxed"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Resume Upload & Parsing */}
              {stepKey === "resume" && (
                <ResumeStep
                  hasResume={hasResume}
                  resumeFile={resumeFile}
                  onResumeFileChange={setResumeFile}
                  onApplyParsedData={handleApplyParsedResume}
                />
              )}

              {/* Education */}
              {stepKey === "education" && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-[17px] font-semibold text-[var(--app-text)] tracking-tight">
                        Education & Qualifications
                      </h2>
                      <p className="text-[12.5px] text-[var(--app-text-dim)] mt-0.5">
                        Add your degrees, certifications, or educational background.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setEducation([
                          ...education,
                          { degree: "", field: "", institution: "", graduation_year: "", gpa: "" },
                        ])
                      }
                      className="h-8 px-3 inline-flex items-center gap-1.5 rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-nested)] hover:bg-[var(--app-active)] text-[var(--app-text)] text-[12px] font-medium transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Degree
                    </button>
                  </div>

                  <div className="space-y-3 pt-1">
                    {education.map((edu, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-xl border border-[var(--app-border-strong)] bg-[var(--app-nested)] space-y-3 relative group"
                      >
                        {education.length > 1 && (
                          <button
                            type="button"
                            onClick={() => setEducation(education.filter((_, i) => i !== idx))}
                            className="absolute top-3.5 right-3.5 text-[var(--app-label)] hover:text-red-400 p-1 rounded transition-colors"
                            title="Remove degree"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[11px] font-medium text-[var(--app-text-dim)] mb-1">
                              Degree / Qualification
                            </label>
                            <input
                              type="text"
                              value={edu.degree}
                              onChange={(e) => updateEducationField(idx, "degree", e.target.value)}
                              placeholder="e.g. B.Tech / B.E."
                              className="w-full h-8 px-2.5 rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-inset)] text-[12.5px] text-[var(--app-text)] placeholder:text-[var(--app-label)] focus:outline-none focus:border-[var(--app-text-dim)]"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-medium text-[var(--app-text-dim)] mb-1">
                              Field of Study / Major
                            </label>
                            <input
                              type="text"
                              value={edu.field}
                              onChange={(e) => updateEducationField(idx, "field", e.target.value)}
                              placeholder="e.g. Computer Science"
                              className="w-full h-8 px-2.5 rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-inset)] text-[12.5px] text-[var(--app-text)] placeholder:text-[var(--app-label)] focus:outline-none focus:border-[var(--app-text-dim)]"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label className="block text-[11px] font-medium text-[var(--app-text-dim)] mb-1">
                              College / University
                            </label>
                            <input
                              type="text"
                              value={edu.institution}
                              onChange={(e) => updateEducationField(idx, "institution", e.target.value)}
                              placeholder="e.g. Indian Institute of Technology Madras"
                              className="w-full h-8 px-2.5 rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-inset)] text-[12.5px] text-[var(--app-text)] placeholder:text-[var(--app-label)] focus:outline-none focus:border-[var(--app-text-dim)]"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-medium text-[var(--app-text-dim)] mb-1">
                              Graduation Year
                            </label>
                            <input
                              type="text"
                              value={edu.graduation_year}
                              onChange={(e) => updateEducationField(idx, "graduation_year", e.target.value)}
                              placeholder="e.g. 2025"
                              className="w-full h-8 px-2.5 rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-inset)] text-[12.5px] text-[var(--app-text)] placeholder:text-[var(--app-label)] focus:outline-none focus:border-[var(--app-text-dim)]"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-medium text-[var(--app-text-dim)] mb-1">
                              CGPA / Grade (Optional)
                            </label>
                            <input
                              type="text"
                              value={edu.gpa}
                              onChange={(e) => updateEducationField(idx, "gpa", e.target.value)}
                              placeholder="e.g. 8.6 / 10"
                              className="w-full h-8 px-2.5 rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-inset)] text-[12.5px] text-[var(--app-text)] placeholder:text-[var(--app-label)] focus:outline-none focus:border-[var(--app-text-dim)]"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Work Experience */}
              {stepKey === "experience" && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-[17px] font-semibold text-[var(--app-text)] tracking-tight">
                        Work Experience
                      </h2>
                      <p className="text-[12.5px] text-[var(--app-text-dim)] mt-0.5">
                        Add past internships, full-time jobs, or freelance roles.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setExperience([
                          ...experience,
                          { title: "", company: "", start_date: "", end_date: "", is_current: false, description: "" },
                        ])
                      }
                      className="h-8 px-3 inline-flex items-center gap-1.5 rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-nested)] hover:bg-[var(--app-active)] text-[var(--app-text)] text-[12px] font-medium transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Role
                    </button>
                  </div>

                  <div className="space-y-3 pt-1">
                    {experience.map((exp, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-xl border border-[var(--app-border-strong)] bg-[var(--app-nested)] space-y-3 relative group"
                      >
                        {experience.length > 1 && (
                          <button
                            type="button"
                            onClick={() => setExperience(experience.filter((_, i) => i !== idx))}
                            className="absolute top-3.5 right-3.5 text-[var(--app-label)] hover:text-red-400 p-1 rounded transition-colors"
                            title="Remove role"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[11px] font-medium text-[var(--app-text-dim)] mb-1">
                              Job Title / Role
                            </label>
                            <input
                              type="text"
                              value={exp.title}
                              onChange={(e) => updateExperienceField(idx, "title", e.target.value)}
                              placeholder="e.g. Software Engineer Intern"
                              className="w-full h-8 px-2.5 rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-inset)] text-[12.5px] text-[var(--app-text)] placeholder:text-[var(--app-label)] focus:outline-none focus:border-[var(--app-text-dim)]"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-medium text-[var(--app-text-dim)] mb-1">
                              Company / Organization
                            </label>
                            <input
                              type="text"
                              value={exp.company}
                              onChange={(e) => updateExperienceField(idx, "company", e.target.value)}
                              placeholder="e.g. Google / Microsoft"
                              className="w-full h-8 px-2.5 rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-inset)] text-[12.5px] text-[var(--app-text)] placeholder:text-[var(--app-label)] focus:outline-none focus:border-[var(--app-text-dim)]"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-medium text-[var(--app-text-dim)] mb-1">
                              Start Date
                            </label>
                            <input
                              type="text"
                              value={exp.start_date}
                              onChange={(e) => updateExperienceField(idx, "start_date", e.target.value)}
                              placeholder="e.g. 2024-01"
                              className="w-full h-8 px-2.5 rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-inset)] text-[12.5px] text-[var(--app-text)] placeholder:text-[var(--app-label)] focus:outline-none focus:border-[var(--app-text-dim)]"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-medium text-[var(--app-text-dim)] mb-1">
                              End Date
                            </label>
                            <input
                              type="text"
                              value={exp.end_date}
                              disabled={exp.is_current}
                              onChange={(e) => updateExperienceField(idx, "end_date", e.target.value)}
                              placeholder={exp.is_current ? "Present" : "e.g. 2024-06"}
                              className="w-full h-8 px-2.5 rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-inset)] text-[12.5px] text-[var(--app-text)] placeholder:text-[var(--app-label)] focus:outline-none focus:border-[var(--app-text-dim)] disabled:opacity-50"
                            />
                          </div>
                        </div>

                        <label className="inline-flex items-center gap-2 text-[11.5px] text-[var(--app-text-dim)] cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={exp.is_current}
                            onChange={(e) => updateExperienceField(idx, "is_current", e.target.checked)}
                            className="rounded accent-[var(--app-text)] h-3.5 w-3.5"
                          />
                          I currently work here
                        </label>

                        <div>
                          <label className="block text-[11px] font-medium text-[var(--app-text-dim)] mb-1">
                            Key Responsibilities & Technologies
                          </label>
                          <textarea
                            rows={2}
                            value={exp.description}
                            onChange={(e) => updateExperienceField(idx, "description", e.target.value)}
                            placeholder="Briefly describe what you built, shipped, or automated…"
                            className="w-full p-2.5 rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-inset)] text-[12.5px] text-[var(--app-text)] placeholder:text-[var(--app-label)] focus:outline-none focus:border-[var(--app-text-dim)] resize-none"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Skills */}
              {stepKey === "skills" && (
                <SkillsStep skills={skills} onSkillsChange={setSkills} />
              )}

              {/* Contact Information */}
              {stepKey === "contact" && (
                <div className="space-y-4">
                  <div>
                    <h2 className="text-[17px] font-semibold text-[var(--app-text)] tracking-tight">
                      Contact & Online Presence
                    </h2>
                    <p className="text-[12.5px] text-[var(--app-text-dim)] mt-0.5">
                      Recruiters will use these details to reach out for interview invitations.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
                    <div>
                      <label className="block text-[11.5px] font-medium text-[var(--app-text-dim)] mb-1">
                        Phone Number
                      </label>
                      <input
                        type="text"
                        value={contact.phone}
                        onChange={(e) => setContact({ ...contact, phone: e.target.value })}
                        placeholder="+91 98765 43210"
                        className="w-full h-9 px-3 rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-inset)] text-[13px] text-[var(--app-text)] placeholder:text-[var(--app-label)] focus:outline-none focus:border-[var(--app-text-dim)]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11.5px] font-medium text-[var(--app-text-dim)] mb-1">
                        Location / City
                      </label>
                      <input
                        type="text"
                        value={contact.location}
                        onChange={(e) => setContact({ ...contact, location: e.target.value })}
                        placeholder="Chennai, India"
                        className="w-full h-9 px-3 rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-inset)] text-[13px] text-[var(--app-text)] placeholder:text-[var(--app-label)] focus:outline-none focus:border-[var(--app-text-dim)]"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-[11.5px] font-medium text-[var(--app-text-dim)] mb-1">
                        LinkedIn Profile URL
                      </label>
                      <input
                        type="text"
                        value={contact.linkedin_url}
                        onChange={(e) => setContact({ ...contact, linkedin_url: e.target.value })}
                        placeholder="https://linkedin.com/in/username"
                        className="w-full h-9 px-3 rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-inset)] text-[13px] text-[var(--app-text)] placeholder:text-[var(--app-label)] focus:outline-none focus:border-[var(--app-text-dim)]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11.5px] font-medium text-[var(--app-text-dim)] mb-1">
                        GitHub Profile URL
                      </label>
                      <input
                        type="text"
                        value={contact.github_url}
                        onChange={(e) => setContact({ ...contact, github_url: e.target.value })}
                        placeholder="https://github.com/username"
                        className="w-full h-9 px-3 rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-inset)] text-[13px] text-[var(--app-text)] placeholder:text-[var(--app-label)] focus:outline-none focus:border-[var(--app-text-dim)]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11.5px] font-medium text-[var(--app-text-dim)] mb-1">
                        Portfolio / Personal Site
                      </label>
                      <input
                        type="text"
                        value={contact.portfolio_url}
                        onChange={(e) => setContact({ ...contact, portfolio_url: e.target.value })}
                        placeholder="https://yoursite.com"
                        className="w-full h-9 px-3 rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-inset)] text-[13px] text-[var(--app-text)] placeholder:text-[var(--app-label)] focus:outline-none focus:border-[var(--app-text-dim)]"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Job Preferences */}
              {stepKey === "preferences" && (
                <div className="space-y-4">
                  <div>
                    <h2 className="text-[17px] font-semibold text-[var(--app-text)] tracking-tight">
                      Job Search Preferences
                    </h2>
                    <p className="text-[12.5px] text-[var(--app-text-dim)] mt-0.5">
                      Define the target roles and employment terms that guide job matching.
                    </p>
                  </div>

                  <div className="space-y-3.5 pt-1">
                    <div>
                      <label className="block text-[11.5px] font-medium text-[var(--app-text-dim)] mb-1">
                        Target Job Titles
                      </label>
                      <TagInput
                        value={jobPrefs.desired_roles.split(",").map((r) => r.trim()).filter(Boolean)}
                        onChange={(roles) => setJobPrefs({ ...jobPrefs, desired_roles: roles.join(", ") })}
                        placeholder="Start typing, e.g. Web Development"
                        label="Target job titles"
                        suggestions={JOB_TITLES}
                      />
                    </div>

                    <div>
                      <label className="block text-[11.5px] font-medium text-[var(--app-text-dim)] mb-1">
                        Preferred Locations (comma separated)
                      </label>
                      <input
                        type="text"
                        value={jobPrefs.desired_locations}
                        onChange={(e) => setJobPrefs({ ...jobPrefs, desired_locations: e.target.value })}
                        placeholder="Bangalore, Chennai, Hyderabad, Remote"
                        className="w-full h-9 px-3 rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-inset)] text-[13px] text-[var(--app-text)] placeholder:text-[var(--app-label)] focus:outline-none focus:border-[var(--app-text-dim)]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <label className="flex items-center gap-2.5 p-3 rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-nested)] cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={jobPrefs.open_to_remote}
                          onChange={(e) => setJobPrefs({ ...jobPrefs, open_to_remote: e.target.checked })}
                          className="rounded accent-[var(--app-text)] h-4 w-4"
                        />
                        <div>
                          <p className="text-[12.5px] font-medium text-[var(--app-text)]">Open to Remote</p>
                          <p className="text-[11px] text-[var(--app-label)]">Consider 100% remote roles</p>
                        </div>
                      </label>

                      <label className="flex items-center gap-2.5 p-3 rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-nested)] cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={jobPrefs.open_to_hybrid}
                          onChange={(e) => setJobPrefs({ ...jobPrefs, open_to_hybrid: e.target.checked })}
                          className="rounded accent-[var(--app-text)] h-4 w-4"
                        />
                        <div>
                          <p className="text-[12.5px] font-medium text-[var(--app-text)]">Open to Hybrid</p>
                          <p className="text-[11px] text-[var(--app-label)]">Flexible office attendance</p>
                        </div>
                      </label>
                    </div>

                    <div>
                      <label className="block text-[11.5px] font-medium text-[var(--app-text-dim)] mb-1">
                        Minimum Monthly Stipend / Base Salary (INR ₹)
                      </label>
                      <input
                        type="number"
                        value={jobPrefs.min_salary || ""}
                        onChange={(e) => setJobPrefs({ ...jobPrefs, min_salary: parseInt(e.target.value) || 0 })}
                        placeholder="e.g. 25000"
                        className="w-full h-9 px-3 rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-inset)] text-[13px] text-[var(--app-text)] placeholder:text-[var(--app-label)] focus:outline-none focus:border-[var(--app-text-dim)]"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Automation Settings */}
              {stepKey === "automation" && (
                <div className="space-y-4">
                  <div>
                    <h2 className="text-[17px] font-semibold text-[var(--app-text)] tracking-tight">
                      Automation & Application Controls
                    </h2>
                    <p className="text-[12.5px] text-[var(--app-text-dim)] mt-0.5">
                      Choose how the browser extension applies for you.
                    </p>
                  </div>

                  <div className="space-y-3.5 pt-1">
                    {/* Review mode approval */}
                    <label className="flex items-start gap-2.5 p-3.5 rounded-xl border border-[var(--app-border-strong)] bg-[var(--app-nested)] cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={automation.require_apply_approval}
                        onChange={(e) =>
                          setAutomation({
                            ...automation,
                            require_apply_approval: e.target.checked,
                          })
                        }
                        className="rounded accent-[var(--app-text)] h-4 w-4 mt-0.5"
                      />
                      <div>
                        <p className="text-[12.5px] font-medium text-[var(--app-text)]">
                          Require Candidate Review before Submitting (Review Mode)
                        </p>
                        <p className="text-[11px] text-[var(--app-text-dim)] mt-0.5">
                          Recommended — the extension pauses at the final review screen so you can inspect populated answers before submission.
                        </p>
                      </div>
                    </label>

                    <div className="p-3.5 rounded-xl border border-[var(--app-border-strong)] bg-[var(--app-nested)] text-[12px] text-[var(--app-text-dim)] leading-relaxed">
                      <span className="text-[var(--app-text)] font-medium">Ready to deploy:</span> Click{" "}
                      <strong className="text-[var(--app-text)]">&ldquo;Complete Setup&rdquo;</strong> to save your profile
                      and enter the Applivo dashboard. You can modify these preferences anytime under Settings.
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
          </div>

          {/* Navigation Controls */}
          <div className="flex shrink-0 items-center justify-between px-6 py-4 sm:px-8 border-t border-[var(--app-border-strong)]">
            <button
              type="button"
              onClick={prev}
              disabled={step === 0 || loading}
              className="h-9 px-4 inline-flex items-center gap-1.5 rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-nested)] hover:bg-[var(--app-active)] text-[12.5px] font-medium text-[var(--app-text)] hover:text-[var(--app-text)] transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              Back
            </button>

            <button
              type="button"
              onClick={submit}
              disabled={loading}
              className="h-9 px-5 inline-flex items-center gap-1.5 rounded-lg bg-[var(--app-text)] hover:opacity-90 text-[var(--app-bg)] text-[12.5px] font-semibold transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Saving…
                </>
              ) : step === STEPS.length - 1 ? (
                <>
                  <Check className="w-4 h-4" />
                  Complete Setup
                </>
              ) : (
                <>
                  Continue
                  <ChevronRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
