"use client";

import React, { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, Shield, ArrowRight, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth";
import { authApi } from "@/lib/api";
import { cn, getErrorMessage } from "@/lib/utils";

function AdminLoginForm() {
  const { login, verifyLoginOtp, logout } = useAuth();
  const router = useRouter();
  const denied = useSearchParams().get("denied") === "1";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"login" | "verify">("login");
  const [loading, setLoading] = useState(false);

  const submitCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    try {
      await login(email.trim(), password);
      toast.success("Verification OTP dispatched to your registered email.");
      setStep("verify");
    } catch (err) {
      toast.error(getErrorMessage(err, "Authentication failed."));
    } finally {
      setLoading(false);
    }
  };

  const submitOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading || otp.length < 6) return;
    setLoading(true);
    try {
      await verifyLoginOtp(email.trim(), otp);
      const me = (await authApi.me()).data;
      if (!me.is_superuser) {
        await logout();
        toast.error("This account does not have administrator authorization.");
        setStep("login");
        setOtp("");
        return;
      }
      router.replace("/admin");
    } catch (err) {
      toast.error(getErrorMessage(err, "Invalid or expired verification code."));
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full h-8 rounded-lg bg-white/[0.03] border border-white/10 px-2.5 text-[12.5px] text-white outline-none focus:border-white/25 placeholder:text-zinc-500 transition-colors";

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--sx-bg-0b0b0d)] px-4">
      <div className="w-full max-w-sm rounded-xl border border-white/[0.08] bg-[var(--app-card)] p-5 shadow-2xl space-y-3.5">
        {/* Header Icon & Title */}
        <div className="space-y-1.5">
          <div className="h-8 w-8 rounded-lg bg-white/[0.05] border border-white/10 flex items-center justify-center text-white">
            <Shield className="h-4 w-4" />
          </div>
          <div>
            <h1 className="text-[16px] font-semibold text-white tracking-[-0.01em]">Applivo Admin</h1>
            <p className="text-[11.5px] text-zinc-500 font-normal mt-0.5">
              Secure administration portal. Authorized administrators only.
            </p>
          </div>
        </div>

        {denied && step === "login" && (
          <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/20 text-[11.5px] text-rose-300 flex items-center gap-2">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            <span>Your account does not possess administrator permissions.</span>
          </div>
        )}

        {step === "login" ? (
          <form onSubmit={submitCredentials} className="space-y-3">
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-zinc-400">
                Admin Email
              </label>
              <input
                className={inputClass}
                type="email"
                placeholder="admin@applivo.com"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-medium text-zinc-400">
                Password
              </label>
              <input
                className={inputClass}
                type="password"
                placeholder="••••••••••••"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button
              disabled={loading}
              className="w-full h-8 flex items-center justify-center gap-1.5 rounded-lg bg-white text-black font-semibold text-[12px] hover:bg-zinc-200 transition-colors disabled:opacity-60 mt-1"
            >
              {loading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          </form>
        ) : (
          <form onSubmit={submitOtp} className="space-y-3">
            <div className="p-2.5 rounded-lg bg-white/[0.02] border border-white/[0.06] text-[11.5px] text-zinc-300">
              Enter the 6-digit one-time passcode sent to <b className="text-white font-medium">{email}</b>.
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-medium text-zinc-400">
                Verification Code
              </label>
              <input
                className={cn(inputClass, "font-mono tracking-widest text-center text-[16px] h-9")}
                inputMode="numeric"
                maxLength={6}
                placeholder="000000"
                autoComplete="one-time-code"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                required
              />
            </div>

            <button
              disabled={loading || otp.length < 6}
              className="w-full h-8 flex items-center justify-center gap-1.5 rounded-lg bg-white text-black font-semibold text-[12px] hover:bg-zinc-200 transition-colors disabled:opacity-60 mt-1"
            >
              {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Verify Identity"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense>
      <AdminLoginForm />
    </Suspense>
  );
}
