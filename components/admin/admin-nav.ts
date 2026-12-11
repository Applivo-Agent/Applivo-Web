import {
  LayoutDashboard, TrendingUp, Cpu, ScrollText, KeyRound, Gauge,
  Users, Zap, DollarSign, Receipt, FileText, Briefcase, Globe,
  Server, AlertCircle, GitBranch, Share2, Landmark, Webhook, Layers, BarChart3, ShieldCheck, ToggleLeft, History, HeartPulse, Settings, Megaphone, SearchCheck,
  type LucideIcon,
} from "lucide-react";

export interface AdminNavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  badge?: string;
}

export interface AdminNavGroup {
  label: string;
  items: AdminNavItem[];
}

export const ADMIN_NAV: AdminNavGroup[] = [
  {
    label: "General",
    items: [
      { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
      { href: "/admin/analytics", label: "Analytics", icon: TrendingUp },
    ],
  },
  {
    label: "AI Infrastructure",
    items: [
      { href: "/admin/ai/overview", label: "AI Observability", icon: Cpu },
      { href: "/admin/ai/traces", label: "Traces", icon: GitBranch },
      { href: "/admin/ai/logs", label: "AI Request Logs", icon: ScrollText },
      { href: "/admin/ai/providers", label: "Providers & Credits", icon: KeyRound },
      { href: "/admin/ai/budgets", label: "Budgets & Controls", icon: Gauge },
      { href: "/admin/ai/observability", label: "Trace Export", icon: Share2 },
      { href: "/admin/ai/investigations", label: "Langfuse Investigations", icon: SearchCheck },
    ],
  },
  {
    label: "Users",
    items: [
      { href: "/admin/users", label: "Users", icon: Users },
      { href: "/admin/communications", label: "Communications", icon: Megaphone },
    ],
  },
  {
    label: "Billing & Payments",
    items: [
      { href: "/admin/payments/overview", label: "Payment Overview", icon: BarChart3 },
      { href: "/admin/payments", label: "Transactions", icon: DollarSign },
      { href: "/admin/subscriptions", label: "Subscriptions", icon: Zap },
      { href: "/admin/plans", label: "Plans", icon: Layers },
      { href: "/admin/settlements", label: "Settlements", icon: Landmark },
      { href: "/admin/invoices", label: "Invoices", icon: Receipt },
      { href: "/admin/referrals", label: "Referrals & Payouts", icon: Share2 },
      { href: "/admin/payments/reconciliation", label: "Reconciliation", icon: ShieldCheck },
      { href: "/admin/webhooks", label: "Webhooks", icon: Webhook },
    ],
  },
  {
    label: "Operations",
    items: [
      { href: "/admin/applications", label: "Applications", icon: FileText },
      { href: "/admin/jobs", label: "Jobs & Scraper", icon: Briefcase },
      { href: "/admin/bot", label: "Bot Monitor", icon: Globe },
      { href: "/admin/queue", label: "Queue & Workers", icon: Server },
      { href: "/admin/errors", label: "Errors", icon: AlertCircle },
    ],
  },
  {
    label: "Platform",
    items: [
      { href: "/admin/features", label: "Feature Flags", icon: ToggleLeft },
      { href: "/admin/audit", label: "Audit Logs", icon: History },
      { href: "/admin/health", label: "System Health", icon: HeartPulse },
      { href: "/admin/settings", label: "Settings", icon: Settings },
    ],
  },
];

function matches(pathname: string, href: string) {
  return href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(href + "/");
}

/** Only the most specific matching item is active (e.g. /admin/payments/overview is not also "Transactions"). */
export function isActive(pathname: string, href: string) {
  if (!matches(pathname, href)) return false;
  const best = ADMIN_NAV.flatMap((g) => g.items).filter((i) => matches(pathname, i.href)).sort((a, b) => b.href.length - a.href.length)[0];
  return best?.href === href;
}
