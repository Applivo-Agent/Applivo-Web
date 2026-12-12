"use client";
import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ChevronDown, LogOut, Menu, Search, X, Bell,
  RefreshCw, PanelLeft, AlertTriangle, ExternalLink,
  CheckCircle2, Clock, AlertCircle
} from "lucide-react";
import { useAuth } from "@/lib/auth";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";
import { ADMIN_NAV, isActive } from "./admin-nav";
import { CommandPalette } from "./command-palette";
import { ThemeToggle } from "@/components/theme-toggle";
import { settingsV2Api } from "@/lib/api";
import { useAccountThemeSync } from "@/lib/theme-client";

interface WarningItem {
  id: string;
  title: string;
  description: string;
  href: string;
  severity: "critical" | "warning";
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, logout } = useAuth();
  const savedSettings = useQuery({ queryKey: ["settings-v2"], queryFn: () => settingsV2Api.getAll().then((r) => r.data), staleTime: 30_000 });
  useAccountThemeSync(savedSettings.data?.data?.theme);

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [railMode, setRailMode] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>(() => ({
    "Billing & Payments": true,
    "Operations": true,
    "Platform": true,
  }));
  const [lastRefreshed, setLastRefreshed] = useState<Date>(new Date());
  const [refreshMinutesAgo, setRefreshMinutesAgo] = useState(0);

  // Keyboard shortcut for Cmd/Ctrl+K
  // Same graphite palette as the user app (see AppShell), so admin surfaces, cards and portalled menus match it.
  useEffect(() => {
    document.documentElement.classList.add("app-graphite");
    return () => document.documentElement.classList.remove("app-graphite");
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Update "Refreshed N min ago" counter
  useEffect(() => {
    const timer = setInterval(() => {
      const diff = Math.floor((Date.now() - lastRefreshed.getTime()) / 60000);
      setRefreshMinutesAgo(diff);
    }, 30000);
    return () => clearInterval(timer);
  }, [lastRefreshed]);

  const handleManualRefresh = async () => {
    setLastRefreshed(new Date());
    setRefreshMinutesAgo(0);
    await queryClient.invalidateQueries();
  };

interface HealthComponentProbe {
  name: string;
  status: string;
  detail?: string;
}

interface HealthOverviewData {
  components?: HealthComponentProbe[];
}

interface DupesOverviewData {
  groups?: Array<{ user_id?: string; subscriptions?: unknown[] }>;
}

interface BudgetsOverviewData {
  reservations?: Array<{ stale?: boolean; [key: string]: unknown }>;
}

interface CreditsOverviewData {
  credits?: { remaining?: number | null };
}

  // Queries for warning notifications
  const healthQ = useQuery({
    queryKey: ["admin-health-overview"],
    queryFn: () => api.get<HealthOverviewData>("/admin/health/details").then((r) => r.data).catch(() => null),
    staleTime: 60_000,
    refetchInterval: 60_000,
  });

  const dupesQ = useQuery({
    queryKey: ["admin-sub-duplicates-overview"],
    queryFn: () => api.get<DupesOverviewData>("/admin/subscriptions/duplicates", { params: { check_provider: false } }).then((r) => r.data).catch(() => null),
    staleTime: 60_000,
  });

  const budgetsQ = useQuery({
    queryKey: ["admin-ai-budgets-overview"],
    queryFn: () => api.get<BudgetsOverviewData>("/admin/ai/budgets").then((r) => r.data).catch(() => null),
    staleTime: 60_000,
  });

  const creditsQ = useQuery({
    queryKey: ["admin-openrouter-credits-overview"],
    queryFn: () => api.get<CreditsOverviewData>("/admin/ai/providers/openrouter/credits").then((r) => r.data).catch(() => null),
    staleTime: 60_000,
  });

  // Calculate warnings
  const warnings: WarningItem[] = useMemo(() => {
    const list: WarningItem[] = [];

    // Health probes
    if (healthQ.data?.components) {
      healthQ.data.components.forEach((c: HealthComponentProbe) => {
        if (c.status === "down") {
          list.push({
            id: `health-down-${c.name}`,
            title: `Service Down: ${c.name}`,
            description: c.detail || "Health check failed probe",
            href: "/admin/health",
            severity: "critical",
          });
        } else if (c.status === "degraded") {
          list.push({
            id: `health-deg-${c.name}`,
            title: `Service Degraded: ${c.name}`,
            description: c.detail || "Component experiencing latency or errors",
            href: "/admin/health",
            severity: "warning",
          });
        }
      });
    }

    // Duplicate subscriptions
    if (dupesQ.data?.groups && dupesQ.data.groups.length > 0) {
      list.push({
        id: "dupe-subs",
        title: `${dupesQ.data.groups.length} Duplicate Subscriptions`,
        description: "Active overlapping mandates require review and cancellation.",
        href: "/admin/subscriptions/duplicates",
        severity: "warning",
      });
    }

    // Stale reservations
    if (budgetsQ.data?.reservations) {
      const staleCount = budgetsQ.data.reservations.filter((r) => r.stale).length;
      if (staleCount > 0) {
        list.push({
          id: "stale-res",
          title: `${staleCount} Stale AI Reservations`,
          description: "Uncommitted budget holds pending release.",
          href: "/admin/ai/budgets",
          severity: "warning",
        });
      }
    }

    // OpenRouter balance
    if (creditsQ.data?.credits?.remaining != null && creditsQ.data.credits.remaining <= 0) {
      list.push({
        id: "credits-zero",
        title: "OpenRouter Balance Depleted",
        description: `Remaining credits: $${Number(creditsQ.data.credits.remaining).toFixed(4)}`,
        href: "/admin/ai/providers",
        severity: "critical",
      });
    }

    return list;
  }, [healthQ.data, dupesQ.data, budgetsQ.data, creditsQ.data]);

  const currentNav = ADMIN_NAV.flatMap((g) => g.items.map((i) => ({ ...i, group: g.label }))).find((i) =>
    isActive(pathname, i.href)
  );

  const handleLogout = async () => {
    await logout();
    router.replace("/admin/login");
  };

  const userInitials = (user?.full_name || user?.email || "Admin")
    .split(/[\s@]/)
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0].toUpperCase())
    .join("");

  const renderNav = (isRail = false) => (
    <nav className="app-scroll min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-3 pb-6 pt-2 space-y-3.5" aria-label="Admin navigation">
      {ADMIN_NAV.map((group) => {
        // The group holding the current page is always shown open (derived at render, no effect needed).
        const isCollapsed = collapsedGroups[group.label] && !group.items.some((i) => isActive(pathname, i.href));
        const hasActiveItem = group.items.some((i) => isActive(pathname, i.href));
        return (
          <div key={group.label} className="space-y-0.5">
            {!isRail && (
              <button
                type="button"
                onClick={() => setCollapsedGroups((prev) => ({ ...prev, [group.label]: !prev[group.label] }))}
                className="w-full flex items-center justify-between px-2.5 mb-1 text-zinc-500 hover:text-zinc-300 transition-colors group"
                aria-expanded={!isCollapsed}
              >
                <span className="app-nav-label !p-0 !mb-0 flex items-center gap-1.5 text-[11px] font-medium text-zinc-500 tracking-wider uppercase">
                  {hasActiveItem && isCollapsed && (
                    <span className="h-1.5 w-1.5 rounded-full bg-zinc-300 shrink-0" />
                  )}
                  {group.label}
                </span>
                <ChevronDown
                  className={cn(
                    "h-3 w-3 text-zinc-600 group-hover:text-zinc-400 transition-transform duration-150",
                    isCollapsed && "-rotate-90"
                  )}
                />
              </button>
            )}

            {(!isCollapsed || isRail) && (
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const active = isActive(pathname, item.href);
                  const Icon = item.icon;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        title={isRail ? `${group.label}: ${item.label}` : undefined}
                        aria-current={active ? "page" : undefined}
                        className={cn("app-nav-item", isRail && "justify-center px-0")}
                      >
                        <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                        {!isRail && <span className="flex-1 truncate text-[13px] leading-5">{item.label}</span>}
                        {!isRail && item.badge && (
                          <span className="ml-auto text-[10px] font-mono px-1.5 py-0.2 rounded bg-white/[0.07] text-zinc-400 border border-white/5">
                            {item.badge}
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        );
      })}
    </nav>
  );

  return (
    <div className="app-shell admin-app dashboard-typography min-h-screen bg-[var(--app-sidebar)] text-white flex">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "hidden md:flex shrink-0 flex-col border-r border-[var(--app-border)] bg-[var(--app-sidebar)] sticky top-0 h-screen transition-[width] duration-200 z-30",
          railMode ? "w-[var(--app-sidebar-w-collapsed)]" : "w-[var(--app-sidebar-w)]"
        )}
      >
        {/* Brand Header */}
        <div className={cn("flex h-[var(--app-header-h)] shrink-0 items-center justify-between px-4", railMode && "md:justify-center md:px-0")}>
          <Link href="/admin" className="flex min-w-0 items-center gap-2.5 rounded-md" title="Applivo Admin">
            <Image src="/logo.webp" alt="Applivo" width={28} height={28} className="rounded-md object-contain shrink-0" />
            {!railMode && (
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="truncate text-[16px] font-medium tracking-tight text-white">Applivo</span>
                <span className="rounded px-1 text-[9px] font-medium leading-3 text-zinc-500 bg-white/[0.04] border border-white/[0.05]">
                  ADMIN
                </span>
              </div>
            )}
          </Link>
          <button
            onClick={() => setRailMode((r) => !r)}
            className={cn("app-icon-btn shrink-0", railMode && "hidden")}
            title={railMode ? "Expand sidebar" : "Collapse sidebar"}
            aria-label="Toggle sidebar collapse"
          >
            <PanelLeft className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        {/* Sidebar Search Bar */}
        <div className={cn("shrink-0 px-3 pb-2 pt-2", railMode && "px-2")}>
          {railMode ? (
            <button
              type="button"
              aria-label="Search navigation"
              title="Search (⌘K)"
              onClick={() => setSearchOpen(true)}
              className="app-icon-btn w-full"
            >
              <Search className="h-4 w-4" strokeWidth={1.75} />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="app-search w-full cursor-text hover:border-white/20"
            >
              <Search className="h-4 w-4 shrink-0 text-[var(--app-text-dim)]" strokeWidth={1.75} />
              <span className="flex-1 text-left text-[length:var(--fs-base)] text-[var(--app-text-dim)]">Search</span>
              <kbd className="shrink-0 text-[11px] text-[var(--app-text-dim)]">⌘K</kbd>
            </button>
          )}
        </div>

        {/* Navigation */}
        {renderNav(railMode)}

        {/* Pinned User Account Card */}
        <div className={cn("shrink-0 border-t border-[var(--app-border)] p-3", railMode && "px-1.5")}>
          <div
            className={cn(
              "flex items-center gap-2.5 p-1 rounded-md",
              railMode && "justify-center p-0"
            )}
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--sx-bg-2c2c2e)] text-[12px] font-semibold text-white">
              {userInitials}
            </div>
            {!railMode && (
              <div className="min-w-0 flex-1">
                <div className="truncate text-[length:var(--fs-base)] font-medium leading-5 text-white">
                  {user?.full_name || "Administrator"}
                </div>
                <div className="truncate text-[length:var(--fs-meta)] leading-4 text-[var(--app-text-dim)]">{user?.email}</div>
              </div>
            )}
            {!railMode && (
              <button
                onClick={handleLogout}
                className="app-icon-btn"
                title="Sign out"
                aria-label="Sign out"
              >
                <LogOut className="h-4 w-4" strokeWidth={1.75} />
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex animate-in fade-in duration-150">
          <div className="w-[var(--app-sidebar-w)] flex flex-col bg-[var(--app-sidebar)] border-r border-[var(--app-border)] shadow-2xl">
            <div className="flex items-center justify-between px-4 h-[var(--app-header-h)]">
              <div className="flex items-center gap-2.5">
                <Image src="/logo.webp" alt="Applivo" width={28} height={28} className="rounded-md object-contain" />
                <span className="text-[16px] font-medium tracking-tight text-white">Applivo</span>
                <span className="rounded px-1 text-[9px] font-mono font-medium leading-3 text-zinc-400 bg-white/[0.06] border border-white/10">
                  ADMIN
                </span>
              </div>
              <button
                onClick={() => setMobileOpen(false)}
                className="p-1 rounded-md text-zinc-400 hover:text-white"
                aria-label="Close menu"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {renderNav(false)}
            <div className="p-3 border-t border-[var(--app-border)]">
              <button
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 h-8 px-3 rounded-md text-[13px] text-zinc-300 hover:text-rose-400 bg-white/[0.03] border border-white/[0.06]"
              >
                <LogOut className="h-4 w-4" strokeWidth={1.75} /> Sign out
              </button>
            </div>
          </div>
          <div className="flex-1 bg-black/70 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="app-header sticky top-0 z-40 flex h-[var(--app-header-h)] shrink-0 items-center justify-between gap-3 bg-[var(--app-header)] border-b border-[var(--app-border)] px-4 md:px-6">
          {/* Breadcrumbs & Mobile toggle */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              className="md:hidden p-1.5 -ml-1 text-zinc-400 hover:text-white rounded-md hover:bg-white/[0.05]"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu className="h-4 w-4" strokeWidth={1.75} />
            </button>
            <nav className="flex items-center gap-2 text-[13px] leading-5 truncate" aria-label="Breadcrumb">
              <span className="text-[var(--app-text-dim)] font-normal">{currentNav?.group ?? "Admin"}</span>
              <span className="text-zinc-600">/</span>
              <span className="text-white font-normal">{currentNav?.label ?? "Overview"}</span>
            </nav>
          </div>

          {/* Right Toolbar */}
          <div className="flex items-center gap-2.5">
            {/* Search ⌘K */}
            <button
              onClick={() => setSearchOpen(true)}
              className="app-btn text-[var(--app-text-dim)]"
              aria-label="Open command palette"
            >
              <Search className="h-3.5 w-3.5 text-zinc-400" strokeWidth={1.75} />
              <span className="hidden sm:inline">Search...</span>
              <kbd className="hidden md:inline-flex items-center text-[10px] font-mono text-zinc-400 border border-white/10 rounded px-1.5 py-0.2 bg-black/40">
                ⌘K
              </kbd>
            </button>

            {/* Refreshed info + manual refresh */}
            <div className="hidden lg:flex items-center gap-1.5 text-[12px] text-zinc-500">
              <Clock className="h-3.5 w-3.5 text-zinc-600" />
              <span>
                {refreshMinutesAgo === 0 ? "Refreshed just now" : `Refreshed ${refreshMinutesAgo}m ago`}
              </span>
              <button
                onClick={handleManualRefresh}
                className="h-7 w-7 flex items-center justify-center rounded-md text-zinc-500 hover:text-zinc-300 hover:bg-white/5 transition-colors"
                title="Refresh all data"
                aria-label="Refresh data"
              >
                <RefreshCw className="h-3.5 w-3.5" />
              </button>
            </div>

            <ThemeToggle />

            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => setNotificationsOpen((o) => !o)}
                className="app-icon-btn relative"
                aria-label="Notifications"
                aria-expanded={notificationsOpen}
              >
                <Bell className="h-4 w-4" strokeWidth={1.75} />
                {warnings.length > 0 && (
                  <span className="absolute top-1.5 right-1.5 flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500" />
                  </span>
                )}
              </button>

              {/* Notification Popover */}
              {notificationsOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setNotificationsOpen(false)} />
                  <div className="absolute right-0 mt-1.5 w-80 sm:w-88 rounded-xl border border-white/10 bg-[var(--app-card)] p-3 shadow-2xl z-50 animate-in fade-in slide-in-from-top-1 duration-150">
                    <div className="flex items-center justify-between px-2 py-1 border-b border-white/[0.06] mb-1.5">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[13.5px] font-semibold text-white">Alerts & Warnings</span>
                        <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-white/[0.08] text-zinc-400">
                          {warnings.length}
                        </span>
                      </div>
                      <span className="text-[11px] text-zinc-500">Live checks</span>
                    </div>

                    <div className="max-h-72 overflow-y-auto space-y-1">
                      {warnings.length === 0 ? (
                        <div className="py-4 text-center text-zinc-500 flex flex-col items-center">
                          <CheckCircle2 className="h-5 w-5 text-emerald-500/80 mb-1.5" />
                          <p className="text-[13px] text-zinc-300 font-medium">All systems normal</p>
                          <p className="text-[11.5px] text-zinc-500">No unresolved warnings or duplicates</p>
                        </div>
                      ) : (
                        warnings.map((w) => (
                          <Link
                            key={w.id}
                            href={w.href}
                            onClick={() => setNotificationsOpen(false)}
                            className="block p-2 rounded-lg bg-white/[0.02] hover:bg-white/[0.06] border border-white/[0.04] transition-colors"
                          >
                            <div className="flex items-start gap-2">
                              {w.severity === "critical" ? (
                                <AlertCircle className="h-3.5 w-3.5 text-rose-400 shrink-0 mt-0.5" />
                              ) : (
                                <AlertTriangle className="h-3.5 w-3.5 text-amber-400 shrink-0 mt-0.5" />
                              )}
                              <div className="min-w-0 flex-1">
                                <div className="text-[13px] font-medium text-zinc-200">{w.title}</div>
                                <div className="text-[11.5px] text-zinc-400 mt-0.5 line-clamp-2">
                                  {w.description}
                                </div>
                              </div>
                            </div>
                          </Link>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* User app link */}
            <Link
              href="/dashboard"
              className="app-btn hidden sm:inline-flex"
            >
              <span>User App</span>
              <ExternalLink className="h-3.5 w-3.5 opacity-60" />
            </Link>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 min-w-0 overflow-x-hidden bg-[var(--app-bg)] px-4 md:px-6 pt-4 pb-10 space-y-5">
          {children}
        </main>

        <CommandPalette open={searchOpen} onClose={() => setSearchOpen(false)} />
      </div>
    </div>
  );
}
