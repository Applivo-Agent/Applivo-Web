"use client";

import React from "react";
import { ConnectionDialog, PrimaryButton, hint } from "@/components/integrations/connection-dialog";
import { IntegrationItem } from "@/lib/api";

// What is missing, and what to do meanwhile.
const NOTES: Record<string, [string, string]> = {
  gmail: ["Google must review Applivo before customers can connect Gmail.", "Applivo never reads personal mail without your consent."],
  google_drive: ["This Google connection is not switched on here yet.", "Until then, upload files directly from your dashboard."],
  google_calendar: ["This Google connection is not switched on here yet.", "Until then, add interviews under Interviews."],
  github: ["The GitHub connection is not switched on here yet.", "Until then, add your GitHub link and projects to your profile."],
};

interface SetupInfoModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  integration: IntegrationItem | null;
}

export function SetupInfoModal({
  open,
  onOpenChange,
  integration,
}: SetupInfoModalProps) {
  if (!integration) return null;

  const [now, instead] = NOTES[integration.id] ?? (integration.requires_config?.length
    ? ["This connection is not switched on yet.", "Contact Applivo support if you need it."]
    : ["This connection is planned for a later release.", ""]);

  return (
    <ConnectionDialog
      open={open}
      onOpenChange={onOpenChange}
      logo={integration.logo}
      title={integration.name}
      description={integration.status_message || "This connection is not available here yet."}
      footer={<PrimaryButton onClick={() => onOpenChange(false)}>Got it</PrimaryButton>}
    >
      <p className="text-[13px] text-[var(--app-text)]">{now}</p>
      {instead && <p className={hint}>{instead}</p>}
    </ConnectionDialog>
  );
}
