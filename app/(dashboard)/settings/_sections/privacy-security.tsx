"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Monitor, Smartphone } from "lucide-react";
import { toast } from "sonner";
import { SettingCard, SettingRow } from "@/components/settings/card";
import { ConfirmDialog, Note, SaveHint, Unavailable, buttonCls, errorMessage, inputCls, primaryBtnCls, useSaver } from "@/components/settings/controls";
import { api, authApi } from "@/lib/api";
import { cn } from "@/lib/utils";

interface Session {
  id: string; device_name: string | null; device_type: string | null; browser: string | null; os: string | null;
  ip_address: string | null; location: string | null; is_current: boolean; is_active: boolean; last_used_at: string | null;
}

function PasswordForm() {
  const [cur, setCur] = useState(""); const [next, setNext] = useState(""); const [again, setAgain] = useState("");
  const [touched, setTouched] = useState(false);
  const saver = useSaver();
  const problems: string[] = [];
  if (!cur) problems.push("Enter your current password.");
  if (next.length < 8) problems.push("The new password needs at least 8 characters.");
  if (next && next === cur) problems.push("The new password must be different from the current one.");
  if (again !== next) problems.push("The two new passwords don't match.");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setTouched(true);
    if (problems.length) return;
    const ok = await saver.run(() => authApi.changePassword({ current_password: cur, new_password: next }).then(() => true));
    if (ok) { setCur(""); setNext(""); setAgain(""); setTouched(false); toast.success("Password updated"); }
  };

  return (
    <form onSubmit={submit} className="flex w-full max-w-[360px] flex-col gap-2.5" noValidate>
      <label className="text-[12px] text-zinc-400">Current password<input type="password" autoComplete="current-password" value={cur} onChange={(e) => setCur(e.target.value)} className={cn(inputCls, "mt-1 block max-w-none")} /></label>
      <label className="text-[12px] text-zinc-400">New password<input type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} className={cn(inputCls, "mt-1 block max-w-none")} /></label>
      <label className="text-[12px] text-zinc-400">Repeat new password<input type="password" autoComplete="new-password" value={again} onChange={(e) => setAgain(e.target.value)} className={cn(inputCls, "mt-1 block max-w-none")} /></label>
      {touched && problems.length > 0 && <ul role="alert" className="space-y-0.5 text-[12px] text-[var(--status-danger,#f87171)]">{problems.map((p) => <li key={p}>{p}</li>)}</ul>}
      <div className="flex items-center gap-3"><button type="submit" disabled={saver.busy} className={primaryBtnCls}>{saver.busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Update password</button><SaveHint state={saver.state} error={saver.error} /></div>
    </form>
  );
}

function Sessions() {
  const qc = useQueryClient();
  const [confirmAll, setConfirmAll] = useState(false);
  const { data, isLoading, isError, refetch } = useQuery<Session[]>({ queryKey: ["security-sessions"], queryFn: () => api.get("/auth/sessions").then((r) => r.data) });
  const revoke = useMutation({
    mutationFn: (id: string) => api.delete(`/auth/sessions/${id}`),
    onSuccess: () => { toast.success("Session ended"); void qc.invalidateQueries({ queryKey: ["security-sessions"] }); },
    onError: (e) => toast.error(errorMessage(e, "Could not end that session")),
  });
  const revokeAll = useMutation({
    mutationFn: () => api.delete("/auth/sessions"),
    onSuccess: () => { toast.success("Signed out of your other sessions"); setConfirmAll(false); void qc.invalidateQueries({ queryKey: ["security-sessions"] }); },
    onError: (e) => toast.error(errorMessage(e, "Could not sign out other sessions")),
  });
  const sessions = (data ?? []).filter((s) => s.is_active);

  if (isLoading) return <div className="h-24 animate-pulse rounded-lg bg-white/[0.04]" />;
  if (isError) return <Note tone="warn">Could not load your sessions. <button type="button" className="underline" onClick={() => void refetch()}>Try again</button></Note>;
  return (
    <div>
      <ul className="divide-y divide-[var(--app-border)]">
        {sessions.length === 0 && <li className="py-3 text-[13px] text-zinc-400">No active sessions.</li>}
        {sessions.map((s) => {
          const Icon = s.device_type === "mobile" ? Smartphone : Monitor;
          return (
            <li key={s.id} className="flex items-center gap-3 py-3">
              <Icon className="h-4 w-4 shrink-0 text-zinc-400" aria-hidden />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] text-white">{[s.browser, s.os].filter(Boolean).join(" on ") || s.device_name || "Unknown device"}{s.is_current && <span className="ml-2 rounded bg-white/[0.08] px-1.5 py-0.5 text-[10.5px] text-zinc-200">This session</span>}</p>
                <p className="truncate text-[12px] text-zinc-400">{[s.location, s.ip_address].filter(Boolean).join(" · ") || "Location unknown"}{s.last_used_at ? ` · last used ${new Date(s.last_used_at).toLocaleString()}` : ""}</p>
              </div>
              {!s.is_current && <button type="button" className={buttonCls} disabled={revoke.isPending} onClick={() => revoke.mutate(s.id)}>End</button>}
            </li>
          );
        })}
      </ul>
      {sessions.filter((s) => !s.is_current).length > 0 && <div className="pt-3"><button type="button" className={buttonCls} onClick={() => setConfirmAll(true)}>Sign out of all other sessions</button></div>}
      <ConfirmDialog open={confirmAll} onOpenChange={setConfirmAll} busy={revokeAll.isPending} destructive title="Sign out of all other sessions?" description="Every other browser and device will be signed out. This session stays signed in." confirmLabel="Sign out others" onConfirm={() => revokeAll.mutate()} />
    </div>
  );
}

export function PrivacySecuritySection() {
  return (
    <div>
      <SettingCard anchor="password" title="Password" description="Use a password you don't use anywhere else. Changing it here does not sign out your other sessions; end them below if you want that.">
        <PasswordForm />
      </SettingCard>
      <SettingCard anchor="sessions" title="Active sessions" description="Browsers and devices currently signed in to your account.">
        <Sessions />
      </SettingCard>
      <SettingCard anchor="privacy-data" title="What Applivo stores" description="So you know what's behind your account.">
        <div className="space-y-2 text-[13px] leading-relaxed text-zinc-300">
          <p>Your profile, resumes, saved answers, jobs and applications are stored under your account and are only readable by you. You can download a copy from Data &amp; Export.</p>
          <p>Passwords are stored hashed. Access tokens and session cookies are never shown in the app or included in your data download.</p>
        </div>
      </SettingCard>
      <SettingCard anchor="privacy-extension" title="Browser extension permissions" description="What the Chrome extension can access.">
        <div className="space-y-2 text-[13px] leading-relaxed text-zinc-300">
          <p>It only runs on the supported job sites (Internshala, LinkedIn, Indeed, Naukri, Wellfound, Greenhouse, Lever, Workday) and on Applivo. On those pages it reads the job you&apos;re viewing and your saved profile to fill a form. It never reads your passwords for those sites.</p>
          <p>Turn the assistant or individual sites off in Browser Extension settings, or disconnect it to revoke its access.</p>
        </div>
      </SettingCard>
      <SettingCard anchor="privacy-policy" title="Privacy policy &amp; terms" description="The documents that govern your data.">
        <Unavailable title="Published policy">Applivo has no privacy policy or terms page published yet, so there is no link to show. Nothing here replaces one.</Unavailable>
      </SettingCard>
    </div>
  );
}
