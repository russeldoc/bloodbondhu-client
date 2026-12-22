"use client";

import Link from "next/link";

import { useAuth } from "@/components/auth-provider";
import { RequestTable } from "@/components/dashboard/request-table";
import { useApi } from "@/hooks/use-api";
import type { DonationRequest } from "@/lib/requests";

export default function DashboardPage() {
  const { user } = useAuth();
  const { data, error, loading, reload } = useApi<{ donationRequests: DonationRequest[] }>(
    "/donation-requests/my?limit=3",
    true,
  );
  const requests = data?.donationRequests ?? [];

  return (
    <>
      <h1 className="text-3xl font-bold">Welcome, {user?.name}</h1>
      {loading && !data && <p className="mt-6 text-muted-foreground">Loading...</p>}
      {error && <p role="alert" className="mt-6 text-destructive">{error}</p>}
      {requests.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-4 text-xl font-semibold">Your recent requests</h2>
          <RequestTable requests={requests} onChanged={reload} />
          <Link href="/dashboard/requests" className="mt-4 inline-block font-semibold text-primary underline">
            View all my requests
          </Link>
        </section>
      )}
    </>
  );
}
