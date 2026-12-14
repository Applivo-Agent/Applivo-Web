import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Extension removed",
  description: "Tell us why you removed the Applivo extension.",
  robots: { index: false, follow: false },
};

export default function ExtensionGoodbyeLayout({ children }: { children: React.ReactNode }) {
  return children;
}
