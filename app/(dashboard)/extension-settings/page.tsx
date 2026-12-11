import { redirect } from "next/navigation";

/** The extension settings now live in the Settings Center. Old links keep working. */
export default function ExtensionSettingsRedirect() {
  redirect("/settings?tab=extension");
}
