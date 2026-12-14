import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "How to use the extension",
  description: "Pin, connect and use the Applivo extension.",
  robots: { index: false, follow: false },
};

export default function ExtensionWelcomeLayout({ children }: { children: React.ReactNode }) {
  return children;
}
