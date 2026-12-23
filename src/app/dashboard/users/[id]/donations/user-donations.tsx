"use client";

import Link from "next/link";
import { useParams } from "next/navigation";

import { DonationHistory } from "@/components/dashboard/donation-history";

export function UserDonations() {
  const { id } = useParams<{ id: string }>();

  return (
    <>
      <Link href="/dashboard/users" className="mb-4 inline-block text-sm text-primary underline">
        Back to users
      </Link>
      <DonationHistory endpoint={`/users/${encodeURIComponent(id)}/donations`} showDonorName />
    </>
  );
}
