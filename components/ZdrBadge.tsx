import Link from "next/link";

/* True because the server sends `zdr: true` with every AI request (app/services/llm/adapters.py). It speaks about the AI providers only: Applivo
 * itself keeps the account, resumes and answers. Do not shorten the line below the card to "Zero data retention". */
export const ZDR_PAGE = "/docs/zero-data-retention";

export function ZdrBadge({ className = "" }: { className?: string }) {
  return (
    <Link
      href={ZDR_PAGE}
      aria-label="ZDR protected: our AI providers keep none of your data. Read how it works."
      className={`group inline-flex flex-col items-start rounded-[12px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white/40 ${className}`}
    >
      <span className="block w-[74px] overflow-hidden rounded-[10px] border border-white/[0.12] bg-white/[0.04] text-center transition-colors group-hover:border-white/[0.3] [html.light_&]:border-[#0f0f11]/[0.12] [html.light_&]:bg-[#ffffff] [html.light_&]:group-hover:border-[#0f0f11]/[0.35]">
        <span className="flex h-[52px] items-center justify-center bg-[radial-gradient(circle_at_50%_40%,rgba(255,255,255,0.14),transparent_70%)] [html.light_&]:bg-none">
          <svg viewBox="0 0 40 46" className="h-[36px] w-[31px] transition-transform duration-300 group-hover:scale-[1.06] motion-reduce:transform-none" aria-hidden="true">
            <path d="M20 1.5 37.5 7v15.5c0 10.6-7 18.2-17.5 22C9.500 40.700 2.500 33.100 2.500 22.500V7Z" className="fill-[#f4f4f5] [html.light_&]:fill-[#18181b]" />
            <g fill="none" strokeLinecap="round" className="stroke-[#0a0a0a] [html.light_&]:stroke-[#ffffff]">
              <path d="M20 5 34.300 9.500v13c0 8.700-5.500 14.900-14.300 18.300C11.200 37.400 5.700 31.200 5.700 22.500v-13Z" strokeWidth="1.1" />
              <g strokeWidth="1.55">
                <path d="M12.300 17.200a9 9 0 0 1 15.400 0" />
                <path d="M11.700 24.600v-1.500a8.300 8.300 0 0 1 16.600 0v2.200" />
                <path d="M14.900 28.600c-.2-1.700-.3-3.500-.2-5.300a5.300 5.300 0 0 1 10.600 0c0 2.300 0 4.300-.5 6.300" />
                <path d="M18 31c-.3-2.500-.4-5-.3-7.500a2.300 2.300 0 0 1 4.600 0c0 2.900 0 5.300-.6 7.900" />
              </g>
            </g>
          </svg>
        </span>
        <span className="block border-t border-white/[0.08] bg-white/[0.04] px-1 pb-1.5 pt-1 [html.light_&]:border-[#0f0f11]/[0.08] [html.light_&]:bg-[#0f0f11]/[0.03]">
          <span className="block text-[11.5px] font-semibold leading-[1.2] text-white">ZDR</span>
          <span className="mt-0.5 flex items-center justify-center gap-0.5 text-[7.5px] font-semibold uppercase leading-none tracking-[0.08em] text-zinc-400">
            <svg viewBox="0 0 12 12" className="h-[8px] w-[8px]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m2 6.400 2.700 2.600L10 3.300" /></svg>
            Protected
          </span>
        </span>
      </span>
      <span className="mt-1.5 block text-[10px] leading-none text-zinc-500 transition-colors group-hover:text-zinc-300">Zero AI data retention</span>
    </Link>
  );
}
