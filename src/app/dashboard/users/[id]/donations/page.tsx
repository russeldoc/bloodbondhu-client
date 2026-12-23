import type { Metadata } from "next";
import { Suspense } from "react";

import { RequireAuth } from "@/components/require-auth";

import { UserDonations } from "./user-donations";

export const instant = false;
export const metadata: Metadata = { title: "User donations" };

export default function UserDonationsPage() {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <RequireAuth roles={["admin"]}>
        <UserDonations />
      </RequireAuth>
    </Suspense>
  );
}
