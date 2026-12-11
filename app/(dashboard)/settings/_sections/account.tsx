"use client";

import { useState } from "react";
import { LogOut } from "lucide-react";
import { SettingCard, SettingRow } from "@/components/settings/card";
import { ConfirmDialog, SaveHint, Unavailable, buttonCls, inputCls, primaryBtnCls, useSaver } from "@/components/settings/controls";
import { profileApi } from "@/lib/api";
import { useAuth } from "@/lib/auth";

function when(iso?: string | null) {
  if (!iso) return "—";
  const d = new Date(iso);
  return isNaN(d.getTime()) ? "—" : d.toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" });
}

export function AccountSection() {
  const { user, logout, refreshUser } = useAuth();
  const [name, setName] = useState<string | null>(null);   // null = untouched
  const [confirmOut, setConfirmOut] = useState(false);
  const saver = useSaver();

  const current = user?.full_name ?? "";
  const value = name ?? current;
  const trimmed = value.trim();
  const problem = trimmed.length === 0 ? "Name can't be empty." : trimmed.length > 255 ? "Name must be 255 characters or fewer." : null;
  const dirty = name !== null && trimmed !== current;

  const save = async () => {
    if (problem || !dirty) return;
    const ok = await saver.run(async () => { await profileApi.update({ full_name: trimmed }); await refreshUser(); return true; });
    if (ok) setName(null);
  };

  return (
    <div>
      <SettingCard anchor="account-name" title="Profile" description="How your name appears in Applivo and on the applications it fills in for you.">
        <SettingRow label="Display name" description="Saved to your account.">
          <div className="flex w-full flex-col items-stretch gap-1.5 sm:items-end">
            <form className="flex items-center gap-2" onSubmit={(e) => { e.preventDefault(); void save(); }}>
              <input aria-label="Display name" aria-invalid={!!problem} value={value} onChange={(e) => setName(e.target.value)} className={inputCls} maxLength={300} />
              <button type="submit" className={primaryBtnCls} disabled={!dirty || !!problem || saver.busy}>Save</button>
            </form>
            {problem ? <span role="alert" className="text-[12px] text-[var(--status-danger,#f87171)]">{problem}</span> : <SaveHint state={saver.state} error={saver.error} />}
          </div>
        </SettingRow>
        <SettingRow anchor="account-email" label="Email address" description="Used to sign in and, by default, for notifications. Changing the email address isn't available in the app.">
          <span className="text-[13px] text-zinc-200 break-all">{user?.email ?? "—"}</span>
        </SettingRow>
        <SettingRow label="Member since"><span className="text-[13px] text-zinc-200">{when(user?.created_at)}</span></SettingRow>
        <SettingRow label="Last sign-in"><span className="text-[13px] text-zinc-200">{when(user?.last_login_at)}</span></SettingRow>
      </SettingCard>

      <SettingCard anchor="account-signout" title="Sign out" description="Ends the session in this browser. To end sessions on other devices, use Privacy & Security.">
        <button type="button" onClick={() => setConfirmOut(true)} className={buttonCls}><LogOut className="h-3.5 w-3.5" /> Sign out</button>
      </SettingCard>

      <SettingCard anchor="account-delete" title="Delete account" description="Permanently removing your account and data.">
        <Unavailable title="Account deletion">
          There is no self-service deletion flow yet, so Applivo doesn&apos;t offer a button that would only pretend to delete. You can download a copy of your data from Data &amp; Export.
        </Unavailable>
      </SettingCard>

      <ConfirmDialog open={confirmOut} onOpenChange={setConfirmOut} title="Sign out of Applivo?" description="You'll need to sign in again to use Applivo in this browser." confirmLabel="Sign out" onConfirm={() => logout()} />
    </div>
  );
}
