"use client";

import React, { useState, useMemo, useId } from "react";
import { cn } from "@/lib/utils";

/**
 * Neutral Building Placeholder SVG
 * Pixel-accurate to reference screenshot: dual-tower building with 3x3 grid of windows,
 * arch door, and ground line. Windows and door are transparent cutouts via SVG mask.
 */
function BuildingPlaceholderSvg({ className = "w-5 h-5" }: { className?: string }) {
  const maskId = useId();
  const cleanMaskId = `bldg-mask-${maskId.replace(/:/g, "")}`;

  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <mask id={cleanMaskId}>
          {/* Solid white base */}
          <rect width="32" height="32" fill="white" />
          {/* 3x3 rounded windows cut out in black */}
          <rect x="10" y="9.5" width="2.2" height="2.2" rx="0.6" fill="black" />
          <rect x="13.5" y="9.5" width="2.2" height="2.2" rx="0.6" fill="black" />
          <rect x="17" y="9.5" width="2.2" height="2.2" rx="0.6" fill="black" />

          <rect x="10" y="13.5" width="2.2" height="2.2" rx="0.6" fill="black" />
          <rect x="13.5" y="13.5" width="2.2" height="2.2" rx="0.6" fill="black" />
          <rect x="17" y="13.5" width="2.2" height="2.2" rx="0.6" fill="black" />

          <rect x="10" y="17.5" width="2.2" height="2.2" rx="0.6" fill="black" />
          <rect x="13.5" y="17.5" width="2.2" height="2.2" rx="0.6" fill="black" />
          <rect x="17" y="17.5" width="2.2" height="2.2" rx="0.6" fill="black" />

          {/* Arch door cutout */}
          <path
            d="M12.6 27V23C12.6 22.1716 13.2716 21.5 14.1 21.5H14.9C15.7284 21.5 16.4 22.1716 16.4 23V27H12.6Z"
            fill="black"
          />
        </mask>
      </defs>

      {/* Ground baseline */}
      <rect x="5.5" y="26.2" width="21" height="1.8" rx="0.9" fill="currentColor" />

      {/* Buildings masked with windows and door */}
      <g mask={`url(#${cleanMaskId})`}>
        {/* Main central tower */}
        <rect x="8" y="6" width="13" height="20.5" rx="2" fill="currentColor" />
        {/* Right wing tower */}
        <path
          d="M21 12C21 10.8954 21.8954 10 23 10H23.5C24.6046 10 25.5 10.8954 25.5 12V26.5H21V12Z"
          fill="currentColor"
        />
      </g>
    </svg>
  );
}

export function CompanyLogo({
  src,
  companyName,
  size = "md",
}: {
  src?: string | null;
  companyName?: string;
  size?: "sm" | "md" | "lg" | "xl";
}) {
  const [imageError, setImageError] = useState(false);

  // Validate URL format and filter out generic placeholder svgs
  const isValidUrl = useMemo(() => {
    if (!src || typeof src !== "string" || !src.trim()) return false;
    const clean = src.trim().toLowerCase();
    if (clean.includes("placeholder") || clean.endsWith(".svg")) return false;
    try {
      const u = new URL(src.trim());
      return u.protocol === "http:" || u.protocol === "https:";
    } catch {
      return false;
    }
  }, [src]);

  const containerSizes = {
    sm: "w-8 h-8 rounded-lg",
    md: "w-10 h-10 rounded-xl",
    lg: "w-12 h-12 rounded-xl",
    xl: "w-14 h-14 rounded-2xl",
  };

  const iconSizes = {
    sm: "w-4 h-4",
    md: "w-5 h-5",
    lg: "w-6 h-6",
    xl: "w-7 h-7",
  };

  if (!isValidUrl || imageError) {
    return (
      <div
        className={cn(
          containerSizes[size],
          "border border-[var(--app-border)] bg-[var(--app-inset)] text-[var(--app-label)] flex items-center justify-center shrink-0 select-none shadow-2xs transition-colors"
        )}
        title={companyName || "Company"}
      >
        <BuildingPlaceholderSvg className={iconSizes[size]} />
      </div>
    );
  }

  return (
    <div
      className={cn(
        containerSizes[size],
        "border border-[var(--app-border)] bg-[var(--app-card)] flex items-center justify-center shrink-0 p-1.5 overflow-hidden shadow-2xs"
      )}
      title={companyName || "Company"}
    >
      <img
        src={src!.trim()}
        alt={companyName || "Company logo"}
        className="w-full h-full object-contain"
        onError={() => setImageError(true)}
        loading="lazy"
      />
    </div>
  );
}
