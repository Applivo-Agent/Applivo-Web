"use client";

import React from "react";
import { ConnectionDialog, PrimaryButton, QuietButton } from "@/components/integrations/connection-dialog";
import { CheckCircle2 } from "lucide-react";

interface DisconnectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  providerName: string;
  logo?: string;
  accountIdentifier?: string;
  onConfirm: () => Promise<void>;
  isDisconnecting: boolean;
}

export function DisconnectDialog({
  open,
  onOpenChange,
  providerName,
  logo,
  accountIdentifier,
  onConfirm,
  isDisconnecting,
}: DisconnectDialogProps) {
  return (
    <ConnectionDialog
      open={open}
      onOpenChange={onOpenChange}
      logo={logo}
      title={`Disconnect ${providerName}?`}
      description={accountIdentifier ? `Connected as ${accountIdentifier}` : "You can connect it again at any time."}
      footer={
        <>
          <QuietButton onClick={() => onOpenChange(false)} disabled={isDisconnecting}>Cancel</QuietButton>
          <PrimaryButton onClick={onConfirm} busy={isDisconnecting}>Disconnect</PrimaryButton>
        </>
      }
    >
      <ul className="space-y-2.5 text-[13px] text-[var(--app-text)]">
        {[
          `Applivo stops reading from and sending anything to ${providerName}.`,
          `Its access is deleted here and, where ${providerName} allows it, revoked there.`,
          `Everything already in Applivo and in ${providerName} stays.`,
        ].map((line) => (
          <li key={line} className="flex gap-2.5">
            <CheckCircle2 className="mt-px h-4 w-4 shrink-0 text-[var(--app-text-dim)]" />
            {line}
          </li>
        ))}
      </ul>
    </ConnectionDialog>
  );
}
