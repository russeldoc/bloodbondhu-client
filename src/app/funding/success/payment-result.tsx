"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { useApi } from "@/hooks/use-api";

export function PaymentResult() {
  const sessionId = useSearchParams().get("session_id");
  // The server asks Stripe directly, so a delayed webhook cannot hide a payment.
  const { data, error, loading } = useApi<{ payment: { paid: boolean } }>(
    sessionId ? `/payments/checkout-session/${encodeURIComponent(sessionId)}` : null,
    true,
  );

  let message = "Confirming your payment...";
  if (!sessionId) message = "No payment was found.";
  else if (error) message = error;
  else if (!loading && data) {
    message = data.payment.paid
      ? "Thank you! Your contribution was received."
      : "Your payment has not been completed yet. If you were charged, check again in a moment.";
  }

  return (
    <section className="mx-auto max-w-xl px-4 py-16 text-center">
      <h1 className="text-3xl font-bold">Payment</h1>
      <p className="mt-4" role="status">{message}</p>
      <Link href="/funding" className="mt-6 inline-block font-semibold text-primary underline">
        Back to funding
      </Link>
    </section>
  );
}
