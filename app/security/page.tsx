import { redirect } from "next/navigation";

// The Security page moved into the settings.
export default function Page() {
  redirect("/settings?tab=privacy");
}
