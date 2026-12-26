"use client";

import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { API_BASE } from "@/lib/api";

const POLL_MS = 15000;

const BLUE = "#4a7fd4";
const PALE = "#dbe7f7";
const ORANGE = "#f0a04b";

/** Original line-art scene: a tower crane lowering a load onto a laptop, a phone, a pale city, cones and a mixer truck. */
function Scene() {
  const lattice = [];
  for (let y = 60; y < 420; y += 24) lattice.push(<path key={`m${y}`} d={`M610 ${y} L640 ${y + 24} M640 ${y} L610 ${y + 24}`} />);
  const jib = [];
  for (let x = 330; x < 860; x += 26) jib.push(<path key={`j${x}`} d={`M${x} 70 L${x + 13} 56 L${x + 26} 70`} />);
  return (
    <svg viewBox="0 0 1000 520" className="w-full h-auto" role="img" aria-label="Applivo is under scheduled maintenance">
      {/* pale city */}
      <g fill={PALE}>
        <rect x="250" y="250" width="60" height="200" rx="4" />
        <rect x="320" y="200" width="45" height="250" rx="4" />
        <path d="M470 450 L470 170 L500 120 L530 170 L530 450 Z" />
        <rect x="540" y="230" width="50" height="220" rx="4" />
        <rect x="680" y="210" width="55" height="240" rx="4" />
        <rect x="745" y="270" width="40" height="180" rx="4" />
        <ellipse cx="300" cy="190" rx="70" ry="18" opacity="0.7" />
        <ellipse cx="760" cy="150" rx="60" ry="14" opacity="0.7" />
      </g>

      {/* ground line */}
      <line x1="120" y1="452" x2="900" y2="452" stroke={PALE} strokeWidth="4" strokeLinecap="round" />

      {/* laptop */}
      <g stroke={BLUE} strokeWidth="4" fill="#ffffff" strokeLinejoin="round">
        <rect x="300" y="280" width="250" height="160" rx="10" />
        <rect x="316" y="296" width="218" height="128" rx="4" fill="#f4f8fe" />
        <path d="M270 440 L580 440 L566 452 L284 452 Z" />
      </g>

      {/* phone */}
      <g stroke={BLUE} strokeWidth="4" fill="#ffffff">
        <rect x="560" y="340" width="60" height="110" rx="10" />
        <rect x="570" y="354" width="40" height="76" rx="3" fill="#f4f8fe" />
      </g>

      {/* crane tower */}
      <g stroke={BLUE} strokeWidth="3" fill="none">
        <line x1="610" y1="50" x2="610" y2="452" />
        <line x1="640" y1="50" x2="640" y2="452" />
        {lattice}
        <line x1="320" y1="70" x2="880" y2="70" />
        <line x1="320" y1="56" x2="880" y2="56" />
        {jib}
        <path d="M625 20 L625 50 M625 20 L340 56 M625 20 L870 56" strokeWidth="2" />
      </g>
      <rect x="845" y="70" width="30" height="40" rx="3" fill={ORANGE} />
      <rect x="600" y="70" width="50" height="34" rx="4" fill="#ffffff" stroke={BLUE} strokeWidth="3" />

      {/* trolley, cable and swinging load */}
      <rect x="402" y="70" width="26" height="12" rx="2" fill={ORANGE} />
      <g>
        <animateTransform attributeName="transform" type="rotate" values="-3 415 82; 3 415 82; -3 415 82" dur="4s" repeatCount="indefinite" />
        <line x1="415" y1="82" x2="415" y2="230" stroke={ORANGE} strokeWidth="2.5" />
        <path d="M415 230 L380 262 M415 230 L450 262" stroke={ORANGE} strokeWidth="2.5" />
        <rect x="370" y="262" width="90" height="12" rx="2" fill={ORANGE} />
        <rect x="392" y="240" width="22" height="22" rx="2" fill={BLUE} />
        <rect x="418" y="246" width="18" height="16" rx="2" fill="#7ea6e6" />
      </g>

      {/* ladder against the laptop */}
      <g stroke={ORANGE} strokeWidth="3">
        <line x1="530" y1="452" x2="548" y2="330" /><line x1="550" y1="452" x2="568" y2="330" />
        {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={532 + i * 3.4} y1={436 - i * 24} x2={552 + i * 3.4} y2={436 - i * 24} />)}
      </g>

      {/* barrier and cones */}
      <g>
        <rect x="150" y="420" width="70" height="12" fill="#ffffff" stroke="#e46b5a" strokeWidth="2" />
        <path d="M156 420 l10 12 M176 420 l10 12 M196 420 l10 12" stroke="#e46b5a" strokeWidth="3" />
        <line x1="160" y1="432" x2="160" y2="452" stroke="#e46b5a" strokeWidth="3" /><line x1="210" y1="432" x2="210" y2="452" stroke="#e46b5a" strokeWidth="3" />
        <path d="M250 452 L258 424 L266 452 Z" fill={ORANGE} />
        <path d="M880 452 L888 424 L896 452 Z" fill={ORANGE} />
      </g>

      {/* trees */}
      <g fill={BLUE}>
        <path d="M232 452 L232 430 M222 432 Q232 390 242 432 Z" />
        <path d="M700 452 L700 432 M690 434 Q700 396 710 434 Z" />
      </g>

      {/* mixer truck */}
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0; -4 0; 0 0" dur="3s" repeatCount="indefinite" />
        <rect x="740" y="410" width="110" height="26" rx="4" fill="#ffffff" stroke={BLUE} strokeWidth="3" />
        <path d="M850 436 L850 400 L880 400 L892 418 L892 436 Z" fill="#ffffff" stroke={BLUE} strokeWidth="3" />
        <ellipse cx="790" cy="398" rx="44" ry="22" fill="#f4f8fe" stroke={BLUE} strokeWidth="3" transform="rotate(-10 790 398)" />
        <path d="M760 392 L820 404 M770 382 L824 392" stroke={BLUE} strokeWidth="2" />
        {[760, 820, 870].map((x) => <circle key={x} cx={x} cy="442" r="10" fill="#ffffff" stroke={BLUE} strokeWidth="3" />)}
      </g>
    </svg>
  );
}

/** Shown while an admin has Maintenance Mode on. Polls the public status and sends the user back once it is off. */
export default function MaintenancePage() {
  const [checkedAt, setCheckedAt] = useState<Date | null>(null);
  const [checking, setChecking] = useState(false);

  const check = useCallback(async () => {
    setChecking(true);
    try {
      const r = await axios.get<{ maintenance: boolean }>(`${API_BASE}/api/maintenance`, { timeout: 8000 });
      if (!r.data.maintenance) {
        const next = new URLSearchParams(window.location.search).get("next");
        window.location.replace(next && next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard");
        return;
      }
    } catch {
      // server unreachable: keep waiting
    } finally {
      setCheckedAt(new Date());
      setChecking(false);
    }
  }, []);

  useEffect(() => {
    check();
    const id = setInterval(check, POLL_MS);
    return () => clearInterval(id);
  }, [check]);

  return (
    <main className="min-h-screen bg-[#ffffff] text-[#18181b] flex flex-col items-center justify-center px-6 py-10">
      <div className="w-full max-w-[620px]">
        <Scene />
      </div>
      <h1 className="mt-6 text-center text-[clamp(16px,2vw,22px)] font-semibold uppercase tracking-[0.04em] text-[#3f3f46]">
        Sorry! We&rsquo;re under scheduled maintenance
      </h1>
      <p className="mt-3 max-w-[520px] text-center text-[14px] leading-relaxed text-[#71717a]">
        Applivo is getting a quick upgrade and will be right back in a few minutes. Your profile, applications and settings are safe. Thank you for your patience.
      </p>
      <button
        type="button"
        onClick={check}
        disabled={checking}
        className="mt-6 h-10 rounded-full border border-[#4a7fd4] px-6 text-[13.5px] font-medium text-[#4a7fd4] transition hover:bg-[#4a7fd4] hover:text-[#ffffff] disabled:opacity-60"
      >
        {checking ? "Checking…" : "Check again"}
      </button>
      <p className="mt-3 text-[12px] text-[#a1a1aa] tabular-nums">
        This page reopens Applivo automatically
        {checkedAt ? ` · last checked ${checkedAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}` : ""}
      </p>
    </main>
  );
}
