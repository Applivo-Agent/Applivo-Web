"use client";

import React, { useEffect, useState } from "react";
import { ConnectionDialog, Loading, PrimaryButton, QuietButton, box, field as fieldStyle, hint, label, row } from "@/components/integrations/connection-dialog";
import { integrationsApi, type NotionMappingView } from "@/lib/api";
import { cn, getErrorMessage } from "@/lib/utils";
import { toast } from "sonner";
import { RefreshCw } from "lucide-react";

interface NotionDatabase {
  id: string;
  title?: string;
}

interface NotionConfigModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  itemName: string;
  onSuccess?: () => void;
}

export function NotionConfigModal({
  open,
  onOpenChange,
  itemName,
  onSuccess,
}: NotionConfigModalProps) {
  const [loading, setLoading] = useState(false);
  const [databases, setDatabases] = useState<NotionDatabase[]>([]);
  const [selectedDb, setSelectedDb] = useState<string | null>(null);
  const [view, setView] = useState<NotionMappingView | null>(null);
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState<string | null>(null);

  useEffect(() => {
    if (open) void load();
  }, [open]);

  const loadMapping = async () => {
    try {
      const resp = await integrationsApi.notionGetMapping();
      setView(resp.data);
      setMapping(resp.data.mapping);
    } catch (err) {
      setView(null);
      toast.error(getErrorMessage(err, "Could not read the database columns."));
    }
  };

  const load = async () => {
    setLoading(true);
    try {
      const resp = await integrationsApi.notionListDatabases();
      const dbs = (resp.data?.databases as unknown as NotionDatabase[]) || [];
      const saved = resp.data?.selected_database_id;
      setDatabases(dbs);
      if (saved && dbs.some((d) => d.id === saved)) {
        setSelectedDb(saved);
        await loadMapping();
      } else {
        setSelectedDb(null);
        setView(null);
      }
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to load Notion databases."));
    } finally {
      setLoading(false);
    }
  };

  const chooseDatabase = async (database: NotionDatabase) => {
    setSelectedDb(database.id);
    setView(null);
    setSyncResult(null);
    try {
      await integrationsApi.notionSelectDatabase({ database_id: database.id, database_title: database.title || "Notion Database" });
      await loadMapping();
      onSuccess?.();
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to save selection."));
    }
  };

  const saveMapping = async () => {
    setSaving(true);
    try {
      await integrationsApi.notionSaveMapping(mapping);
      toast.success("Field mapping saved");
      await loadMapping();
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to save the mapping."));
    } finally {
      setSaving(false);
    }
  };

  const syncNow = async () => {
    setSyncing(true);
    setSyncResult(null);
    try {
      const { data } = await integrationsApi.notionSync();
      setSyncResult(
        `Synced ${data.synced} ${data.synced === 1 ? "row" : "rows"}${data.errors ? `, ${data.errors} failed. ${data.error ?? ""}` : "."}`
      );
      await loadMapping();
      onSuccess?.();
    } catch (err) {
      toast.error(getErrorMessage(err, "Sync failed."));
    } finally {
      setSyncing(false);
    }
  };

  // Existing columns that can hold the field, plus the one Applivo would add if it is not there yet.
  const options = (field: NotionMappingView["fields"][number]) => {
    const columns = view?.columns ?? [];
    const found = columns.filter((c) => field.compatible.includes(c.type)).map((c) => ({ value: c.name, label: c.name }));
    const taken = new Set(columns.map((c) => c.name));
    const creatable = [field.default, mapping[field.key]].filter((name) => name && !taken.has(name));
    for (const name of new Set(creatable)) found.push({ value: name, label: `Add column “${name}”` });
    if (!field.required) found.unshift({ value: "", label: "Don’t sync" });
    return found;
  };

  return (
    <ConnectionDialog
      open={open}
      onOpenChange={onOpenChange}
      logo="/logos/notion.svg"
      title={itemName}
      description="Choose a database and where each detail goes. Changes then sync on their own."
      size="md"
    >

        {loading ? (
          <Loading />
        ) : (
          <div className="space-y-5">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className={label}>Database</p>
                <QuietButton
                  aria-label="Reload databases"
                  onClick={() => void load()}
                  className="h-8 px-2.5">
                  <RefreshCw className="w-3.5 h-3.5" />
                </QuietButton>
              </div>
              <div className={cn(box, "max-h-40 overflow-y-auto")}>
                {databases.length === 0 ? (
                  <p className={cn(hint, "p-3")}>
                    No databases are shared with Applivo yet. In Notion, open the database, choose ••• → Connections, add your
                    Applivo connection, then reload.
                  </p>
                ) : (
                  databases.map((database) => (
                    <label
                      key={database.id}
                      className={cn(row, "flex cursor-pointer items-center gap-2.5")}
                    >
                      <input
                        type="radio"
                        name="notion-db"
                        checked={selectedDb === database.id}
                        onChange={() => void chooseDatabase(database)}
                        className="accent-[var(--app-text)]"
                      />
                      <span className="truncate">{database.title || database.id}</span>
                    </label>
                  ))
                )}
              </div>
            </div>

            {view && (
              <div className="space-y-2">
                <p className={label}>Field mapping</p>
                <div className={cn(box, "space-y-2 p-3")}>
                  {view.fields.map((field) => (
                    <label key={field.key} className="grid grid-cols-[130px_1fr] items-center gap-2 text-[13px] text-[var(--app-text)]">
                      <span>{field.label}</span>
                      <select
                        value={mapping[field.key] ?? ""}
                        disabled={field.kind === "title"}
                        onChange={(e) => setMapping({ ...mapping, [field.key]: e.target.value })}
                        className={cn(fieldStyle, "bg-[var(--app-card)]")}
                      >
                        {options(field).map((o) => (
                          <option key={o.value} value={o.value}>
                            {o.label}
                          </option>
                        ))}
                      </select>
                    </label>
                  ))}
                </div>
                <p className={hint}>
                  Applivo only writes the columns mapped here. The job ID column is how it finds a row again.
                </p>
                <PrimaryButton onClick={saveMapping} busy={saving}>Save mapping</PrimaryButton>
              </div>
            )}

            <div className="space-y-2 pt-3 border-t border-[var(--app-border-strong)]">
              <QuietButton onClick={syncNow} busy={syncing} disabled={!view}>Sync now</QuietButton>
              {syncResult && <p className={hint}>{syncResult}</p>}
              {!syncResult && view?.last_sync_error && (
                <p className="text-xs text-[var(--app-text)]">Last automatic sync failed: {view.last_sync_error}</p>
              )}
            </div>

          </div>
        )}
    </ConnectionDialog>
  );
}
