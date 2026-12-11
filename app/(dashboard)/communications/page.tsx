"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { commsApi, type CommCategory } from "@/lib/api";

const LABELS: Record<CommCategory, { title: string; desc: string }> = {
  service_notice: { title: "Service notices", desc: "Maintenance, outages and important changes to Applivo." },
  announcement: { title: "Product announcements", desc: "New features and major updates." },
  newsletter: { title: "Newsletter", desc: "Occasional career tips and product news." },
  promo: { title: "Offers & promotions", desc: "Discounts and plan offers." },
};
const ORDER: CommCategory[] = ["service_notice", "announcement", "newsletter", "promo"];

type Prefs = Record<CommCategory, { email: boolean; telegram: boolean }>;

export default function CommunicationsPage() {
  const [prefs, setPrefs] = useState<Prefs | null>(null);
  const [tgLinked, setTgLinked] = useState(false);
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const r = await commsApi.getPreferences();
      setPrefs(r.data.preferences);
      setTgLinked(r.data.telegram_linked);
      setNote(r.data.note);
    } catch {
      setError("We could not load your preferences. Please try again.");
    }
  }, []);
  useEffect(() => { void load(); }, [load]);

  const toggle = async (cat: CommCategory, channel: "email" | "telegram", value: boolean) => {
    if (!prefs) return;
    const key = `${cat}:${channel}`;
    setSaving(key);
    const before = prefs;
    setPrefs({ ...prefs, [cat]: { ...prefs[cat], [channel]: value } });
    try {
      await commsApi.updatePreferences({ [cat]: { [channel]: value } });
    } catch {
      setPrefs(before);
      toast.error("Could not save that change.");
    } finally {
      setSaving(null);
    }
  };

  return (
    <div className="dash-page w-full min-w-0">
      <h1 className="text-[18px] font-semibold text-white">Email &amp; Telegram preferences</h1>
      <p className="text-[12px] text-zinc-400 mt-1">Marketing messages are off until you opt in. {note}</p>
      {error && <p className="mt-4 text-[13px] text-red-400">{error}</p>}
      {!prefs && !error && <Loader2 className="w-4 h-4 animate-spin text-zinc-400 mt-6" />}
      {prefs && (
        <div className="mt-5 rounded-xl border border-[var(--app-border-strong)] bg-[var(--app-card)] divide-y divide-[var(--app-border-strong)]">
          {ORDER.map((cat) => (
            <div key={cat} className="p-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-[13px] font-medium text-white">{LABELS[cat].title}</p>
                <p className="text-[12px] text-zinc-400">{LABELS[cat].desc}</p>
              </div>
              <div className="flex items-center gap-4 shrink-0">
                {(["email", "telegram"] as const).map((ch) => (
                  <label key={ch} className={`flex items-center gap-1.5 text-[12px] ${ch === "telegram" && !tgLinked ? "text-zinc-600" : "text-zinc-300"}`}>
                    <input
                      type="checkbox"
                      checked={prefs[cat][ch]}
                      disabled={saving === `${cat}:${ch}` || (ch === "telegram" && !tgLinked)}
                      onChange={(e) => void toggle(cat, ch, e.target.checked)}
                    />
                    {ch === "email" ? "Email" : "Telegram"}
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
      {prefs && !tgLinked && <p className="mt-3 text-[12px] text-zinc-500">Link Telegram under Connections to enable Telegram delivery.</p>}
    </div>
  );
}
