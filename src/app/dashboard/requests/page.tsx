import type { Metadata } from "next";

import { MyRequests } from "./my-requests";

export const instant = false;
export const metadata: Metadata = { title: "My requests" };

export default function MyRequestsPage() {
  return <MyRequests />;
}
