/** Opened once by the extension right after its first install (onInstalled in extension/background.js). */

import Image from "next/image";
import Link from "next/link";
import { Puzzle } from "lucide-react";
import { NavBar } from "@/components/NavBar";
import { Footer } from "@/components/Footer";

const LINK = "text-zinc-200 underline underline-offset-4 hover:text-white";
const LINE = "border-[#ffffff]/[0.08] [html.light_&]:border-[#0f0f11]/[0.1]";

/* A drawing of Chrome's toolbar, so people know which icon to look for. */
function Toolbar() {
  return (
    <div aria-hidden className={`mt-3 flex h-11 max-w-[300px] items-center gap-3 rounded-full border px-3 ${LINE}`}>
      <span className="h-5 flex-1 rounded-full bg-[#ffffff]/[0.06] [html.light_&]:bg-[#0f0f11]/[0.06]" />
      <Puzzle className="h-4 w-4 text-zinc-400" strokeWidth={1.8} />
      <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#ffffff]/[0.4] [html.light_&]:border-[#0f0f11]/[0.5]">
        <Image src="/applivo-emblem.webp" alt="" width={16} height={16} />
      </span>
    </div>
  );
}

const STEPS: { title: string; body: React.ReactNode; extra?: React.ReactNode }[] = [
  {
    title: "Pin Applivo",
    body: "Click the puzzle icon at the top right of Chrome, then the pin next to Applivo.",
    extra: <Toolbar />,
  },
  {
    title: "Connect your account",
    body: (
      <>
        Press Connect Applivo below and sign in. The extension needs a paid plan.{" "}
        <Link href="/pricing" className={LINK}>See plans</Link>
      </>
    ),
  },
  {
    title: "Open an application form",
    body: (
      <>
        Go to a job on a site your plan covers and start applying. Starter covers Internshala.{" "}
        <Link href="/docs/supported-sites" className={LINK}>Supported sites</Link>
      </>
    ),
  },
  {
    title: "Press Autofill with Applivo",
    body: "The button appears on the form. Check every answer before you submit.",
  },
];

export default function ExtensionWelcomePage() {
  return (
    <div className="public-flat flex min-h-screen flex-col bg-[var(--sx-bg-0a0a0a)] text-white selection:bg-white/20">
      <NavBar />
      <main className="flex-1 px-5 pb-24 pt-[120px] sm:pt-[140px]">
        <div className="mx-auto max-w-[520px]">
          <h1 className="text-balance text-center text-[30px] font-semibold leading-[1.12] tracking-[-0.035em] text-white sm:text-[36px]">
            Applivo is installed
          </h1>
          <p className="mt-4 text-center text-[13.5px] leading-[1.65] text-zinc-400">Here is how to use it.</p>

          <div className="mt-9 rounded-[24px] border border-[#ffffff]/[0.07] bg-[#ffffff]/[0.02] p-5 sm:p-7 [html.light_&]:border-[#0f0f11]/[0.08] [html.light_&]:bg-[#ffffff]">
            <ol>
              {STEPS.map((step, i) => (
                <li key={step.title} className={`flex gap-4 py-5 first:pt-0 ${i ? `border-t ${LINE}` : ""}`}>
                  <span aria-hidden className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-[12.5px] font-medium text-zinc-200 ${LINE}`}>
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h2 className="text-[15px] font-medium leading-7 tracking-[-0.01em] text-white">{step.title}</h2>
                    <p className="mt-0.5 text-[13.5px] leading-[1.6] text-zinc-400">{step.body}</p>
                    {step.extra}
                  </div>
                </li>
              ))}
            </ol>

            <p className={`border-t pt-5 text-[12.5px] leading-[1.6] text-zinc-400 ${LINE}`}>
              When you use it, the job details and the form&apos;s questions are sent to Applivo and its AI provider to write
              answers. It never reads your passwords.{" "}
              <Link href="/docs/privacy-policy" className={LINK}>Privacy policy</Link>
            </p>

            <Link
              href="/extension/connect"
              className="mt-5 flex h-11 w-full items-center justify-center rounded-full bg-[#ffffff] text-[13.5px] font-semibold text-[#0a0a0a] transition-colors hover:bg-[#e9e9eb] [html.light_&]:bg-[#0f0f11] [html.light_&]:text-[#ffffff] [html.light_&]:hover:bg-[#27272a]"
            >
              Connect Applivo
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
