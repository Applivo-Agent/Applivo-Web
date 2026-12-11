"use client";

import Link from "next/link";
import { useState } from "react";
import { Download, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { SettingCard, SettingRow } from "@/components/settings/card";
import { Unavailable, buttonCls, errorMessage, saveBlob } from "@/components/settings/controls";
import { api, applicationsApi, jobsApi } from "@/lib/api";

function ExportButton({ label, run }: { label: string; run: () => Promise<void> }) {
  const [busy, setBusy] = useState(false);
  return (
    <button type="button" className={buttonCls} disabled={busy} onClick={async () => {
      setBusy(true);
      try { await run(); toast.success("Download started"); } catch (e) { toast.error(errorMessage(e, "The export failed. Nothing was downloaded.")); } finally { setBusy(false); }
    }}>
      {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />} {label}
    </button>
  );
}

const stamp = () => new Date().toISOString().slice(0, 10);

export function DataExportSection() {
  return (
    <div>
      <SettingCard anchor="export-data" title="Download your data" description="Everything below is built from your own account and downloads straight to this device.">
        <SettingRow anchor="export-mydata" label="All my data (JSON)" description="Account, profile, skills, applications, resume details and saved answers. Secrets such as passwords and session tokens are never included.">
          <ExportButton label="Download" run={async () => { const r = await api.get("/settings/data-export", { responseType: "blob" }); saveBlob(r.data, `applivo-my-data-${stamp()}.json`); }} />
        </SettingRow>
        <SettingRow anchor="export-applications" label="Applications (CSV)" description="Every application with its status and dates.">
          <ExportButton label="Download" run={async () => { const r = await applicationsApi.exportCsv({ scope: "all" }); saveBlob(r.data, `applivo-applications-${stamp()}.csv`); }} />
        </SettingRow>
        <SettingRow anchor="export-jobs" label="Jobs (CSV)" description="The jobs Applivo has found for you.">
          <ExportButton label="Download" run={async () => { const r = await jobsApi.exportCsv(); saveBlob(r.data, `applivo-jobs-${stamp()}.csv`); }} />
        </SettingRow>
        <SettingRow anchor="export-resumes" label="Resumes" description="Resume files are downloaded one at a time from the Resumes page.">
          <Link href="/resumes" className={buttonCls}>Open Resumes</Link>
        </SettingRow>
      </SettingCard>

      <SettingCard anchor="data-delete" title="Delete data" description="Removing your data or account.">
        <div className="space-y-3">
          <Unavailable title="Delete my account or data">Applivo has no working self-service deletion yet, so no button is offered. You can delete individual resumes and applications where they appear.</Unavailable>
          <Unavailable title="Clear extension cache">The extension&apos;s local cache can&apos;t be cleared from the website. Disconnecting the extension in Browser Extension settings clears its account data.</Unavailable>
        </div>
      </SettingCard>
    </div>
  );
}
