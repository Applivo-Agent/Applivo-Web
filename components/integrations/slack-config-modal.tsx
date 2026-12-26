"use client";

import React, { useState } from "react";
import { ConnectionDialog, QuietButton } from "@/components/integrations/connection-dialog";
import { integrationsApi } from "@/lib/api";
import { AlertPrefs } from "@/components/integrations/alert-prefs";
import { toast } from "sonner";
import { Send } from "lucide-react";

interface SlackConfigModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  itemName: string;
  accountIdentifier?: string | null;
}

export function SlackConfigModal({
  open,
  onOpenChange,
  itemName,
  accountIdentifier,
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

  return (
    <ConnectionDialog
      open={open}
      onOpenChange={onOpenChange}
      logo="/logos/slack.svg"
      title={itemName}
      description={accountIdentifier ? `Choose which alerts Applivo sends to ${accountIdentifier}.` : "Choose which alerts Applivo sends to your workspace."}
      footer={
        <QuietButton onClick={testNotification} busy={testing}>
          {!testing && <Send className="w-3.5 h-3.5" />}
          Send test notification
        </QuietButton>
      }
    >
      <AlertPrefs load={integrationsApi.getSlackPrefs} save={integrationsApi.updateSlackPrefs} />
    </ConnectionDialog>
  );
}
