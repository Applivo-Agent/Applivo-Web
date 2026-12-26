"use client";

import React, { useState } from "react";
import { ConnectionDialog, PrimaryButton, hint } from "@/components/integrations/connection-dialog";
import { integrationsApi } from "@/lib/api";
import { AlertPrefs } from "@/components/integrations/alert-prefs";
import { toast } from "sonner";
import { ExternalLink } from "lucide-react";

interface TelegramConfigModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  itemName: string;
  isConnected?: boolean;
  onSuccess?: () => void;
}

export function TelegramConfigModal({
  open,
  onOpenChange,
  itemName,
  isConnected,
  onSuccess,
}: TelegramConfigModalProps) {
  const [loading, setLoading] = useState(false);
  const [codeData, setCodeData] = useState<{
    expires_in: number;
    deep_link: string;
    bot_username: string;
  } | null>(null);
  const [countdown, setCountdown] = useState<number | null>(null);

  React.useEffect(() => {
    if (!open) {
      setCodeData(null);
      setCountdown(null);
    }
  }, [open]);

  React.useEffect(() => {
    if (countdown === null || countdown <= 0) return;
    const t = setInterval(() => {
      setCountdown((c) => (c !== null && c > 0 ? c - 1 : 0));
    }, 1000);
    return () => clearInterval(t);
  }, [countdown]);

  // Only "has it run out", not the countdown itself: that changes every second and would restart the 3 second timer for ever.
  const expired = countdown !== null && countdown <= 0;

  // While a link is pending, poll the backend: the bot links the chat server-side when the user presses Start.
  React.useEffect(() => {
    if (!codeData || expired) return;
    const t = setInterval(async () => {
      try {
        const r = await integrationsApi.telegramStatus();
        if (r.data?.linked) {
          toast.success("Telegram linked");
          onOpenChange(false);
          onSuccess?.();
        }
      } catch {
        /* keep polling until the link expires */
      }
    }, 3000);
    return () => clearInterval(t);
  }, [codeData, expired, onOpenChange, onSuccess]);

  const generateCode = async () => {
    setLoading(true);
    try {
      const resp = await integrationsApi.telegramGenerateLinkCode();
      const data = resp.data;
      setCodeData(data);
      setCountdown(data?.expires_in || 600);
    } catch (err) {
      const d = (err as { response?: { data?: { detail?: unknown } } })?.response?.data?.detail;
      const msg = typeof d === "string" ? d : (d as { message?: string } | undefined)?.message || "Failed to start linking.";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (sec: number | null) => {
    if (sec === null || sec < 0) return "Expired";
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <ConnectionDialog
      open={open}
      onOpenChange={onOpenChange}
      logo="/logos/telegram.svg"
      title={itemName}
      description={isConnected ? "Choose which alerts Applivo sends to your Telegram." : "Link your Telegram account to receive job alerts and reminders."}
    >
      {isConnected ? (
        <AlertPrefs load={integrationsApi.getTelegramPrefs} save={integrationsApi.updateTelegramPrefs} />
      ) : !codeData ? (
        <>
          <p className={hint}>Open the official Applivo bot to link this account. Nothing is typed or pasted.</p>
          <PrimaryButton onClick={generateCode} busy={loading}>Connect Telegram</PrimaryButton>
        </>
      ) : (
        <>
          <p className={hint}>
            Press <b className="text-[var(--app-text)]">Start</b> in Telegram. This window closes by itself once the bot confirms.
          </p>
          {expired ? (
            <PrimaryButton onClick={generateCode} busy={loading}>Get a new link</PrimaryButton>
          ) : (
            <PrimaryButton onClick={() => window.open(codeData.deep_link, "_blank", "noopener,noreferrer")}>
              <ExternalLink className="w-3.5 h-3.5" />
              Open @{codeData.bot_username} in Telegram
            </PrimaryButton>
          )}
          <p className={hint}>{expired ? "This link has expired." : `This link works once and expires in ${formatTime(countdown)}.`}</p>
        </>
      )}
    </ConnectionDialog>
  );
}
