"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Script from "next/script";
import { useAuth } from "@/lib/auth";
import { Eye, EyeOff, Loader2, ArrowLeft, Mail } from "lucide-react";
import { toast } from "sonner";
import { nextQuery, safeNext } from "@/lib/safe-redirect";
import { getErrorMessage } from "@/lib/utils";
import {
  AuthLayout,
  AUTH_INPUT,
  AUTH_PRIMARY,
  SocialButtons,
  AuthDivider,
} from "@/components/auth/AuthLayout";

declare global {
  interface Window {
    google?: any;
  }
}

export default function LoginPage() {
  const { login, verifyLoginOtp, loginWithGoogle } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"login" | "verify">("login");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [nextUrl, setNextUrl] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const nextParam = params.get("next");
    if (nextParam) {
      setNextUrl(safeNext(nextParam));
    }
    const savedEmail = localStorage.getItem("applivo_remember_email");
    if (savedEmail) {
      setEmail(savedEmail);
    }
  }, []);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);

    try {
      if (rememberMe) {
        localStorage.setItem("applivo_remember_email", email);
      } else {
        localStorage.removeItem("applivo_remember_email");
      }

      await login(email.trim(), password);
      toast.success("Security check: please check your email for the verification code.");
      setStep("verify");
    } catch (err: any) {
      toast.error(getErrorMessage(err, "Authentication failed. Check your email and password."));
    } finally {
      setLoading(false);
    }
  };

  const handleVerifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading || otp.length < 6) return;
    setLoading(true);

    try {
      const loggedInUser = await verifyLoginOtp(email.trim(), otp);
      toast.success("Welcome back!");
      if (!loggedInUser?.onboarding_completed) {
        router.push("/onboarding");
        return;
      }
      router.push(nextUrl || "/dashboard");
    } catch (err: any) {
      toast.error(getErrorMessage(err, "Invalid or expired verification code"));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleClick = () => {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    if (!clientId) {
      toast.error(
        "Google Sign-In is not configured yet. Required environment variable: NEXT_PUBLIC_GOOGLE_CLIENT_ID"
      );
      return;
    }

    if (!window.google?.accounts?.id) {
      toast.error("Google authentication service is loading. Please try again in a moment.");
      return;
    }

    try {
      setGoogleLoading(true);
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: async (response: { credential?: string }) => {
          if (response?.credential) {
            try {
              const loggedInUser = await loginWithGoogle(response.credential);
              toast.success("Welcome back to Applivo!");
              if (!loggedInUser?.onboarding_completed) {
                router.push("/onboarding");
                return;
              }
              router.push(nextUrl || "/dashboard");
            } catch (err: any) {
              toast.error(getErrorMessage(err, "Google sign-in failed. Please try again."));
            } finally {
              setGoogleLoading(false);
            }
          } else {
            setGoogleLoading(false);
          }
        },
      });

      window.google.accounts.id.prompt((notification: any) => {
        if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
          setGoogleLoading(false);
        }
      });
    } catch {
      setGoogleLoading(false);
      toast.error("Could not initialize Google authentication.");
    }
  };

  const footer =
    step === "login" ? (
      <p>
        Don&apos;t have an account?{" "}
        <Link
          href={"/register" + nextQuery(nextUrl)}
          className="font-medium text-[#f4f4f5] hover:underline [html.light_&]:text-[#18181b]"
        >
          Sign up
        </Link>
      </p>
    ) : null;

  return (
    <>
      <Script
        src="https://accounts.google.com/gsi/client"
        strategy="lazyOnload"
      />

      <AuthLayout
        heading={step === "login" ? "Welcome back" : "Verification code"}
        supportingText={
          step === "login"
            ? "Please enter your details."
            : `Enter the 6-digit code sent to ${email}`
        }
        footer={footer}
        tab={step === "login" ? "signin" : undefined}
        tabQuery={nextQuery(nextUrl)}
      >
        {step === "login" ? (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            {/* Email Input */}
            <div className="relative">
              <Mail aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b6b72] [html.light_&]:text-[#a1a1aa]" strokeWidth={1.6} />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                autoComplete="email"
                className={`${AUTH_INPUT} pl-10`}
              />
            </div>

            {/* Password Input */}
            <div className="relative">
              <input
                type={showPass ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                className={`${AUTH_INPUT} pr-11`}
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--sx-tx-71717a)] hover:text-[var(--sx-tx-f5f5f5)] transition-colors"
                aria-label={showPass ? "Hide password" : "Show password"}
              >
                {showPass ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between text-[12.5px]">
              <label className="flex items-center gap-2 cursor-pointer text-[var(--sx-tx-a1a1aa)] hover:text-[var(--sx-tx-f5f5f5)] select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-3.5 h-3.5 rounded cursor-pointer accent-[#e4e4e7] [html.light_&]:accent-[#18181b]"
                />
                <span>Remember for 30 days</span>
              </label>

              <Link
                href="/forgot-password"
                className="text-[var(--sx-tx-a1a1aa)] hover:text-[var(--sx-tx-f5f5f5)] transition-colors"
              >
                Forgot password?
              </Link>
            </div>

            {/* Primary Action Button */}
            <button
              type="submit"
              disabled={loading}
              className={AUTH_PRIMARY}
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                "Login"
              )}
            </button>

            {/* Subtle Divider */}
            <AuthDivider text="OR SIGN IN WITH" />

            {/* Social Buttons (Google) */}
            <SocialButtons
              onGoogleClick={handleGoogleClick}
              googleLoading={googleLoading}
            />
          </form>
        ) : (
          /* Verification Form */
          <form onSubmit={handleVerifySubmit} className="space-y-4">
            <div className="space-y-2">
              <input
                type="text"
                autoFocus
                required
                maxLength={6}
                value={otp}
                onChange={(e) =>
                  setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
                placeholder="000000"
                className={`${AUTH_INPUT} h-12 text-center font-mono text-[20px] tracking-[0.35em]`}
              />
            </div>

            <button
              type="submit"
              disabled={loading || otp.length < 6}
              className={AUTH_PRIMARY}
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                "Verify & Sign in"
              )}
            </button>

            <div className="pt-1 flex items-center justify-center">
              <button
                type="button"
                onClick={() => setStep("login")}
                className="inline-flex items-center gap-1.5 text-xs text-[var(--sx-tx-a1a1aa)] hover:text-[var(--sx-tx-f5f5f5)] transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to sign in
              </button>
            </div>
          </form>
        )}
      </AuthLayout>
    </>
  );
}
