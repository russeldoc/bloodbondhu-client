import type { Metadata } from "next";

import { RequireAuth } from "@/components/require-auth";

import { AllRequests } from "./all-requests";

export const instant = false;
export const metadata: Metadata = { title: "All requests" };

export default function AllRequestsPage() {
  return (
    <RequireAuth roles={["admin", "volunteer"]}>
      <AllRequests />
    </RequireAuth>
  );
}
