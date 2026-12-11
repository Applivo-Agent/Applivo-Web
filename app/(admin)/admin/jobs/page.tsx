import { AdminConsole } from "@/components/admin/admin-console";
import { ScraperHealth } from "@/components/admin/scraper-health";

export default function Page() {
  return (
    <>
      <ScraperHealth />
      <AdminConsole tab="jobs" />
    </>
  );
}
