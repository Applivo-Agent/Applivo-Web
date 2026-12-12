import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Connect Chrome Companion",
  description: "Pair the Applivo Companion browser extension with your account.",
  robots: { index: false, follow: false },
};

export default function ExtensionConnectLayout({ children }: { children: React.ReactNode }) {
  return children;
}
