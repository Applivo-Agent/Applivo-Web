import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Connect the Applivo extension",
  description: "Pair the Applivo browser extension with your account.",
  robots: { index: false, follow: false },
};

export default function ExtensionConnectLayout({ children }: { children: React.ReactNode }) {
  return children;
}
