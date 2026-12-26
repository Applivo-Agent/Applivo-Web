"use client";

import { Trash2 } from "lucide-react";
import { toast } from "sonner";

type Row = { name?: string; title?: string; issuer?: string | null; date?: string | null; description?: string | null } | string;
type Kind = "certifications" | "awards" | "publications";
const LABEL: Record<Kind, string> = { certifications: "Certificates", awards: "Awards", publications: "Publications" };

const name = (r: Row) => (typeof r === "string" ? r : r.name || r.title || "");
const note = (r: Row) => (typeof r === "string" ? "" : [r.issuer, r.date && !name(r).includes(r.date) ? r.date : null, r.description].filter(Boolean).join(" · "));

/** What a resume lists besides jobs, degrees and projects. Applivo uses it when it answers form questions; the user can remove what is wrong. */
export function CredentialsSection({ profile, onUpdate, isUpdating }: {
  profile: Partial<Record<Kind, Row[] | null>> | null | undefined;
  onUpdate: (data: Record<string, unknown>) => Promise<unknown>;
  isUpdating: boolean;
}) {
  const kinds = (Object.keys(LABEL) as Kind[]).filter((k) => (profile?.[k] ?? []).some((r) => name(r)));
  if (!kinds.length) return null;

  const remove = async (kind: Kind, index: number) => {
    try {
      await onUpdate({ [kind]: (profile?.[kind] ?? []).filter((_, i) => i !== index) });
      toast.success("Removed");
    } catch {
      toast.error("Could not remove it.");
    }
  };

  return (
    <section className="mt-6 overflow-hidden rounded-xl border border-[var(--app-border)] bg-[var(--app-card)]">
      <div className="border-b border-[var(--app-border)] bg-[var(--app-nested)]/40 px-5 py-3.5">
        <h3 className="text-[14px] font-semibold text-[var(--app-text)] tracking-tight">Certificates, awards and publications</h3>
        <p className="text-[12px] text-[var(--app-text-dim)] mt-0.5">Read from your resume and used in answers to application questions.</p>
      </div>
      {kinds.map((kind) => (
        <div key={kind} className="border-b border-dashed border-[var(--app-border)] px-5 py-4 last:border-b-0">
          <h4 className="text-[12px] font-medium text-[var(--app-text-dim)] mb-2">{LABEL[kind]}</h4>
          <ul className="space-y-2">
            {(profile?.[kind] ?? []).map((r, i) => name(r) && (
              <li key={i} className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[13px] text-[var(--app-text)]">{name(r)}</p>
                  {note(r) && <p className="text-[12px] text-[var(--app-text-dim)]">{note(r)}</p>}
                </div>
                <button type="button" disabled={isUpdating} onClick={() => remove(kind, i)} aria-label={`Remove ${name(r)}`} className="shrink-0 p-1 text-[var(--app-text-dim)] hover:text-[var(--app-text)]">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
