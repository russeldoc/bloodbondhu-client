import type { Metadata } from "next";
import { Suspense } from "react";

import { RequireAuth } from "@/components/require-auth";

import { PaymentResult } from "./payment-result";

export const instant = false;
export const metadata: Metadata = { title: "Payment" };

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<p className="p-10 text-center">Loading...</p>}>
      <RequireAuth>
        <PaymentResult />
      </RequireAuth>
    </Suspense>
  );
}
