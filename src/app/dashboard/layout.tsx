import { Suspense } from "react";

import { DashboardNav } from "@/components/dashboard/dashboard-nav";
import { RequireAuth } from "@/components/require-auth";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequireAuth>
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 md:grid-cols-[12rem_1fr]">
        <aside className="min-w-0">
          <Suspense>
            <DashboardNav />
          </Suspense>
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
    </RequireAuth>
  );
}
