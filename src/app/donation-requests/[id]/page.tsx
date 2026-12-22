import type { Metadata } from "next";
import { Suspense } from "react";

import { RequireAuth } from "@/components/require-auth";

import { RequestDetails } from "./request-details";

export const instant = false;
export const metadata: Metadata = { title: "Request details" };

export default function RequestDetailsPage() {
  return (
    // The id is only known at request time, so reading it needs Suspense.
    <Suspense fallback={<p className="p-10 text-center">Loading...</p>}>
      <RequireAuth>
        <RequestDetails />
      </RequireAuth>
    </Suspense>
  );
}
