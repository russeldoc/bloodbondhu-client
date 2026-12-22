"use client";

import { useAuth } from "@/components/auth-provider";
import { DonorHome } from "@/components/dashboard/donor-home";
import { StaffHome } from "@/components/dashboard/staff-home";

export default function DashboardPage() {
  const { user } = useAuth();

  if (!user) return null;
  return user.role === "donor" ? <DonorHome /> : <StaffHome />;
}
