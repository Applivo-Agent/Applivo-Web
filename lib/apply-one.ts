import { extApi } from "@/lib/api";
import type { StartReply } from "@/lib/extension-bridge";

/** Sites where Applivo applies by itself (RUN_PLATFORMS on the server). On the others the user applies on the site. */
const RUN_SITES = new Set(["internshala"]);
export const canRun = (source?: string | null) => RUN_SITES.has((source ?? "").toLowerCase());

const WHY: Record<string, string> = {
  no_response: "The Applivo extension did not answer. Install or switch it on, reload this page and try again.",
  not_installed: "The Applivo extension did not answer. Install or switch it on, reload this page and try again.",
  server_not_configured: "The extension is not connected to your account. Connect it first.",
  not_connected: "The extension is not connected to your account. Connect it first.",
  http_401: "The extension was disconnected. Connect it again.",
  already_running: "A run is already in progress. Stop it first.",
  subscription_required: "An active plan is needed to apply.",
};

/** A run with this one application. The extension asks for a final "Start" on the page before anything is opened. */
export async function applyToOne(id: string, startRun: (runId: string) => Promise<StartReply>): Promise<{ ok: boolean; message: string }> {
  let runId: string;
  try {
    runId = (await extApi.createRun({ application_ids: [id], mode: "auto_submit", acknowledge_auto_submit: true })).data.id;
  } catch (err) {
    const d = (err as { response?: { data?: { detail?: { message?: string } | string } } }).response?.data?.detail;
    return { ok: false, message: (typeof d === "string" ? d : d?.message) || "Could not start this application." };
  }
  const res = await startRun(runId);
  if (res.ok) return { ok: true, message: "" };
  await extApi.cancelRun(runId).catch(() => {});          // never leave a run behind that nothing is working on
  return { ok: false, message: WHY[res.error ?? ""] ?? "The extension could not start this application." };
}
