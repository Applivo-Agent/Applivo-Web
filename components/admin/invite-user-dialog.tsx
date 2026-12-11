"use client";
import { useState } from "react";
import { Loader2, UserPlus, X } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { getErrorMessage } from "@/lib/utils";

export function InviteUserButton({ onInvited }: { onInvited?: () => void }) {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { data } = await api.post("/admin/users", { email: email.trim(), full_name: name.trim() });
      if (data.email_sent) toast.success(`Invitation sent to ${data.email}`);
      else toast.warning("User created, but the invitation email could not be sent.");
      setOpen(false);
      setEmail("");
      setName("");
      onInvited?.();
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not invite user"));
    } finally {
      setBusy(false);
    }
  };

  const input =
    "w-full h-8 rounded-md bg-[var(--app-nested,#18181b)] border border-[var(--app-border-strong,rgba(255,255,255,0.08))] px-3 text-[13px] text-white outline-none focus:border-zinc-500 placeholder:text-zinc-500 transition-colors";

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md bg-white text-black text-[12px] font-medium hover:bg-zinc-200 transition-colors"
      >
        <UserPlus className="h-3.5 w-3.5" />
        <span>Invite user</span>
      </button>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm px-4" role="dialog" aria-modal="true">
          <form onSubmit={submit} className="w-full max-w-sm rounded-lg border border-[var(--app-border-strong,rgba(255,255,255,0.08))] bg-[var(--app-card)] p-4 space-y-3 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-[13.5px] font-semibold text-white tracking-tight">Invite user</h2>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="h-8 w-8 flex items-center justify-center rounded-md text-zinc-400 hover:text-white transition-colors">
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <p className="text-[12px] text-zinc-400">They receive a link (valid 72 hours) to set their own password.</p>
            <div className="space-y-2">
              <input className={input} placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} required />
              <input className={input} type="email" placeholder="Email address" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <button disabled={busy} className="w-full h-8 flex items-center justify-center gap-1.5 rounded-md bg-white text-black text-[12px] font-medium hover:bg-zinc-200 transition-colors disabled:opacity-60">
              {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>Send invitation</span>
            </button>
          </form>
        </div>
      )}
    </>
  );
}
