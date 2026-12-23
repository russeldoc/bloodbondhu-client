import type { Metadata } from "next";

import { DonationHistory } from "@/components/dashboard/donation-history";

export const instant = false;
export const metadata: Metadata = { title: "My donations" };

export default function MyDonationsPage() {
  return <DonationHistory endpoint="/users/me/donations" />;
}
