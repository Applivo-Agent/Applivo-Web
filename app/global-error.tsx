"use client";

/** Last resort: the root layout itself failed, so no stylesheet or provider can be relied on. */
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: "100vh", display: "grid", placeItems: "center", background: "#0c0c0e", color: "#ededef", font: "14px system-ui, sans-serif" }}>
        <div role="alert" style={{ textAlign: "center", padding: 16 }}>
          <h1 style={{ fontSize: 15, fontWeight: 500 }}>Applivo could not be shown</h1>
          <p style={{ fontSize: 13, color: "#8e8e96" }}>Nothing you saved is lost.</p>
          <button type="button" onClick={reset} style={{ height: 32, padding: "0 12px", borderRadius: 8, border: "1px solid rgba(255,255,255,.14)", background: "transparent", color: "inherit", cursor: "pointer" }}>
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
