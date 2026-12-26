"use client";

import { useState } from "react";
import Link from "next/link";
import { BookOpen, Layers, Loader2, Lock, PlugZap, RefreshCw, Settings2, Tag, UserRound } from "lucide-react";
import { toast } from "sonner";
import { StoreIcon } from "@/components/ainest/ChromeStoreBadge";
import { EXTENSION_STATUS } from "@/components/extension-card";
import { PrimaryButton, QuietButton, primaryBtn, quietBtn } from "@/components/integrations/connection-dialog";
import { Bullets, DetailLayout, Facts, Section, Steps } from "@/components/integrations/integration-detail";
import { useExtension } from "@/lib/extension";
import { STORE_URL } from "@/lib/extension-store";
import { cn } from "@/lib/utils";

const FOUND: Record<string, [keyof typeof toast & ("success" | "info" | "warning" | "error"), string]> = {
  connected: ["success", "Extension is installed and connected"],
  disconnected: ["info", "Extension is installed but not connected. Click Connect to link it."],
  expired: ["warning", "Extension connection expired. Reconnect it."],
  subscription_required: ["warning", "Extension is connected, but your plan doesn't include it."],
};

/** The Chrome Web Store button. Until the extension is published it says so instead of linking to nothing (lib/extension-store.ts). */
function StoreButton() {
  const text = (small: string) => (
    <>
      <StoreIcon className="h-7" />
      <span className="text-left">
        <span className="block text-[11px] leading-4 text-[var(--app-text-dim)]">{small}</span>
        <span className="block text-[13px] font-semibold leading-4 text-[var(--app-text)]">Chrome Web Store</span>
      </span>
    </>
  );
  const look = "flex w-full items-center gap-3 rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-nested)] px-3.5 py-2.5";
  return STORE_URL ? (
    <a href={STORE_URL} target="_blank" rel="noopener noreferrer" className={cn(look, "transition-colors hover:border-[var(--app-text-dim)]")}>{text("Install from the")}</a>
  ) : (
    <div className={look}>{text("Coming soon to the")}</div>
  );
}

/** The browser extension's page, laid out like every other connection. */
export function ExtensionDetail({ onBack }: { onBack: () => void }) {
  const { status, info, busy, connect, disconnect, refresh } = useExtension();
  const [checking, setChecking] = useState(false);
  const meta = EXTENSION_STATUS[status] ?? EXTENSION_STATUS.not_installed;
  const installed = status !== "not_installed" && status !== "checking";

  const check = async () => {
    setChecking(true);
    try {
      const found = FOUND[await refresh()];
      if (found) toast[found[0]](found[1]);
      else toast.error("Extension not found.", {
        description: "If you just installed it, reload this page so it can connect.",
        action: { label: "Reload", onClick: () => window.location.reload() },
      });
    } catch {
      toast.error("Failed to check extension");
    } finally {
      setChecking(false);
    }
  };

  return (
    <DetailLayout
      name="Applivo Browser Extension"
      logo="/applivo-emblem.webp"
      description="Fills job application forms in your own browser, using your Applivo profile and resume."
      onBack={onBack}
      safety="The extension keeps its own sign-in in Chrome on this computer. Disconnecting ends it."
      aside={
        <>
          <div className="flex flex-col gap-2">
            {!installed && <StoreButton />}
            {(status === "disconnected" || status === "expired") && (
              <PrimaryButton onClick={() => void connect()} busy={busy} className="w-full">{status === "expired" ? "Reconnect" : "Connect"}</PrimaryButton>
            )}
            {status === "subscription_required" && (
              <Link href="/subscription?return_to=%2Fconnect" className={cn(primaryBtn, "w-full")}>View plans</Link>
            )}
            {status === "connected" && (
              <Link href="/settings?tab=extension" className={cn(primaryBtn, "w-full")}><Settings2 className="w-3.5 h-3.5" />Manage</Link>
            )}
            <QuietButton onClick={() => void check()} disabled={checking} className="w-full">
              <RefreshCw className={cn("w-3.5 h-3.5", checking && "animate-spin")} />Check connection
            </QuietButton>
            {status === "connected" && (
              <QuietButton onClick={() => void disconnect()} disabled={busy} className="w-full">
                {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <PlugZap className="w-3.5 h-3.5" />}Disconnect
              </QuietButton>
            )}
            <Link href="/docs/install-extension" target="_blank" className={cn(quietBtn, "w-full")}><BookOpen className="w-3.5 h-3.5" />Install guide</Link>
          </div>
          <Facts
            status={{ Icon: meta.Icon, label: meta.text, spin: status === "checking" }}
            facts={[
              [Layers, "Category", "Browser extension"],
              [UserRound, "Account", (status === "connected" && (info?.email || info?.name)) || ""],
              [Tag, "Version", info?.version ?? ""],
            ]}
          />
        </>
      }
    >
      <Section title="How it helps your job search">
        <Bullets items={[
          "Fills the questions on an application form from your profile and resume",
          "Drafts an answer when a question needs a written one",
          "Leaves anything it is unsure about empty and marks it for you",
          "Saves each application and its result in your Applivo dashboard",
        ]} />
      </Section>
      <Section title="How to use it in Applivo">
        <Steps items={[
          "Install Applivo from the Chrome Web Store in Chrome on your computer",
          "Pin it: click the puzzle icon in Chrome, then the pin next to Applivo",
          "Come back to this page and choose Connect",
          "Sign in to the job site as usual, then start a run from Jobs or Applications",
        ]} />
      </Section>
      <Section title="Where it works">
        <Bullets items={[
          "Starter plan: Internshala",
          "Pro and Premium: also LinkedIn, Indeed, Naukri, Wellfound, Greenhouse, Lever and Workday (in testing)",
          "Works during the 7-day free trial too. After that it needs a paid plan",
        ]} />
      </Section>
      <Section title="Your data">
        <Bullets icon={Lock} items={[
          "It stops for your review unless you allowed automatic submission",
          "It uses the job sites you are already signed in to, and does not read your passwords",
          "Job details and form questions are sent to Applivo to prepare the answers",
          "Disconnect here at any time to end its access",
        ]} />
      </Section>
    </DetailLayout>
  );
}
