"use client";

import { RequestChart } from "@/components/dashboard/request-chart";
import { useAuth } from "@/components/auth-provider";
import { Card, CardContent } from "@/components/ui/card";
import { useApi } from "@/hooks/use-api";

interface Stats {
  totalUsers: number;
  totalDonors: number;
  totalDonationRequests: number;
  requestsByStatus: Record<string, number>;
  totalFunding: number;
  currency: string;
}

export function StaffHome() {
  const { user } = useAuth();
  const { data, error, loading } = useApi<{ stats: Stats }>("/dashboard/stats", true);
  const stats = data?.stats;

  const cards = stats && [
    ["Total users", stats.totalUsers.toLocaleString()],
    ["Donors", stats.totalDonors.toLocaleString()],
    ["Donation requests", stats.totalDonationRequests.toLocaleString()],
    [
      "Funding received",
      new Intl.NumberFormat("en-BD", { style: "currency", currency: stats.currency.toUpperCase() }).format(
        stats.totalFunding,
      ),
    ],
  ];

  return (
    <>
      <h1 className="text-3xl font-bold">Welcome, {user?.name}</h1>
      {loading && !stats && <p className="mt-6 text-muted-foreground">Loading...</p>}
      {error && <p role="alert" className="mt-6 text-destructive">{error}</p>}
      {cards && (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {cards.map(([label, value]) => (
            <Card key={label}>
              <CardContent>
                <p className="text-sm text-muted-foreground">{label}</p>
                <p className="mt-1 text-2xl font-bold">{value}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
      {stats && (
        <p className="mt-4 text-sm text-muted-foreground">
          Pending {stats.requestsByStatus.pending} · In progress {stats.requestsByStatus.inprogress} · Done{" "}
          {stats.requestsByStatus.done} · Canceled {stats.requestsByStatus.canceled}
        </p>
      )}
      <RequestChart />
    </>
  );
}
