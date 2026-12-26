"use client";

import { useEffect } from "react";

/** Shown in place of a page that failed to render. Details go to the console only, never to the visitor. */
export function PageError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <div role="alert" className="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-4 text-center">
      <h1 className="text-[15px] font-medium text-[var(--app-text)]">This page could not be shown</h1>
      <p className="max-w-sm text-[13px] text-[var(--app-text-dim)]">
        Nothing you saved is lost. Try again, or open another page.
      </p>
      {error.digest && <p className="font-mono text-[11px] text-[var(--app-text-dim)]">Reference: {error.digest}</p>}
      <button
        type="button"
        onClick={reset}
        className="mt-1 h-8 rounded-lg border border-[var(--app-border-strong)] px-3 text-[12.5px] font-medium text-[var(--app-text)] transition-colors hover:bg-[var(--app-hover)]"
      >
        Try again
      </button>
    </div>
  );
}
