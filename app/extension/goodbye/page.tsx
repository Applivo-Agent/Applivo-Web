"use client";

/**
 * Chrome opens this page after the Applivo extension is removed (setUninstallURL in extension/background.js).
 * The answer is anonymous. Removing the extension does not cancel a plan, so the page says so.
 */

import { useState } from "react";
import Link from "next/link";
import { Check, Loader2, Star } from "lucide-react";
import { NavBar } from "@/components/NavBar";
import { Footer } from "@/components/Footer";
import { contactApi } from "@/lib/api";
import { STORE_URL } from "@/lib/extension-store";

const REASONS = [
  ["hard_to_use", "It was hard to use"],
  ["missing_feature", "It is missing something I need"],
  ["not_working", "Something did not work"],
  ["other_tool", "I found another tool"],
  ["found_job", "I got a job or internship"],
  ["temporary", "I am only removing it for now"],
  ["other", "Another reason"],
] as const;

const LINK = "text-zinc-200 underline underline-offset-4 hover:text-white";

export default function ExtensionGoodbyePage() {
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  const [rating, setRating] = useState(0);
  const [website, setWebsite] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason) { setError("Choose a reason first."); return; }
    setState("sending");
    setError("");
    const v = new URLSearchParams(window.location.search).get("v") || "";
    try {
      await contactApi.uninstall({
        reason, details: details.trim(), rating: rating || undefined, website: website || undefined,
        version: /^\d{1,4}(\.\d{1,4}){0,3}$/.test(v) ? v : undefined,
      });
      setState("sent");
    } catch (err: unknown) {
      setState("idle");
      setError((err as { response?: { status?: number } }).response?.status === 429
        ? "Too many messages. Please wait a few minutes and try again."
        : "Your answer could not be sent. Please try again.");
    }
  };

  return (
    <div className="public-flat flex min-h-screen flex-col bg-[var(--sx-bg-0a0a0a)] text-white selection:bg-white/20">
      <NavBar />
      <main className="flex-1 px-5 pb-24 pt-[120px] sm:pt-[140px]">
        <div className="mx-auto max-w-[480px]">
          <h1 className="text-balance text-center text-[30px] font-semibold leading-[1.12] tracking-[-0.035em] text-white sm:text-[36px]">
            The extension is removed
          </h1>
          <p className="mx-auto mt-4 max-w-[400px] text-balance text-center text-[13.5px] leading-[1.65] text-zinc-400">
            Your Applivo account is still open. If you pay for a plan, cancel it in{" "}
            <Link href="/subscription" className={LINK}>Subscription</Link> to stop payments.
          </p>

          <div className="mt-9 rounded-[24px] border border-[#ffffff]/[0.07] bg-[#ffffff]/[0.02] p-5 sm:p-7 [html.light_&]:border-[#0f0f11]/[0.08] [html.light_&]:bg-[#ffffff]">
            {state === "sent" ? (
              <div role="status" className="flex flex-col items-center py-10 text-center">
                <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#ffffff]/[0.12] text-white [html.light_&]:border-[#0f0f11]/[0.12]">
                  <Check className="h-4 w-4" strokeWidth={2.2} aria-hidden />
                </div>
                <h2 className="mt-4 text-[17px] font-semibold tracking-[-0.02em] text-white">Thank you</h2>
                {STORE_URL && (
                  <a
                    href={`${STORE_URL}/reviews`}
                    className="mt-4 inline-flex h-11 items-center rounded-full bg-[#ffffff] px-6 text-[13.5px] font-semibold text-[#0a0a0a] transition-colors hover:bg-[#e9e9eb] [html.light_&]:bg-[#0f0f11] [html.light_&]:text-[#ffffff] [html.light_&]:hover:bg-[#27272a]"
                  >
                    Review on the Chrome Web Store
                  </a>
                )}
                <p className="mt-3 text-[13px] leading-[1.6] text-zinc-400">
                  Need help instead? <Link href="/contact" className={LINK}>Contact us</Link>.
                </p>
              </div>
            ) : (
              <form onSubmit={submit} noValidate>
                <fieldset>
                  <legend className="mb-4 text-[15px] font-medium tracking-[-0.01em] text-white">Why did you remove it?</legend>
                  <div className="space-y-2">
                    {REASONS.map(([value, label]) => (
                      <label
                        key={value}
                        className="flex min-h-11 cursor-pointer items-center gap-3 rounded-[14px] border border-[#ffffff]/[0.08] px-4 py-2.5 text-[13.5px] text-zinc-200 transition-colors hover:bg-[#ffffff]/[0.04] has-[:checked]:border-[#ffffff]/[0.35] has-[:checked]:bg-[#ffffff]/[0.06] has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-zinc-400 [html.light_&]:border-[#0f0f11]/[0.1] [html.light_&]:hover:bg-[#0f0f11]/[0.03] [html.light_&]:has-[:checked]:border-[#0f0f11]/[0.45] [html.light_&]:has-[:checked]:bg-[#0f0f11]/[0.04]"
                      >
                        <input
                          type="radio"
                          name="reason"
                          value={value}
                          checked={reason === value}
                          onChange={() => { setReason(value); setError(""); }}
                          className="h-4 w-4 shrink-0 cursor-pointer appearance-none rounded-full border border-[#ffffff]/[0.35] bg-transparent outline-none checked:border-[5px] checked:border-[#f4f4f5] [html.light_&]:border-[#0f0f11]/[0.35] [html.light_&]:checked:border-[#18181b]"
                        />
                        {label}
                      </label>
                    ))}
                  </div>
                </fieldset>

                <fieldset className="mt-5">
                  <legend className="mb-1 text-[12px] text-zinc-400">Rate Applivo (optional)</legend>
                  <div className="-ml-2 flex">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <label key={n} className="cursor-pointer rounded-full p-2 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-zinc-400">
                        <input type="radio" name="rating" value={n} checked={rating === n} onChange={() => setRating(n)} className="sr-only" />
                        <span className="sr-only">{n} of 5</span>
                        <Star
                          aria-hidden
                          strokeWidth={1.5}
                          className={`h-6 w-6 transition-colors ${n <= rating ? "fill-current text-white" : "text-zinc-500"}`}
                        />
                      </label>
                    ))}
                  </div>
                </fieldset>

                <label htmlFor="details" className="mb-1.5 mt-5 block text-[12px] text-zinc-400">Anything else? (optional)</label>
                <textarea
                  id="details"
                  rows={3}
                  maxLength={1000}
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  className="w-full resize-none rounded-[14px] border border-[#ffffff]/[0.08] bg-[#ffffff]/[0.03] px-4 py-3 text-[13.5px] leading-[1.6] text-[#f4f4f5] outline-none transition-colors focus:border-[#ffffff]/[0.3] [html.light_&]:border-[#0f0f11]/[0.1] [html.light_&]:bg-[#ffffff] [html.light_&]:text-[#18181b] [html.light_&]:focus:border-[#0f0f11]/[0.35]"
                />
                <div className="hidden" aria-hidden="true">
                  <input type="text" name="website" value={website} onChange={(e) => setWebsite(e.target.value)} tabIndex={-1} autoComplete="off" />
                </div>

                {error && <p role="alert" className="mt-3 text-[12.5px] text-[#f87171] [html.light_&]:text-[#dc2626]">{error}</p>}

                <button
                  type="submit"
                  disabled={state === "sending"}
                  className="mt-4 flex h-11 w-full items-center justify-center rounded-full bg-[#ffffff] text-[13.5px] font-semibold text-[#0a0a0a] transition-colors hover:bg-[#e9e9eb] disabled:opacity-60 [html.light_&]:bg-[#0f0f11] [html.light_&]:text-[#ffffff] [html.light_&]:hover:bg-[#27272a]"
                >
                  {state === "sending" ? <Loader2 className="h-4 w-4 animate-spin" aria-label="Sending" /> : "Send"}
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
