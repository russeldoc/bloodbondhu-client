"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useApi } from "@/hooks/use-api";

const PERIODS = ["daily", "weekly", "monthly"] as const;
const HELP = { daily: "last 30 days", weekly: "last 12 weeks", monthly: "last 12 months" };

export function RequestChart() {
  const [period, setPeriod] = useState<(typeof PERIODS)[number]>("daily");
  const { data, error, loading } = useApi<{ data: { date: string; count: number }[] }>(
    `/dashboard/request-chart?period=${period}`,
    true,
  );
  const points = data?.data ?? [];
  const max = Math.max(1, ...points.map((point) => point.count));

  return (
    <Card className="mt-8">
      <CardContent>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold">New donation requests</h2>
            <p className="text-sm text-muted-foreground">{HELP[period]}. Days with none are left out.</p>
          </div>
          <div className="flex gap-2">
            {PERIODS.map((option) => (
              <Button
                key={option}
                variant={option === period ? "default" : "outline"}
                aria-pressed={option === period}
                onClick={() => setPeriod(option)}
              >
                {option}
              </Button>
            ))}
          </div>
        </div>

        {loading && !data && <p className="mt-6 text-muted-foreground">Loading...</p>}
        {error && <p role="alert" className="mt-6 text-destructive">{error}</p>}
        {data && points.length === 0 && <p className="mt-6 text-muted-foreground">No requests in this period.</p>}

        {points.length > 0 && (
          <div className="mt-6 overflow-x-auto">
            <ul className="flex h-56 min-w-max items-end gap-2" aria-label="Requests per period">
              {points.map((point) => (
                <li key={point.date} className="flex h-full w-10 flex-col justify-end text-center text-xs">
                  <span>{point.count}</span>
                  <span
                    className="mt-1 block rounded-t bg-primary"
                    style={{ height: `${(point.count / max) * 75}%` }}
                  />
                  <span className="mt-1 text-muted-foreground">
                    {new Date(`${point.date}T00:00:00Z`).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      timeZone: "UTC",
                    })}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
