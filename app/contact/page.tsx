"use client";

import React, { useState } from "react";
import Link from "next/link";
import { NavBar } from "@/components/NavBar";
import { contactApi, ContactPayload } from "@/lib/api";
import { Loader2, Check, AlertCircle, ArrowUpRight, RotateCcw } from "lucide-react";
import { siGithub, siInstagram, siX } from "simple-icons";
import { Footer } from "@/components/Footer";

/* ─── SVG BRAND ICONS ─────────────────────────────────────── */
function XIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      role="img"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d={siX.path} />
    </svg>
  );
}

function InstagramIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      role="img"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d={siInstagram.path} />
    </svg>
  );
}

function LinkedInIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      role="img"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
    </svg>
  );
}

function GitHubIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg role="img" viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d={siGithub.path} />
    </svg>
  );
}

/* ─── VERIFIED OFFICIAL SOCIAL CHANNELS ────────────────────── */
const OFFICIAL_CHANNELS = [
  {
    name: "X",
    handle: "x.com/applivo_in",
    href: "https://x.com/applivo_in",
    tooltip: "Follow @applivo_in on X",
    icon: XIcon,
  },
  {
    name: "Instagram",
    handle: "instagram.com/applivo.in",
    href: "https://www.instagram.com/applivo.in/",
    tooltip: "Follow @applivo.in on Instagram",
    icon: InstagramIcon,
  },
  {
    name: "LinkedIn",
    handle: "linkedin.com/company/applivo-agent",
    href: "https://www.linkedin.com/company/applivo-agent/",
    tooltip: "Connect with Applivo on LinkedIn",
    icon: LinkedInIcon,
  },
  {
    name: "GitHub",
    handle: "github.com/Applivo-Agent",
    href: "https://github.com/Applivo-Agent",
    tooltip: "Applivo on GitHub",
    icon: GitHubIcon,
  },
];

const FIELD =
  "w-full rounded-[10px] border bg-[#ffffff]/[0.03] px-3.5 text-[13.5px] text-[#f4f4f5] placeholder:text-[#5f5f66] outline-none transition-colors focus:border-[#ffffff]/[0.25] focus:bg-[#ffffff]/[0.05] [html.light_&]:bg-[#ffffff] [html.light_&]:text-[#18181b] [html.light_&]:placeholder:text-[#a1a1aa] [html.light_&]:focus:border-[#0f0f11]/[0.3]";
const LABEL = "mb-1.5 block text-[12px] text-[#8a8a90] [html.light_&]:text-[#71717a]";

/* ─── MAIN CONTACT PAGE COMPONENT ─────────────────────────── */
export default function ContactPage() {
  const [formData, setFormData] = useState<ContactPayload>({
    first_name: "",
    last_name: "",
    email: "",
    subject: "",
    message: "",
    website: "", // Honeypot field
  });

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submissionStatus, setSubmissionStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [serverMessage, setServerMessage] = useState<string>("");

  const validate = (): boolean => {
    const errors: Record<string, string> = {};
    if (!formData.first_name.trim()) {
      errors.first_name = "First name is required";
    }
    if (!formData.last_name.trim()) {
      errors.last_name = "Last name is required";
    }
    if (!formData.email.trim()) {
      errors.email = "Email address is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      errors.email = "Please enter a valid email address";
    }
    if (!formData.subject.trim()) {
      errors.subject = "Subject is required";
    }
    if (!formData.message.trim()) {
      errors.message = "Message is required";
    } else if (formData.message.trim().length < 10) {
      errors.message = "Message must be at least 10 characters long";
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmissionStatus("submitting");
    setServerMessage("");

    try {
      const res = await contactApi.submit({
        first_name: formData.first_name.trim(),
        last_name: formData.last_name.trim(),
        email: formData.email.trim(),
        subject: formData.subject.trim(),
        message: formData.message.trim(),
        website: formData.website || undefined,
      });

      if (res.data?.ok) {
        setSubmissionStatus("success");
        setServerMessage(res.data.message || "Thank you! Your message has been received.");
      } else {
        throw new Error(res.data?.message || "Failed to submit message");
      }
    } catch (err: unknown) {
      setSubmissionStatus("error");
      const axiosErr = err as { response?: { data?: { detail?: string }; status?: number } };
      if (axiosErr.response?.status === 429) {
        setServerMessage("Too many submissions. Please wait a few minutes before trying again.");
      } else if (axiosErr.response?.data?.detail) {
        setServerMessage(axiosErr.response.data.detail);
      } else {
        setServerMessage(
          "We could not deliver your message right now. Please try again or reach out on our social channels."
        );
      }
    }
  };

  const handleResetForm = () => {
    setFormData({
      first_name: "",
      last_name: "",
      email: "",
      subject: "",
      message: "",
      website: "",
    });
    setFormErrors({});
    setSubmissionStatus("idle");
    setServerMessage("");
  };

  const fieldBorder = (name: string) =>
    formErrors[name]
      ? "border-[#ef4444]/50"
      : "border-[#ffffff]/[0.08] [html.light_&]:border-[#0f0f11]/[0.1]";

  const Err = ({ name }: { name: string }) =>
    formErrors[name] ? (
      <p id={`${name}-error`} className="mt-1 text-[11.5px] text-[#f87171] [html.light_&]:text-[#dc2626]">{formErrors[name]}</p>
    ) : null;

  return (
    <div className="public-flat flex min-h-screen flex-col bg-[var(--sx-bg-0a0a0a)] text-white selection:bg-white/20">
      <NavBar />

      <main className="flex-1 px-5 pb-24 pt-[120px] sm:pt-[140px]">
        <div className="mx-auto grid max-w-[1040px] gap-12 lg:grid-cols-[1fr_520px] lg:gap-20">
          {/* Left: intro + channels */}
          <div>
            <p className="text-[12.5px] text-[#8a8a90] [html.light_&]:text-[#71717a]">Contact</p>
            <h1 className="mt-3 text-[30px] font-semibold leading-[1.12] tracking-[-0.035em] sm:text-[36px]">
              <span className="text-white">Get in touch.</span>{" "}
              <span className="text-[#77777d] [html.light_&]:text-[#a1a1aa]">We reply by email.</span>
            </h1>
            <p className="mt-4 max-w-[380px] text-[13.5px] leading-[1.65] text-zinc-400">
              Questions about your account, billing or an application that needs attention. Tell us the page you were on and what you expected to happen.
            </p>

            <div className="mt-10 max-w-[380px] border-t border-[#ffffff]/[0.07] [html.light_&]:border-[#0f0f11]/[0.08]">
              {OFFICIAL_CHANNELS.map((c) => {
                const Icon = c.icon;
                return (
                  <a
                    key={c.name}
                    href={c.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={c.tooltip}
                    className="group flex items-center gap-3 border-b border-[#ffffff]/[0.07] py-3.5 transition-colors [html.light_&]:border-[#0f0f11]/[0.08]"
                  >
                    <Icon className="h-[15px] w-[15px] text-zinc-400 transition-colors group-hover:text-white" />
                    <span className="text-[13px] font-medium text-zinc-200 group-hover:text-white">{c.name}</span>
                    <span className="ml-auto truncate text-[12px] text-zinc-500">{c.handle}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-zinc-600 transition-all group-hover:-translate-y-px group-hover:translate-x-px group-hover:text-white" />
                  </a>
                );
              })}
            </div>

            <p className="mt-6 text-[12.5px] text-zinc-500">
              Looking for setup help? Read the{" "}
              <Link href="/docs" className="text-zinc-200 underline-offset-4 hover:underline">docs</Link> or the{" "}
              <Link href="/docs/faq" className="text-zinc-200 underline-offset-4 hover:underline">FAQ</Link>.
            </p>
          </div>

          {/* Right: form */}
          <div className="rounded-[18px] border border-[#ffffff]/[0.07] bg-[#ffffff]/[0.02] p-5 sm:p-7 [html.light_&]:border-[#0f0f11]/[0.08] [html.light_&]:bg-[#ffffff]">
            {submissionStatus === "success" ? (
              <div className="flex min-h-[420px] flex-col items-center justify-center text-center">
                <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#ffffff]/[0.12] text-white [html.light_&]:border-[#0f0f11]/[0.12]">
                  <Check className="h-4 w-4" strokeWidth={2.2} />
                </div>
                <h2 className="mt-4 text-[17px] font-semibold tracking-[-0.02em] text-white">Message sent</h2>
                <p className="mt-1.5 max-w-[300px] text-[13px] leading-[1.6] text-zinc-400">
                  {serverMessage || "Thanks for writing in. We will reply to the email address you gave."}
                </p>
                <div className="mt-6 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleResetForm}
                    className="inline-flex h-9 items-center gap-1.5 rounded-[9px] border border-[#ffffff]/[0.1] px-3.5 text-[12.5px] font-medium text-zinc-200 transition-colors hover:bg-[#ffffff]/[0.05] [html.light_&]:border-[#0f0f11]/[0.12]"
                  >
                    <RotateCcw className="h-3 w-3" /> Send another
                  </button>
                  <Link href="/" className="inline-flex h-9 items-center px-3 text-[12.5px] font-medium text-zinc-400 hover:text-white">
                    Back to home
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                {/* Honeypot field (hidden from screen, detected for bots) */}
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="website">Website</label>
                  <input type="text" id="website" name="website" value={formData.website} onChange={handleChange} tabIndex={-1} autoComplete="off" />
                </div>

                {submissionStatus === "error" && (
                  <div role="alert" className="flex items-start gap-2.5 rounded-[10px] border border-[#ef4444]/25 bg-[#ef4444]/[0.08] p-3 text-[12px]">
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#f87171]" />
                    <div>
                      <p className="font-medium text-[#fca5a5] [html.light_&]:text-[#b91c1c]">Could not send your message</p>
                      <p className="mt-0.5 leading-relaxed text-[#fca5a5]/80 [html.light_&]:text-[#b91c1c]/80">{serverMessage}</p>
                    </div>
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  {([
                    ["first_name", "First name", "Jane", "given-name"],
                    ["last_name", "Last name", "Doe", "family-name"],
                  ] as const).map(([name, label, ph, ac]) => (
                    <div key={name}>
                      <label htmlFor={name} className={LABEL}>{label}</label>
                      <input
                        id={name}
                        name={name}
                        type="text"
                        value={formData[name]}
                        onChange={handleChange}
                        placeholder={ph}
                        autoComplete={ac}
                        aria-invalid={Boolean(formErrors[name])}
                        aria-describedby={formErrors[name] ? `${name}-error` : undefined}
                        className={`${FIELD} h-10 ${fieldBorder(name)}`}
                      />
                      <Err name={name} />
                    </div>
                  ))}
                </div>

                <div>
                  <label htmlFor="email" className={LABEL}>Email</label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    autoComplete="email"
                    aria-invalid={Boolean(formErrors.email)}
                    aria-describedby={formErrors.email ? "email-error" : undefined}
                    className={`${FIELD} h-10 ${fieldBorder("email")}`}
                  />
                  <Err name="email" />
                </div>

                <div>
                  <label htmlFor="subject" className={LABEL}>Subject</label>
                  <input
                    id="subject"
                    name="subject"
                    type="text"
                    value={formData.subject}
                    onChange={handleChange}
                    placeholder="How can we help?"
                    aria-invalid={Boolean(formErrors.subject)}
                    aria-describedby={formErrors.subject ? "subject-error" : undefined}
                    className={`${FIELD} h-10 ${fieldBorder("subject")}`}
                  />
                  <Err name="subject" />
                </div>

                <div>
                  <label htmlFor="message" className={LABEL}>Message</label>
                  <textarea
                    id="message"
                    name="message"
                    rows={5}
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="What happened, and what did you expect?"
                    aria-invalid={Boolean(formErrors.message)}
                    aria-describedby={formErrors.message ? "message-error" : undefined}
                    className={`${FIELD} resize-none py-2.5 leading-[1.6] ${fieldBorder("message")}`}
                  />
                  <Err name="message" />
                </div>

                <button
                  type="submit"
                  disabled={submissionStatus === "submitting"}
                  className="flex h-10 w-full items-center justify-center gap-2 rounded-[10px] bg-[#ffffff] text-[13.5px] font-semibold text-[#0a0a0a] transition-colors hover:bg-[#e9e9eb] disabled:opacity-60 [html.light_&]:bg-[#0f0f11] [html.light_&]:text-[#ffffff] [html.light_&]:hover:bg-[#27272a]"
                >
                  {submissionStatus === "submitting" ? <Loader2 className="h-4 w-4 animate-spin" /> : "Send message"}
                </button>
              </form>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
