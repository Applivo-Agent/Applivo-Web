/**
 * Related, illustrated blog covers (Framer-style): each one shows what the post is about —
 * job-board logos, a browser filling a form, an email, a resume, a listing — drawn as SVG
 * so it stays sharp at any size. Monochrome, with a few subtle SMIL animations.
 */
import type { ReactNode } from "react";

export type CoverArtKind = "boards" | "browser" | "logo" | "email" | "resume" | "listing" | "qa" | "tracker";

const W = 640;
const H = 400;
const TX = "#f4f4f5"; // primary text
const T2 = "#a1a1aa"; // secondary text
const T3 = "#52525b"; // muted
const LINE = "#27272a";
const TILE = "#0e0e10";

/** Filters that turn any logo into a white or near-black silhouette. */
function LogoFilters({ id }: { id: string }) {
  return (
    <>
      <filter id={`${id}-white`}>
        <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0" />
      </filter>
      <filter id={`${id}-dark`}>
        <feColorMatrix type="matrix" values="0 0 0 0 0.05  0 0 0 0 0.05  0 0 0 0 0.06  0 0 0 1 0" />
      </filter>
      <filter id={`${id}-gray`}>
        <feColorMatrix type="saturate" values="0" />
      </filter>
    </>
  );
}

function Frame({ id, children, zoom = 1, glow = { x: 0.5, y: 0.5, r: 0.55, o: 0.1 } }: { id: string; children: ReactNode; zoom?: number; glow?: { x: number; y: number; r: number; o: number } }) {
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" role="presentation" style={{ fontFamily: "inherit" }}>
      <defs>
        <radialGradient id={`${id}-glow`} cx={glow.x} cy={glow.y} r={glow.r}>
          <stop offset="0" stopColor="#ffffff" stopOpacity={glow.o} />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-fade`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.55" stopColor="#050505" stopOpacity="0" />
          <stop offset="1" stopColor="#050505" stopOpacity="1" />
        </linearGradient>
        <LogoFilters id={id} />
      </defs>
      <rect width={W} height={H} fill="#050505" />
      <rect width={W} height={H} fill={`url(#${id}-glow)`} />
      <g transform={zoom === 1 ? undefined : `translate(${W / 2} ${H / 2}) scale(${zoom}) translate(${-W / 2} ${-H / 2})`}>{children}</g>
    </svg>
  );
}

const lines = (x: number, y: number, widths: number[], gap = 14, h = 5, fill = "#2a2a2e") =>
  widths.map((w, i) => <rect key={i} x={x} y={y + i * gap} width={w} height={h} rx={h / 2} fill={fill} />);

/* ── Job boards around Applivo (icon grid) ─────────────────────────────── */
function Boards({ id }: { id: string }) {
  const S = 58;
  const G = 10;
  const cols = 11;
  const rows = 7;
  const ox = (W - (cols * S + (cols - 1) * G)) / 2;
  const oy = (H - (rows * S + (rows - 1) * G)) / 2;
  const at = (c: number, r: number) => ({ x: ox + c * (S + G), y: oy + r * (S + G) });
  const logos: { c: number; r: number; src: string; light?: boolean; raster?: boolean }[] = [
    { c: 3, r: 2, src: "/logos/internshala-icon.png", light: true, raster: true },
    { c: 2, r: 3, src: "/logos/linkedin.svg" },
    { c: 3, r: 4, src: "/logos/indeed.svg", light: true },
    { c: 7, r: 2, src: "/logos/glassdoor.svg" },
    { c: 8, r: 3, src: "/logos/wellfound.svg", light: true },
    { c: 7, r: 4, src: "/logos/greenhouse.svg" },
    { c: 1, r: 2, src: "/logos/lever.svg" },
    { c: 9, r: 4, src: "/logos/workday.svg" },
  ];
  const center = at(5, 3);
  return (
    <Frame id={id} glow={{ x: 0.5, y: 0.5, r: 0.45, o: 0.13 }}>
      {Array.from({ length: cols * rows }, (_, i) => {
        const { x, y } = at(i % cols, Math.floor(i / cols));
        return <rect key={i} x={x} y={y} width={S} height={S} rx={14} fill={TILE} stroke="#17171a" />;
      })}
      {logos.map((l) => {
        const { x, y } = at(l.c, l.r);
        return (
          <g key={l.src}>
            <rect x={x} y={y} width={S} height={S} rx={14} fill={l.light ? "#f4f4f5" : "#18181b"} stroke={l.light ? "none" : "#2a2a2e"} />
            <image
              href={l.src}
              x={x + 16}
              y={y + 16}
              width={S - 32}
              height={S - 32}
              filter={l.raster ? `url(#${id}-gray)` : `url(#${id}-${l.light ? "dark" : "white"})`}
              preserveAspectRatio="xMidYMid meet"
            />
          </g>
        );
      })}
      <g>
        <rect x={center.x - 14} y={center.y - 14} width={S + 28} height={S + 28} rx={24} fill="#ffffff" opacity="0.06">
          <animate attributeName="opacity" values="0.03;0.1;0.03" dur="3.2s" repeatCount="indefinite" />
        </rect>
        <rect x={center.x - 6} y={center.y - 6} width={S + 12} height={S + 12} rx={19} fill="#111113" stroke="#3a3a3f" />
        <image href="/applivo-emblem.webp" x={center.x + 13} y={center.y + 11} width={S - 26} height={S - 22} />
      </g>
      <rect width={W} height={H} fill={`url(#${id}-fade)`} opacity="0.6" />
    </Frame>
  );
}

/* ── Browser filling an application form ───────────────────────────────── */
function Browser({ id }: { id: string }) {
  const x = 120;
  const y = 68;
  const w = 400;
  const h = 300;
  const fields = [
    { label: "Full name", value: 118 },
    { label: "Email", value: 150 },
    { label: "Why should we hire you?", value: 236, tall: true },
  ];
  return (
    <Frame id={id} zoom={1.2} glow={{ x: 0.5, y: 0.35, r: 0.6, o: 0.12 }}>
      <rect x={x} y={y} width={w} height={h} rx={14} fill="#0c0c0e" stroke="#2a2a2e" />
      <path d={`M${x} ${y + 34} H${x + w}`} stroke={LINE} />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={x + 18 + i * 13} cy={y + 17} r={4} fill="#3f3f46" />
      ))}
      <rect x={x + 70} y={y + 9} width={260} height={16} rx={8} fill="#18181b" />
      <text x={x + 82} y={y + 21} fontSize="9" fill={T2}>internshala.com/application</text>
      {fields.map((f, i) => {
        const fy = y + 56 + i * 58;
        const fh = f.tall ? 64 : 26;
        return (
          <g key={f.label}>
            <text x={x + 28} y={fy} fontSize="10" fill={T2}>{f.label}</text>
            <rect x={x + 28} y={fy + 7} width={w - 56} height={fh} rx={7} fill="#121214" stroke={LINE} />
            <rect x={x + 40} y={fy + 17} width={0} height={6} rx={3} fill="#d4d4d8">
              <animate attributeName="width" values={`0;${f.value};${f.value};0`} keyTimes="0;0.35;0.9;1" dur="6s" begin={`${i * 0.9}s`} repeatCount="indefinite" />
            </rect>
            {f.tall && (
              <rect x={x + 40} y={fy + 31} width={0} height={6} rx={3} fill="#a1a1aa">
                <animate attributeName="width" values="0;0;190;190;0" keyTimes="0;0.3;0.5;0.9;1" dur="6s" begin="1.8s" repeatCount="indefinite" />
              </rect>
            )}
          </g>
        );
      })}
      <rect x={x + w - 128} y={y + h - 44} width={100} height={26} rx={8} fill="#f4f4f5" />
      <text x={x + w - 78} y={y + h - 27} fontSize="10" fontWeight="600" fill="#0a0a0a" textAnchor="middle">Review</text>
      <g transform={`translate(${x + w - 150} ${y - 18})`}>
        <rect width={124} height={34} rx={10} fill="#18181b" stroke="#3a3a3f" />
        <image href="/applivo-emblem.webp" x={10} y={9} width={14} height={16} />
        <text x={32} y={21} fontSize="10" fill={TX}>Filled by Applivo</text>
      </g>
      <rect width={W} height={H} fill={`url(#${id}-fade)`} opacity="0.45" />
    </Frame>
  );
}

/* ── Big Applivo mark (company post) ───────────────────────────────────── */
function Logo({ id }: { id: string }) {
  return (
    <Frame id={id} glow={{ x: 0.5, y: 0.5, r: 0.4, o: 0.14 }}>
      <image href="/applivo-emblem.webp" x={192} y={158} width={72} height={80} />
      <text x={280} y={218} fontSize="62" fontWeight="600" letterSpacing="-2.5" fill={TX}>Applivo</text>
    </Frame>
  );
}

/* ── Follow-up email ───────────────────────────────────────────────────── */
function Email({ id }: { id: string }) {
  const x = 150;
  const y = 76;
  const w = 340;
  return (
    <Frame id={id} zoom={1.25} glow={{ x: 0.55, y: 0.4, r: 0.6, o: 0.11 }}>
      <rect x={x + 26} y={y - 20} width={w - 52} height={250} rx={14} fill="#0b0b0d" stroke="#1f1f23" />
      <rect x={x} y={y} width={w} height={256} rx={14} fill="#0e0e10" stroke="#2e2e33" />
      <image href="/logos/gmail.png" x={x + 20} y={y + 18} width={20} height={20} filter={`url(#${id}-white)`} />
      <text x={x + 50} y={y + 32} fontSize="11" fill={TX}>New message</text>
      <path d={`M${x} ${y + 52} H${x + w}`} stroke={LINE} />
      <text x={x + 20} y={y + 74} fontSize="10" fill={T3}>To</text>
      <text x={x + 50} y={y + 74} fontSize="10" fill={T2}>recruiter@company.com</text>
      <path d={`M${x + 20} ${y + 86} H${x + w - 20}`} stroke={LINE} />
      <text x={x + 20} y={y + 106} fontSize="10" fill={T3}>Subject</text>
      <text x={x + 68} y={y + 106} fontSize="10" fill={TX}>Thank you for today&apos;s interview</text>
      <path d={`M${x + 20} ${y + 118} H${x + w - 20}`} stroke={LINE} />
      {lines(x + 20, y + 138, [260, 286, 210, 140])}
      <rect x={x + 20} y={y + 212} width={70} height={26} rx={8} fill="#f4f4f5" />
      <text x={x + 55} y={y + 229} fontSize="10" fontWeight="600" fill="#0a0a0a" textAnchor="middle">Send</text>
      <text x={x + w - 20} y={y + 229} fontSize="9.5" fill={T3} textAnchor="end">3 sentences · 1 question</text>
      <rect width={W} height={H} fill={`url(#${id}-fade)`} opacity="0.4" />
    </Frame>
  );
}

/* ── One-page resume ───────────────────────────────────────────────────── */
function Resume({ id }: { id: string }) {
  const x = 210;
  const y = 40;
  return (
    <Frame id={id} glow={{ x: 0.5, y: 0.45, r: 0.55, o: 0.12 }}>
      <g transform={`rotate(-4 ${x + 110} ${y + 160})`}>
        <rect x={x} y={y} width={220} height={310} rx={8} fill="#f4f4f5" />
        <rect x={x + 22} y={y + 26} width={96} height={11} rx={3} fill="#18181b" />
        {lines(x + 22, y + 46, [150], 0, 5, "#a1a1aa")}
        {["Education", "Projects", "Experience", "Skills"].map((s, i) => (
          <g key={s}>
            <text x={x + 22} y={y + 84 + i * 56} fontSize="9" fontWeight="700" fill="#18181b">{s.toUpperCase()}</text>
            <path d={`M${x + 22} ${y + 89 + i * 56} H${x + 198}`} stroke="#d4d4d8" />
            {lines(x + 22, y + 97 + i * 56, i === 3 ? [120, 150] : [176, 150, 120], 10, 4, "#c4c4c8")}
          </g>
        ))}
        <rect x={x + 18} y={y + 135} width={184} height={36} rx={5} fill="#18181b" opacity="0.08">
          <animate attributeName="y" values={`${y + 135};${y + 191};${y + 247};${y + 135}`} dur="5s" repeatCount="indefinite" />
        </rect>
      </g>
      <g transform="translate(446 270)">
        <rect width={84} height={30} rx={9} fill="#18181b" stroke="#3a3a3f" />
        <text x={42} y={19} fontSize="10.5" fill={TX} textAnchor="middle">1 page</text>
      </g>
    </Frame>
  );
}

/* ── Internship listing with good details and a red flag ───────────────── */
function Listing({ id }: { id: string }) {
  const x = 140;
  const y = 70;
  const w = 360;
  const chip = (cx: number, cy: number, label: string, dashed = false) => {
    const cw = label.length * 6.1 + 24;
    return (
      <g key={label}>
        <rect x={cx} y={cy} width={cw} height={26} rx={13} fill={dashed ? "none" : "#18181b"} stroke={dashed ? "#71717a" : "#2e2e33"} strokeDasharray={dashed ? "4 3" : undefined} />
        <text x={cx + cw / 2} y={cy + 17} fontSize="10" fill={dashed ? T2 : TX} textAnchor="middle" textDecoration={dashed ? "line-through" : undefined}>{label}</text>
      </g>
    );
  };
  return (
    <Frame id={id} zoom={1.2} glow={{ x: 0.5, y: 0.4, r: 0.6, o: 0.11 }}>
      <rect x={x} y={y} width={w} height={250} rx={16} fill="#0e0e10" stroke="#2e2e33" />
      <rect x={x + 22} y={y + 22} width={40} height={40} rx={10} fill="#18181b" stroke="#2e2e33" />
      <image href="/logos/internshala-icon.png" x={x + 31} y={y + 31} width={22} height={22} filter={`url(#${id}-gray)`} />
      <text x={x + 76} y={y + 39} fontSize="14" fontWeight="600" fill={TX}>Frontend Developer Intern</text>
      <text x={x + 76} y={y + 56} fontSize="10.5" fill={T2}>Product startup · Bengaluru</text>
      <path d={`M${x + 22} ${y + 80} H${x + w - 22}`} stroke={LINE} />
      {chip(x + 22, y + 96, "₹15,000 / month")}
      {chip(x + 150, y + 96, "3 months")}
      {chip(x + 228, y + 96, "Remote")}
      {lines(x + 22, y + 142, [300, 270, 220])}
      {chip(x + 22, y + 196, "Registration fee", true)}
      <g transform={`translate(${x + 142} ${y + 196})`}>
        <circle cx={13} cy={13} r={13} fill="#18181b" stroke="#3a3a3f" />
        <path d="M8.5 8.5 L17.5 17.5 M17.5 8.5 L8.5 17.5" stroke={TX} strokeWidth="1.6" strokeLinecap="round" />
      </g>
      <text x={x + 176} y={y + 213} fontSize="10" fill={T3}>Real internships never charge</text>
    </Frame>
  );
}

/* ── Screening question and drafted answer ─────────────────────────────── */
function QA({ id }: { id: string }) {
  return (
    <Frame id={id} zoom={1.15} glow={{ x: 0.5, y: 0.45, r: 0.6, o: 0.11 }}>
      <g transform="translate(120 84)">
        <rect width={270} height={52} rx={16} fill="#18181b" stroke="#2e2e33" />
        <text x={18} y={22} fontSize="9.5" fill={T3}>Screening question</text>
        <text x={18} y={39} fontSize="12.5" fill={TX}>Why should we hire you for this role?</text>
      </g>
      <g transform="translate(220 160)">
        <rect width={300} height={118} rx={16} fill="#f4f4f5" />
        <text x={18} y={24} fontSize="9.5" fill="#52525b">Drafted from your profile</text>
        {lines(18, 38, [250, 262, 230, 150], 15, 6, "#c4c4c8")}
        <rect x={172} y={83} width={2} height={12} fill="#18181b">
          <animate attributeName="opacity" values="1;0;1" dur="1s" repeatCount="indefinite" />
        </rect>
      </g>
      <g transform="translate(220 292)">
        {["Specific", "Honest", "3 sentences"].map((t, i) => (
          <g key={t} transform={`translate(${i * 86} 0)`}>
            <rect width={78} height={24} rx={12} fill="#111113" stroke="#2e2e33" />
            <text x={39} y={16} fontSize="9.5" fill={T2} textAnchor="middle">{t}</text>
          </g>
        ))}
      </g>
    </Frame>
  );
}

/* ── Application tracker board ─────────────────────────────────────────── */
function Tracker({ id }: { id: string }) {
  const cols = [
    { t: "Applied", n: 4 },
    { t: "Viewed", n: 3 },
    { t: "Interview", n: 2 },
    { t: "Offer", n: 1 },
  ];
  const cw = 118;
  const ox = (W - (cols.length * cw + (cols.length - 1) * 12)) / 2;
  return (
    <Frame id={id} zoom={1.1} glow={{ x: 0.5, y: 0.3, r: 0.6, o: 0.11 }}>
      {cols.map((c, i) => {
        const x = ox + i * (cw + 12);
        return (
          <g key={c.t}>
            <rect x={x} y={60} width={cw} height={300} rx={14} fill="#0c0c0e" stroke="#1f1f23" />
            <text x={x + 14} y={84} fontSize="10.5" fill={TX}>{c.t}</text>
            <text x={x + cw - 14} y={84} fontSize="10" fill={T3} textAnchor="end">{c.n}</text>
            {Array.from({ length: c.n }, (_, k) => (
              <g key={k}>
                <rect x={x + 10} y={98 + k * 58} width={cw - 20} height={48} rx={9} fill={i === 3 ? "#f4f4f5" : "#151517"} stroke={i === 3 ? "none" : "#26262a"} />
                <rect x={x + 20} y={110 + k * 58} width={56} height={5} rx={2.5} fill={i === 3 ? "#18181b" : "#52525b"} />
                <rect x={x + 20} y={122 + k * 58} width={74} height={4} rx={2} fill={i === 3 ? "#a1a1aa" : "#2e2e33"} />
                <rect x={x + 20} y={132 + k * 58} width={36} height={4} rx={2} fill={i === 3 ? "#a1a1aa" : "#2e2e33"} />
              </g>
            ))}
          </g>
        );
      })}
      <rect width={W} height={H} fill={`url(#${id}-fade)`} opacity="0.55" />
    </Frame>
  );
}

const ART: Record<CoverArtKind, (p: { id: string }) => ReactNode> = {
  boards: Boards,
  browser: Browser,
  logo: Logo,
  email: Email,
  resume: Resume,
  listing: Listing,
  qa: QA,
  tracker: Tracker,
};

export function CoverArt({ kind, label, uid }: { kind: CoverArtKind; label: string; uid: string }) {
  const Art = ART[kind];
  return (
    <div role="img" aria-label={label} className="absolute inset-0">
      <Art id={`ca-${uid}`} />
    </div>
  );
}
