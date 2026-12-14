"use client";

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { integrationsApi } from "@/lib/api";
import { AlertPrefs } from "@/components/integrations/alert-prefs";
import { toast } from "sonner";
import { Loader2, Send } from "lucide-react";

interface SlackConfigModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  itemName: string;
  accountIdentifier?: string | null;
  onSuccess?: () => void;
}

export function SlackConfigModal({
  open,
  onOpenChange,
  itemName,
  accountIdentifier,
  onSuccess,
}: SlackConfigModalProps) {
  const [testing, setTesting] = useState(false);

  const testNotification = async () => {
    setTesting(true);
    try {
      await integrationsApi.slackTestNotification();
      toast.success("Test notification sent to Slack");
    } catch (err) {
      const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail || "Failed to send test notification.";
      toast.error(msg);
    } finally {
      setTesting(false);
    }
  };

  const disconnect = async () => {
    try {
      await integrationsApi.disconnect("slack");
      toast.success(`${itemName} disconnected`);
      onOpenChange(false);
      onSuccess?.();
    } catch (err) {
      const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail || "Failed to disconnect.";
      toast.error(msg);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[460px] max-h-[90vh] overflow-y-auto bg-[var(--sx-bg-121215)] border border-[var(--app-border-strong)] text-white p-6 shadow-2xl">
        <DialogHeader className="space-y-1.5">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[var(--app-nested)] border border-[var(--app-border-strong)] flex items-center justify-center p-1.5 shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logos/slack.svg" alt={itemName} className="w-full h-full object-contain" />
            </div>
            <div>
              <DialogTitle className="text-base font-semibold text-white">
                {itemName} Configuration
              </DialogTitle>
              <DialogDescription className="text-xs text-zinc-400">
                Manage notification preferences for your connected workspace.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

          <div className="space-y-5">
            {accountIdentifier && (
              <div className="text-xs text-zinc-400">
                Connected workspace: <span className="text-zinc-300">{accountIdentifier}</span>
              </div>
            )}

            <AlertPrefs load={integrationsApi.getSlackPrefs} save={integrationsApi.updateSlackPrefs} />

            <div className="flex items-center gap-2">
              <Button
                type="button"
                onClick={testNotification}
                disabled={testing}
                className="h-8 text-xs border border-[var(--app-border-strong)] bg-transparent text-zinc-300 hover:bg-white/[0.04] hover:text-white"
              >
                {testing ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5 mr-1.5" />
                    Send test notification
                  </>
                )}
              </Button>
            </div>

            <div className="pt-3 border-t border-[var(--app-border-strong)]">
              <Button
                type="button"
                onClick={disconnect}
                className="h-8 text-xs border border-red-500/20 bg-red-500/10 text-red-300 hover:bg-red-500/15"
              >
                Disconnect
              </Button>
            </div>
          </div>
      </DialogContent>
    </Dialog>
  );
}
