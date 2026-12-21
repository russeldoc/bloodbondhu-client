import type { Metadata } from "next";

import { PendingRequests } from "./pending-requests";

export const metadata: Metadata = { title: "Donation requests" };

export default function DonationRequestsPage() {
  return <PendingRequests />;
}
