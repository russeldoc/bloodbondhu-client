"use client";

import { useState } from "react";

import { Pager } from "@/components/pager";
import { Card, CardContent } from "@/components/ui/card";
import { useApi } from "@/hooks/use-api";
import { formatDate, type Pagination } from "@/lib/requests";

interface DonationRecord {
  id: string;
  requestId: string;
  donatedAt: string;
  recipientName: string;
  hospitalName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  bloodGroup: string;
}

interface History {
  donor: { id: string; name: string; bloodGroup?: string };
  summary: {
    totalDonations: number;
    lastDonationAt: string | null;
    nextEligibleAt: string | null;
    eligibleNow: boolean;
  };
  donations: DonationRecord[];
  pagination: Pagination;
}

const day = (value: string) =>
  new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Dhaka",
  });

interface Props {
  /** API path, for example /users/me/donations. */
  endpoint: string;
  /** Show the donor's name when an admin views someone else. */
  showDonorName?: boolean;
}

export function DonationHistory({ endpoint, showDonorName = false }: Props) {
  const [page, setPage] = useState(1);
  const { data, error, loading } = useApi<History>(`${endpoint}?page=${page}&limit=10`, true);

  if (!data) {
    return <p className={error ? "text-destructive" : "text-muted-foreground"}>{loading ? "Loading..." : error}</p>;
  }

  const { summary, donations, donor } = data;
  const cards = [
    ["Total donations", summary.totalDonations.toLocaleString()],
    ["Last donated", summary.lastDonationAt ? day(summary.lastDonationAt) : "Never"],
    [
      "Can donate again",
      summary.eligibleNow ? "Now" : summary.nextEligibleAt ? day(summary.nextEligibleAt) : "-",
    ],
  ];

  return (
    <>
      <h1 className="text-2xl font-bold">
        {showDonorName ? `Donations by ${donor.name}` : "My donations"}
      </h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {cards.map(([label, value]) => (
          <Card key={label}>
            <CardContent>
              <p className="text-sm text-muted-foreground">{label}</p>
              <p className="mt-1 text-xl font-bold">{value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {donations.length === 0 ? (
        <p className="mt-6 text-muted-foreground">
          No donations recorded yet. A donation appears here after the requester marks an accepted request as done.
        </p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-lg border">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <thead className="bg-muted">
              <tr>
                {["Donated on", "Recipient", "Hospital", "Location", "Blood"].map((heading) => (
                  <th key={heading} className="p-3 font-semibold">{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {donations.map((record) => (
                <tr key={record.id} className="border-t">
                  <td className="p-3">{day(record.donatedAt)}</td>
                  <td className="p-3">{record.recipientName}</td>
                  <td className="p-3">{record.hospitalName}</td>
                  <td className="p-3">{record.recipientUpazila}, {record.recipientDistrict}</td>
                  <td className="p-3">{record.bloodGroup}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pager pagination={data.pagination} onChange={setPage} />
    </>
  );
}
