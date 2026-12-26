import { siGithub, siInstagram, siX, siYoutube } from "simple-icons";

/* The one list of Applivo's channels: footer, contact page and search-engine data use it. Every logo fills the same 24-unit box, so all are drawn
 * equally wide. LinkedIn is not in simple-icons any more; its path is kept here at the same size. */
export const SOCIALS = [
  { name: "X", href: "https://x.com/applivo_agent", path: siX.path },
  { name: "LinkedIn", href: "https://www.linkedin.com/company/applivo-agent/", path: "M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" },
  { name: "Instagram", href: "https://www.instagram.com/applivo.in/", path: siInstagram.path },
  { name: "YouTube", href: "https://www.youtube.com/@Applivoin", path: siYoutube.path },
  { name: "GitHub", href: "https://github.com/Applivo-Agent", path: siGithub.path },
];

export function SocialLinks({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-4 ${className}`}>
      {SOCIALS.map((s) => (
        <a
          key={s.name}
          href={s.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Applivo on ${s.name}`}
          title={s.name}
          className="rounded text-zinc-500 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white/40 [html.light_&]:hover:text-[#18181b]"
        >
          <svg viewBox="0 0 24 24" className="block h-[17px] w-[17px]" fill="currentColor" aria-hidden="true"><path d={s.path} /></svg>
        </a>
      ))}
    </div>
  );
}
