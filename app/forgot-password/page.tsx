"use client";

import React, { useState } from "react";
import Link from "next/link";
import { authApi } from "@/lib/api";
import { Loader2, ArrowLeft, MailCheck } from "lucide-react";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/utils";
import { AuthLayout, AUTH_INPUT, AUTH_PRIMARY } from "@/components/auth/AuthLayout";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);

    try {
      await authApi.forgotPassword(email.trim());
      setSubmitted(true);
      toast.success("Reset link sent if the email exists in our records.");
    } catch (err: any) {
      toast.error(getErrorMessage(err, "An error occurred. Please try again."));
    } finally {
      setLoading(false);
    }
  };

  const footer = (
    <p>
      Remember your password?{" "}
      <Link
        href="/login"
        className="font-medium text-[#f4f4f5] hover:underline [html.light_&]:text-[#18181b]"
      >
        Log in
      </Link>
    </p>
  );

  return (
    <AuthLayout
      heading={submitted ? "Check your email" : "Reset password"}
      supportingText={
        submitted
          ? `If an account exists for ${email}, a password recovery link has been sent.`
          : "Enter your email address to receive password recovery instructions."
      }
      footer={footer}
    >
      {!submitted ? (
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              autoComplete="email"
              className={AUTH_INPUT}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className={AUTH_PRIMARY}
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              "Send reset instructions"
            )}
          </button>
        </form>
      ) : (
        <div className="space-y-4 text-center">
          <div className="w-12 h-12 rounded-full bg-white/[0.05] border border-white/10 flex items-center justify-center mx-auto text-zinc-200">
            <MailCheck className="w-6 h-6 text-white" />
          </div>

          <div className="space-y-2 pt-1">
            <button
              type="button"
              onClick={() => setSubmitted(false)}
              className="w-full h-11 flex items-center justify-center gap-2 rounded-[10px] bg-[#ffffff]/[0.05] border border-[#ffffff]/[0.08] text-[#e4e4e7] text-[13.5px] font-medium transition-colors hover:bg-[#ffffff]/[0.08] [html.light_&]:bg-[#ffffff] [html.light_&]:border-[#0f0f11]/[0.1] [html.light_&]:text-[#18181b]"
            >
              Didn&apos;t get an email? Try again
            </button>

            <Link
              href="/login"
              className="inline-flex items-center justify-center gap-1.5 text-[12.5px] text-[var(--sx-tx-a1a1aa)] hover:text-[var(--sx-tx-f5f5f5)] pt-2 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Return to login
            </Link>
          </div>
        </div>
      )}
    </AuthLayout>
  );
}
