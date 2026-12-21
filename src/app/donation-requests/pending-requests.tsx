"use client";

import Link from "next/link";
import { useState } from "react";

import { Pager } from "@/components/pager";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useApi } from "@/hooks/use-api";
import { formatDate, type Pagination, type PublicRequest } from "@/lib/requests";

export function PendingRequests() {
  const [page, setPage] = useState(1);
  const { data, error, loading, reload } = useApi<{
    donationRequests: PublicRequest[];
    pagination: Pagination;
  }>(`/donation-requests/public?page=${page}&limit=9`);

  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold">Pending donation requests</h1>

      {loading && <p className="mt-6 text-muted-foreground">Loading...</p>}
      {error && (
        <div className="mt-6">
          <p role="alert" className="text-destructive">{error}</p>
          <Button variant="outline" className="mt-2" onClick={reload}>Try again</Button>
        </div>
      )}
      {!loading && data?.donationRequests.length === 0 && (
        <p className="mt-6 text-muted-foreground">There are no pending requests right now.</p>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data?.donationRequests.map((request) => (
          <Card key={request.id}>
            <CardHeader>
              <CardTitle className="flex items-center justify-between gap-2">
                {request.recipientName}
                <span className="rounded-full bg-primary px-3 py-1 text-sm text-primary-foreground">
                  {request.bloodGroup}
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-1 text-sm">
              <p>{request.recipientUpazila}, {request.recipientDistrict}</p>
              <p>{formatDate(request.donationDate)} at {request.donationTime}</p>
              <Link href={`/donation-requests/${request.id}`} className="mt-3 font-semibold text-primary underline">
                View details
              </Link>
            </CardContent>
          </Card>
        ))}
      </div>

      <Pager pagination={data?.pagination} onChange={setPage} />
    </section>
  );
}
