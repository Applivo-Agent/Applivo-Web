"use client";

import React, { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, ArrowLeft, Eye, EyeOff, Loader2, Mail } from "lucide-react";
import { AuthLayout, AUTH_INPUT, AUTH_PRIMARY } from "@/components/auth/AuthLayout";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth";
import { authApi } from "@/lib/api";
import { getErrorMessage } from "@/lib/utils";

function AdminLoginForm() {
  const { login, verifyLoginOtp, logout } = useAuth();
  const router = useRouter();
  const denied = useSearchParams().get("denied") === "1";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [showPassword, setShowPassword] = useState(false);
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

  return (
    <AuthLayout heading="Applivo Admin" supportingText="Administration portal. Authorized administrators only." notice={false}>
      {denied && step === "login" && (
        <div role="alert" className="flex items-center gap-2 rounded-[9px] border border-[#ffffff]/[0.08] bg-[#ffffff]/[0.04] px-3 py-2.5 text-[12.5px] text-[#d4d4d8] [html.light_&]:border-[#0f0f11]/[0.08] [html.light_&]:bg-[#0f0f11]/[0.03] [html.light_&]:text-[#3f3f46]">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span>That account doesn&apos;t have administrator access.</span>
        </div>
      )}

      {step === "login" ? (
        <form onSubmit={submitCredentials} className="space-y-4">
          <div className="relative">
            <Mail aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b6b72] [html.light_&]:text-[#a1a1aa]" strokeWidth={1.6} />
            <input
              className={`${AUTH_INPUT} pl-10`}
              type="email"
              aria-label="Admin email"
              placeholder="Admin email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="relative">
            <input
              className={`${AUTH_INPUT} pr-11`}
              type={showPassword ? "text" : "password"}
              aria-label="Password"
              placeholder="Password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--sx-tx-71717a)] transition-colors hover:text-[var(--sx-tx-f5f5f5)]"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          <button type="submit" disabled={loading} className={AUTH_PRIMARY}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Sign in"}
          </button>
        </form>
      ) : (
        <form onSubmit={submitOtp} className="space-y-4">
          <p className="text-[12.5px] leading-[1.55] text-[#8a8a90] [html.light_&]:text-[#71717a]">
            Enter the 6-digit code sent to <span className="font-medium text-[#f4f4f5] [html.light_&]:text-[#18181b]">{email}</span>.
          </p>
          <input
            className={`${AUTH_INPUT} h-12 text-center font-mono text-[20px] tracking-[0.35em]`}
            inputMode="numeric"
            maxLength={6}
            aria-label="Verification code"
            placeholder="000000"
            autoComplete="one-time-code"
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
            required
          />
          <button type="submit" disabled={loading || otp.length < 6} className={AUTH_PRIMARY}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Verify and sign in"}
          </button>
          <div className="flex items-center justify-center pt-1">
            <button
              type="button"
              onClick={() => { setStep("login"); setOtp(""); }}
              className="inline-flex items-center gap-1.5 text-xs text-[var(--sx-tx-a1a1aa)] transition-colors hover:text-[var(--sx-tx-f5f5f5)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back
            </button>
          </div>
        </form>
      )}
    </AuthLayout>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense>
      <AdminLoginForm />
    </Suspense>
  );
}
