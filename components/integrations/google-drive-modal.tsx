"use client";

import React, { useEffect, useState } from "react";
import { ConnectionDialog, PrimaryButton, box, choice, field, hint, label, row } from "@/components/integrations/connection-dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileUp, FileDown, ExternalLink, CheckCircle2, FileText } from "lucide-react";
import { coverLettersApi, integrationsApi, resumesApi } from "@/lib/api";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface DriveImportResult {
  resume_id?: string;
  name: string;
  file_size_bytes?: number;
}

interface DriveFile {
  id: string;
  name: string;
  mime_type: string;
  size: number | null;
  modified_at: string | null;
  importable: boolean;
}

interface DriveExportResult {
  file_id?: string;
  name: string;
  web_view_link?: string;
}

interface GoogleDriveModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function GoogleDriveModal({
  open,
  onOpenChange,
  onSuccess,
}: GoogleDriveModalProps) {
  const [activeTab, setActiveTab] = useState<"import" | "export">("import");
  
  // Import state: files are chosen from the list Google lets Applivo see (drive.file scope), never typed as raw ids
  const [files, setFiles] = useState<DriveFile[] | null>(null);
  const [filesError, setFilesError] = useState<string | null>(null);
  const [fileId, setFileId] = useState("");
  const [customName, setCustomName] = useState("");
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState<DriveImportResult | null>(null);

  // Export state
  const [exportDocType, setExportDocType] = useState<"resume" | "cover_letter">("resume");
  const [exportDocId, setExportDocId] = useState("");
  const [docs, setDocs] = useState<{ id: string; label: string }[]>([]);

  useEffect(() => {
    if (!open) return;
    integrationsApi
      .driveFiles()
      .then((r) => setFiles(r.data.files))
      .catch((err: unknown) => {
        const d = (err as { response?: { data?: { detail?: unknown } } })?.response?.data?.detail;
        setFilesError(typeof d === "string" ? d : (d as { message?: string } | undefined)?.message || "Could not list Drive files.");
      });
  }, [open]);

  useEffect(() => {
    if (!open) return;
    setExportDocId("");
    const req = exportDocType === "resume" ? resumesApi.list() : coverLettersApi.list();
    req
      .then((r) => {
        const rows = (Array.isArray(r.data) ? r.data : r.data?.items ?? r.data?.resumes ?? r.data?.cover_letters ?? []) as Record<string, unknown>[];
        setDocs(rows.map((d) => ({ id: String(d.id), label: String(d.name ?? d.title ?? d.target_company ?? d.id) })));
      })
      .catch(() => setDocs([]));
  }, [open, exportDocType]);
  const [exporting, setExporting] = useState(false);
  const [exportResult, setExportResult] = useState<DriveExportResult | null>(null);

  const handleImport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fileId.trim()) {
      toast.error("Please provide a Google Drive File ID.");
      return;
    }

    setImporting(true);
    setImportResult(null);
    try {
      const resp = await integrationsApi.driveImport({
        file_id: fileId.trim(),
        name: customName.trim() || undefined,
      });
      setImportResult(resp.data?.imported_resume ?? null);
      toast.success("File successfully imported into your Applivo resume library!");
      onSuccess?.();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ||
        "Failed to import file from Google Drive.";
      toast.error(msg);
    } finally {
      setImporting(false);
    }
  };

  const handleExport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!exportDocId.trim()) {
      toast.error("Please provide the ID of the document to export.");
      return;
    }

    setExporting(true);
    setExportResult(null);
    try {
      const resp = await integrationsApi.driveExport({
        doc_type: exportDocType,
        doc_id: exportDocId.trim(),
      });
      setExportResult(resp.data?.exported_file ?? null);
      toast.success("Document exported to Google Drive!");
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ||
        "Failed to export document to Google Drive.";
      toast.error(msg);
    } finally {
      setExporting(false);
    }
  };

  return (
    <ConnectionDialog
      open={open}
      onOpenChange={onOpenChange}
      logo="/logos/google-drive.png"
      title="Google Drive"
      description="Import a resume from your Drive, or save a document to it."
      size="md"
    >

        <Tabs
          value={activeTab}
          onValueChange={(v) => setActiveTab(v as "import" | "export")}
          className="w-full"
        >
          <TabsList className="grid h-10 w-full grid-cols-2 rounded-lg border border-[var(--app-border-strong)] bg-[var(--app-nested)] p-1">
            <TabsTrigger
              value="import"
              className="rounded-md text-[13px] text-[var(--app-text-dim)] data-[state=active]:bg-[var(--app-text)] data-[state=active]:text-[var(--app-card)]"
            >
              <FileDown className="w-3.5 h-3.5 mr-1.5" />
              Import a resume
            </TabsTrigger>
            <TabsTrigger
              value="export"
              className="rounded-md text-[13px] text-[var(--app-text-dim)] data-[state=active]:bg-[var(--app-text)] data-[state=active]:text-[var(--app-card)]"
            >
              <FileUp className="w-3.5 h-3.5 mr-1.5" />
              Save to Drive
            </TabsTrigger>
          </TabsList>

          {/* TAB 1: IMPORT */}
          <TabsContent value="import" className="space-y-4 pt-3">
            <form onSubmit={handleImport} className="space-y-3.5">
              <div className="space-y-1.5">
                <p className={label}>
                  Choose a file <span className="text-[var(--app-text-dim)]">*</span>
                </p>
                {filesError ? (
                  <p className={hint}>{filesError}</p>
                ) : files === null ? (
                  <p className={hint}>Loading files…</p>
                ) : files.length === 0 ? (
                  <p className={hint}>
                    No files available yet. With the narrow Drive permission Applivo can only see files it created (for example earlier exports) or that you open with Applivo. Export a document first, or upload your resume directly under Resumes.
                  </p>
                ) : (
                  <div className={cn(box, "max-h-44 overflow-y-auto")}>
                    {files.map((f) => (
                      <label key={f.id} className={cn(row, "flex items-center gap-2.5", f.importable ? "cursor-pointer" : "opacity-50")}>
                        <input type="radio" name="drive-file" className="accent-[var(--app-text)]" disabled={!f.importable} checked={fileId === f.id} onChange={() => setFileId(f.id)} />
                        <span className="truncate">{f.name}</span>
                        {!f.importable && <span className="text-[12px]">(over 10 MB)</span>}
                      </label>
                    ))}
                  </div>
                )}
                <p className={hint}>PDF files and Google Docs, up to 5 pages.</p>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="drive-custom-name" className={cn(label, "block")}>
                  Name in Applivo (optional)
                </label>
                <input
                  id="drive-custom-name"
                  placeholder="e.g. Senior Software Engineer 2026"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  className={field}
                />
              </div>

              <p className={hint}>Applivo can only see files it created or that you opened with it, never the rest of your Drive.</p>

              {importResult && (
                <div className={cn(box, "flex items-center gap-2.5 p-3 text-[13px]")}>
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-[var(--app-text-dim)]" />
                  <div>
                    <span className="font-medium">{importResult.name}</span>
                    <span className="block text-[12px] text-[var(--app-text-dim)]">
                      Imported as active resume ({Math.round((importResult.file_size_bytes || 0) / 1024)} KB)
                    </span>
                  </div>
                </div>
              )}

              <PrimaryButton type="submit" busy={importing} disabled={!fileId.trim()} className="w-full">{importing ? "Importing…" : "Import selected file"}</PrimaryButton>
            </form>
          </TabsContent>

          {/* TAB 2: EXPORT */}
          <TabsContent value="export" className="space-y-4 pt-3">
            <form onSubmit={handleExport} className="space-y-3.5">
              <div className="space-y-1.5">
                <p className={label}>What to save</p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setExportDocType("resume")}
                    className={cn(choice(exportDocType === "resume"), "p-3 text-left")}
                  >
                    <FileText className="mb-1.5 h-4 w-4" />
                    <span className="font-medium block">Resume</span>
                    <span className="text-[12px] text-[var(--app-text-dim)]">As a PDF</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setExportDocType("cover_letter")}
                    className={cn(choice(exportDocType === "cover_letter"), "p-3 text-left")}
                  >
                    <FileText className="mb-1.5 h-4 w-4" />
                    <span className="font-medium block">Cover letter</span>
                    <span className="text-[12px] text-[var(--app-text-dim)]">As a PDF</span>
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="export-doc-id" className={cn(label, "block")}>
                  Document <span className="text-[var(--app-text-dim)]">*</span>
                </label>
                <select
                  id="export-doc-id"
                  value={exportDocId}
                  onChange={(e) => setExportDocId(e.target.value)}
                  className={field}
                  required
                >
                  <option value="">{docs.length ? "Select a document" : "No documents found"}</option>
                  {docs.map((d) => (
                    <option key={d.id} value={d.id}>{d.label}</option>
                  ))}
                </select>
              </div>

              {exportResult && (
                <div className={cn(box, "flex items-center justify-between gap-2.5 p-3 text-[13px]")}>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-[var(--app-text-dim)]" />
                    <div>
                      <span className="font-medium">{exportResult.name}</span>
                      <span className="block text-[12px] text-[var(--app-text-dim)]">Successfully created in your Drive</span>
                    </div>
                  </div>
                  {exportResult.web_view_link && (
                    <a
                      href={exportResult.web_view_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 shrink-0 text-[13px] underline"
                    >
                      <span>Open</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              )}

              <PrimaryButton type="submit" busy={exporting} disabled={!exportDocId.trim()} className="w-full">{exporting ? "Saving…" : "Save to Google Drive"}</PrimaryButton>
            </form>
          </TabsContent>
        </Tabs>
    </ConnectionDialog>
  );
}
