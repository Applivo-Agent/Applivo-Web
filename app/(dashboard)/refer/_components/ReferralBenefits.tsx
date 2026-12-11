import React from "react";
import { Check } from "lucide-react";
import { H2, PANEL } from "./ui";

// Friends get no referral discount (see app/services/referral_service.py), so "They get" lists only what is true for everyone.
const THEY_GET: React.ReactNode[] = [
  <>
    <b className="font-semibold text-[var(--app-text)]">Applivo’s AI job search</b>: it finds roles that fit their resume and applies for them.
  </>,
  <>A free trial, so they can try it before they pay anything.</>,
];

const YOU_GET: React.ReactNode[] = [
  <>
    <b className="font-semibold text-[var(--app-text)]">₹100, ₹150 or ₹200</b> when they buy Starter, Pro or Premium.
  </>,
  <>Paid to your UPI ID or bank account once we’ve checked the purchase.</>,
];

function Column({ title, items }: { title: string; items: React.ReactNode[] }) {
  return (
    <div className={PANEL + " px-5 py-4"}>
      <h2 className={H2}>{title}</h2>
      <ul className="mt-3 space-y-2.5">
        {items.map((item, i) => (
          <li key={i} className="flex items-start gap-2.5 text-[13px] text-[var(--app-text-dim)]">
            <span className="mt-px flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white">
              <Check className="h-2.5 w-2.5" strokeWidth={3} />
            </span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ReferralBenefits() {
  return (
    <section aria-label="What you and your friend get" className="grid gap-3 md:grid-cols-2">
      <Column title="They get" items={THEY_GET} />
      <Column title="You get" items={YOU_GET} />
    </section>
  );
}
