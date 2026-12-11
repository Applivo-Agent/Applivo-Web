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
        <div className="w-9 h-9 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center p-1.5 shadow-sm">
          <Image
            src="/logo.webp"
            alt="Applivo"
            width={32}
            height={32}
            className="w-full h-full object-contain"
            priority
          />
        </div>
        <span className="text-[17px] font-semibold tracking-tight text-zinc-100">
          Applivo
        </span>
      </Link>

      <h1 className="text-[20px] font-bold text-zinc-100 tracking-tight">
        {steps[currentStep] || "Set up your profile"}
      </h1>
      <p className="text-[12.5px] text-zinc-400 mt-0.5">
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
                  ? "bg-zinc-100"
                  : isDone
                  ? "bg-zinc-400"
                  : "bg-zinc-800"
              }`}
              title={`Step ${idx + 1}: ${s}`}
            />
          );
        })}
      </div>
    </div>
  );
}

