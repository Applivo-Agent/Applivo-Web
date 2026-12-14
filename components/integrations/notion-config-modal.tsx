"use client";

import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { integrationsApi, type NotionMappingView } from "@/lib/api";
import { getErrorMessage } from "@/lib/utils";
import { toast } from "sonner";
import { Loader2, RefreshCw } from "lucide-react";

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

  const disconnect = async () => {
    try {
      await integrationsApi.disconnect("notion");
      toast.success(`${itemName} disconnected`);
      onOpenChange(false);
      onSuccess?.();
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to disconnect."));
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
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[460px] max-h-[90vh] overflow-y-auto bg-[var(--sx-bg-121215)] border border-[var(--app-border-strong)] text-white p-6 shadow-2xl">
        <DialogHeader className="space-y-1.5">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[var(--app-nested)] border border-[var(--app-border-strong)] flex items-center justify-center p-1.5 shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logos/notion.svg" alt={itemName} className="w-full h-full object-contain" />
            </div>
            <div>
              <DialogTitle className="text-base font-semibold text-white">
                {itemName} Configuration
              </DialogTitle>
              <DialogDescription className="text-xs text-zinc-400">
                Choose a database and where each detail goes. Changes then sync on their own.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-5 h-5 animate-spin text-zinc-400" />
          </div>
        ) : (
          <div className="space-y-5">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-xs text-zinc-300">Database</Label>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  aria-label="Reload databases"
                  onClick={() => void load()}
                  className="h-7 px-2 text-xs text-zinc-400 hover:text-white"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </Button>
              </div>
              <div className="max-h-40 overflow-y-auto border border-[var(--app-border-strong)] rounded-lg bg-[var(--app-nested)]">
                {databases.length === 0 ? (
                  <p className="p-3 text-xs text-zinc-400">
                    No databases are shared with Applivo yet. In Notion, open the database, choose ••• → Connections, add your
                    Applivo connection, then reload.
                  </p>
                ) : (
                  databases.map((database) => (
                    <label
                      key={database.id}
                      className="flex items-center gap-2 p-2 text-xs text-zinc-300 hover:text-white hover:bg-white/[0.02] cursor-pointer border-b border-[var(--app-border-strong)] last:border-0"
                    >
                      <input
                        type="radio"
                        name="notion-db"
                        checked={selectedDb === database.id}
                        onChange={() => void chooseDatabase(database)}
                        className="accent-white"
                      />
                      <span className="truncate">{database.title || database.id}</span>
                    </label>
                  ))
                )}
              </div>
            </div>

            {view && (
              <div className="space-y-2">
                <Label className="text-xs text-zinc-300">Field mapping</Label>
                <div className="space-y-2 border border-[var(--app-border-strong)] rounded-lg p-3 bg-[var(--app-nested)]">
                  {view.fields.map((field) => (
                    <label key={field.key} className="grid grid-cols-[130px_1fr] items-center gap-2 text-xs text-zinc-300">
                      <span>{field.label}</span>
                      <select
                        value={mapping[field.key] ?? ""}
                        disabled={field.kind === "title"}
                        onChange={(e) => setMapping({ ...mapping, [field.key]: e.target.value })}
                        className="h-8 min-w-0 rounded-md border border-[var(--app-border-strong)] bg-[var(--app-card)] px-2 text-xs text-white disabled:opacity-60"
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
                <p className="text-[11px] text-zinc-500">
                  Applivo only writes the columns mapped here. The job ID column is how it finds a row again.
                </p>
                <Button
                  type="button"
                  onClick={saveMapping}
                  disabled={saving}
                  className="h-8 text-xs bg-white text-black hover:bg-zinc-200 font-semibold"
                >
                  {saving && <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />}
                  Save mapping
                </Button>
              </div>
            )}

            <div className="space-y-2 pt-3 border-t border-[var(--app-border-strong)]">
              <Button
                type="button"
                onClick={syncNow}
                disabled={syncing || !view}
                className="h-8 text-xs border border-[var(--app-border-strong)] bg-transparent text-zinc-300 hover:bg-white/[0.04] hover:text-white"
              >
                {syncing && <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />}
                {syncing ? "Syncing..." : "Sync now"}
              </Button>
              {syncResult && <p className="text-xs text-zinc-400">{syncResult}</p>}
              {!syncResult && view?.last_sync_error && (
                <p className="text-xs text-red-300">Last automatic sync failed: {view.last_sync_error}</p>
              )}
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
        )}
      </DialogContent>
    </Dialog>
  );
}
