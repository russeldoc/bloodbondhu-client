import type { Metadata } from "next";
import { Suspense } from "react";

import { RequireAuth } from "@/components/require-auth";

import { Funding } from "./funding";

export const instant = false;
export const metadata: Metadata = { title: "Funding" };

export default function FundingPage() {
  return (
    // Funding reads the query string, which is only known at request time.
    <Suspense fallback={<p className="p-10 text-center">Loading...</p>}>
      <RequireAuth>
        <Funding />
      </RequireAuth>
    </Suspense>
  );
}
