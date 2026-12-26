"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";

interface OnboardingHeaderProps {
  currentStep: number;
  steps: string[];
}

export function OnboardingHeader({ currentStep, steps }: OnboardingHeaderProps) {
  return (
    <div className="w-full text-center mb-6">
      {/* Brand Header */}
      <Link
        href="/"
        className="inline-flex items-center gap-2.5 mb-3 group transition-transform hover:scale-[1.01]"
      >
        <Image src="/logo.webp" alt="" width={32} height={32} className="h-8 w-8 object-contain" priority />
        <span className="brand-name text-[var(--app-text)]">
          Applivo
        </span>
      </Link>

      <h1 className="text-[20px] font-bold text-[var(--app-text)] tracking-tight">
        {steps[currentStep] || "Set up your profile"}
      </h1>
      <p className="text-[12.5px] text-[var(--app-text-dim)] mt-0.5">
        Step {currentStep + 1} of {steps.length} · Personalize your automated job search
      </p>

      {/* Segmented Progress Indicator */}
      <div className="flex items-center gap-1.5 max-w-md mx-auto mt-4 px-2">
        {steps.map((s, idx) => {
          const isDone = idx < currentStep;
          const isCurrent = idx === currentStep;
          return (
            <div
              key={s}
              className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                isCurrent
                  ? "bg-[var(--app-text)]"
                  : isDone
                  ? "bg-[var(--app-label)]"
                  : "bg-[var(--app-border-strong)]"
              }`}
              title={`Step ${idx + 1}: ${s}`}
            />
          );
        })}
      </div>
    </div>
  );
}

