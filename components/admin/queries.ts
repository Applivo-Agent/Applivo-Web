import { api } from "@/lib/api";

// Reads that more than one admin surface needs. The header bell asks for these on every page, so sharing the
// query key means the page that shows the same data reuses the answer instead of requesting it a second time.
const get = <T,>(url: string, params?: Record<string, unknown>) => () => api.get<T>(url, { params }).then((r) => r.data);

export const healthQuery = <T,>() => ({ queryKey: ["admin-health"], queryFn: get<T>("/admin/health/details"), staleTime: 30_000 });
export const healthIncidentsQuery = <T,>() => ({ queryKey: ["admin-health-incidents"], queryFn: get<T>("/admin/health/incidents"), staleTime: 30_000 });
export const healthHistoryQuery = <T,>(component: string) => ({
  queryKey: ["admin-health-history", component],
  queryFn: get<T>("/admin/health/history", { component, hours: 24 }),
  staleTime: 5 * 60_000,
});
export const duplicatesQuery = <T,>(checkProvider: boolean) => ({
  queryKey: ["admin-sub-duplicates", checkProvider],
  queryFn: get<T>("/admin/subscriptions/duplicates", { check_provider: checkProvider }),
});
export const budgetsQuery = <T,>() => ({ queryKey: ["admin-ai-budgets"], queryFn: get<T>("/admin/ai/budgets") });
export const creditsQuery = <T,>() => ({
  queryKey: ["admin-openrouter-credits"],
  queryFn: get<T>("/admin/ai/providers/openrouter/credits"),
  staleTime: 60_000,
});
