"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import axios from "axios";
import { API_BASE } from "@/lib/api";

/** Sends every page except the admin panel and the maintenance page itself to /maintenance while Maintenance Mode
 *  is on. Static pages (home, pricing, docs, blog) never call the API, so the 503 redirect alone would miss them. */
export function MaintenanceGuard() {
  const pathname = usePathname() || "/";

  useEffect(() => {
    if (pathname.startsWith("/admin") || pathname.startsWith("/maintenance")) return;
    let stop = false;
    const check = () =>
      axios
        .get<{ maintenance: boolean }>(`${API_BASE}/api/maintenance`, { timeout: 6000 })
        .then((r) => {
          if (!stop && r.data.maintenance) {
            window.location.replace("/maintenance?next=" + encodeURIComponent(pathname + window.location.search));
          }
        })
        .catch(() => {});
    check();
    const id = setInterval(check, 60_000);
    return () => {
      stop = true;
      clearInterval(id);
    };
  }, [pathname]);

  return null;
}
