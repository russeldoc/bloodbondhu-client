import type { Metadata } from "next";

import { DashboardHome } from "./dashboard-home";

export const metadata: Metadata = { title: "Dashboard" };
export const instant = false;

export default function DashboardPage() {
  return <DashboardHome />;
}
