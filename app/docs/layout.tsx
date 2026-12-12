import type { Metadata } from "next";
import { DocsShell } from "@/components/docs/docs-shell";

export const metadata: Metadata = {
  title: { default: "Applivo Documentation", template: "%s – Applivo Docs" },
  description:
    "Product guides, API references, extension architecture, billing policies, and troubleshooting for Applivo.",
  alternates: { canonical: "/docs" },
};

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  return <DocsShell>{children}</DocsShell>;
}
