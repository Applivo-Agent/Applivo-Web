/* One list drives the Settings Center navigation AND its search. Search entries point at real controls only: every `anchor` is a
 * data-setting-id that exists in that category's page (verified in the browser test), so a result always lands on something. */

export type CategoryId =
  | "general" | "account" | "appearance" | "notifications" | "privacy" | "job-preferences" | "autofill" | "ai"
  | "extension" | "integrations" | "billing" | "data" | "shortcuts" | "help";

export interface Category { id: CategoryId; label: string; description: string; group: string }

export const CATEGORIES: Category[] = [
  { id: "general", label: "General", group: "Preferences", description: "Time zone, language and how times are shown." },
  { id: "account", label: "Account", group: "Preferences", description: "Your name, email and signing out." },
  { id: "appearance", label: "Appearance", group: "Preferences", description: "Theme, density and motion." },
  { id: "notifications", label: "Notifications", group: "Preferences", description: "Where Applivo sends alerts." },
  { id: "privacy", label: "Privacy & Security", group: "Security", description: "Password, sessions and what Applivo stores." },
  { id: "job-preferences", label: "Job Preferences", group: "Job search", description: "What you're looking for, used in matching." },
  { id: "autofill", label: "Applications & Autofill", group: "Job search", description: "Resume, saved answers and the assistant." },
  { id: "ai", label: "AI Preferences", group: "Job search", description: "How AI uses your information." },
  { id: "extension", label: "Browser Extension", group: "Connections", description: "Connection, supported sites and tracking." },
  { id: "integrations", label: "Integrations", group: "Connections", description: "Connected services." },
  { id: "billing", label: "Subscription & Billing", group: "Account", description: "Your plan, status and usage." },
  { id: "data", label: "Data & Export", group: "Account", description: "Download a copy of your data." },
  { id: "shortcuts", label: "Keyboard Shortcuts", group: "Help", description: "Shortcuts that work in Applivo." },
  { id: "help", label: "Help & About", group: "Help", description: "Docs, troubleshooting and diagnostics." },
];

export interface SearchEntry { tab: CategoryId; anchor: string; label: string; keywords: string }

export const SEARCH_INDEX: SearchEntry[] = [
  { tab: "general", anchor: "timezone", label: "Time zone", keywords: "timezone date time region" },
  { tab: "general", anchor: "language", label: "Language", keywords: "english locale" },
  { tab: "general", anchor: "time-format", label: "24-hour time", keywords: "clock time format 12 hour" },
  { tab: "general", anchor: "general-reset", label: "Reset preferences", keywords: "defaults restore clear settings" },
  { tab: "account", anchor: "account-name", label: "Display name", keywords: "name profile rename" },
  { tab: "account", anchor: "account-email", label: "Email address", keywords: "email sign in address" },
  { tab: "account", anchor: "account-signout", label: "Sign out", keywords: "logout log out" },
  { tab: "account", anchor: "account-delete", label: "Delete account", keywords: "remove close deactivate" },
  { tab: "appearance", anchor: "theme", label: "Theme", keywords: "light dark system appearance colour color mode" },
  { tab: "appearance", anchor: "density", label: "Density", keywords: "compact comfortable spacious spacing layout" },
  { tab: "appearance", anchor: "motion", label: "Smooth transitions", keywords: "animation reduced motion" },
  { tab: "notifications", anchor: "notif-email", label: "Email notifications", keywords: "email alerts delivery" },
  { tab: "notifications", anchor: "notif-telegram", label: "Telegram notifications", keywords: "telegram alerts chat" },
  { tab: "notifications", anchor: "notif-test", label: "Send a test notification", keywords: "test message" },
  { tab: "privacy", anchor: "password", label: "Change password", keywords: "password security sign in" },
  { tab: "privacy", anchor: "sessions", label: "Active sessions", keywords: "devices sign out other browsers" },
  { tab: "privacy", anchor: "privacy-data", label: "What Applivo stores", keywords: "privacy data collection" },
  { tab: "privacy", anchor: "privacy-extension", label: "Extension permissions", keywords: "permissions browser extension access" },
  { tab: "job-preferences", anchor: "roles", label: "Target roles", keywords: "job titles keywords desired roles" },
  { tab: "job-preferences", anchor: "locations", label: "Preferred locations", keywords: "location city remote" },
  { tab: "job-preferences", anchor: "experience", label: "Experience level", keywords: "entry senior intern level seniority" },
  { tab: "autofill", anchor: "default-resume", label: "Default resume", keywords: "resume cv primary" },
  { tab: "autofill", anchor: "ext-assistant", label: "Show the Applivo assistant", keywords: "floating assistant autofill detection" },
  { tab: "autofill", anchor: "ext-tracking", label: "Save applications to my dashboard", keywords: "track tracking sync applications" },
  { tab: "autofill", anchor: "application-answers", label: "Saved application answers", keywords: "availability notice period stipend relocate declarations autofill" },
  { tab: "autofill", anchor: "autofill-submit", label: "Submitting an application", keywords: "confirmation final submission review" },
  { tab: "ai", anchor: "ai-use", label: "How AI uses your information", keywords: "ai privacy data" },
  { tab: "ai", anchor: "ai-resume", label: "Resume for AI tasks", keywords: "resume ai default" },
  { tab: "ai", anchor: "ai-tone", label: "Cover letter tone", keywords: "tone style writing cover letter" },
  { tab: "extension", anchor: "ext-connection", label: "Extension connection", keywords: "connect disconnect reconnect status version test" },
  { tab: "extension", anchor: "ext-assistant", label: "Show the Applivo assistant", keywords: "floating assistant job page detection" },
  { tab: "extension", anchor: "ext-tracking", label: "Save applications to my dashboard", keywords: "track tracking synchronization" },
  { tab: "extension", anchor: "ext-sites", label: "Supported sites", keywords: "platforms linkedin indeed internshala naukri wellfound greenhouse lever workday" },
  { tab: "extension", anchor: "ext-access", label: "Extension access", keywords: "plan entitlement subscription" },
  { tab: "extension", anchor: "ext-reset", label: "Reset extension preferences", keywords: "defaults" },
  { tab: "integrations", anchor: "integrations-extension", label: "Chrome extension", keywords: "browser integration" },
  { tab: "integrations", anchor: "integrations-list", label: "Connected services", keywords: "connections calendar google github slack" },
  { tab: "billing", anchor: "plan", label: "Current plan", keywords: "subscription billing renewal expiry status" },
  { tab: "billing", anchor: "usage", label: "Today's usage", keywords: "quota limit applications" },
  { tab: "billing", anchor: "billing-manage", label: "Manage subscription", keywords: "upgrade renew cancel invoices payment" },
  { tab: "data", anchor: "export-mydata", label: "Download all my data", keywords: "export json profile backup" },
  { tab: "data", anchor: "export-applications", label: "Export applications", keywords: "csv download" },
  { tab: "data", anchor: "export-jobs", label: "Export jobs", keywords: "csv download" },
  { tab: "data", anchor: "export-resumes", label: "Download resumes", keywords: "resume files" },
  { tab: "data", anchor: "data-delete", label: "Delete data", keywords: "remove erase" },
  { tab: "shortcuts", anchor: "shortcuts-nav", label: "Keyboard shortcuts", keywords: "keys hotkeys search command k" },
  { tab: "help", anchor: "help-docs", label: "Documentation and support", keywords: "docs contact feedback help" },
  { tab: "help", anchor: "help-trouble", label: "Troubleshooting", keywords: "problem fix not working" },
  { tab: "help", anchor: "help-diagnostics", label: "Connection diagnostics", keywords: "debug copy support" },
];

export function searchSettings(query: string): SearchEntry[] {
  const tokens = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!tokens.length) return [];
  const label = (id: CategoryId) => CATEGORIES.find((c) => c.id === id)?.label.toLowerCase() ?? "";
  return SEARCH_INDEX
    .map((e) => {
      const hay = `${e.label} ${e.keywords} ${label(e.tab)}`.toLowerCase();
      if (!tokens.every((t) => hay.includes(t))) return null;
      return { e, score: tokens.reduce((s, t) => s + (e.label.toLowerCase().startsWith(t) ? 3 : e.label.toLowerCase().includes(t) ? 2 : 1), 0) };
    })
    .filter((x): x is { e: SearchEntry; score: number } => !!x)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.e)
    .slice(0, 8);
}
