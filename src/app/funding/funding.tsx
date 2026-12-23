"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";

import { Pager } from "@/components/pager";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useApi } from "@/hooks/use-api";
import { api } from "@/lib/api";
import { formatMoney } from "@/lib/money";
import type { Pagination } from "@/lib/requests";

interface FundingRecord {
  id: string;
  contributorName: string;
  amount: number;
  currency: string;
  fundedAt: string;
}

export function Funding() {
  const canceled = useSearchParams().get("canceled") === "true";
  const [page, setPage] = useState(1);
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const [redirecting, setRedirecting] = useState(false);
  const { data, error: loadError, loading } = useApi<{
    fundings: FundingRecord[];
    pagination: Pagination;
    totalAmount: number;
    currency: string;
    scope: "all" | "own";
  }>(`/fundings?page=${page}&limit=10`, true);

  async function give(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setRedirecting(true);
    try {
      const { checkout } = await api<{ checkout: { url: string } }>("/payments/checkout-session", {
        method: "POST",
        auth: true,
        body: { amount: Number(amount) },
      });
      // Payment happens on Stripe's own page.
      window.location.assign(checkout.url);
    } catch (caught) {
      setError((caught as Error).message);
      setRedirecting(false);
    }
  }

  return (
    <section className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-3xl font-bold">Funding</h1>
      <p className="mt-2 text-muted-foreground">
        Contributions help keep BloodBondhu running.
        {data && (
          <>
            {" "}
            {data.scope === "all" ? "Total raised" : "Your total contributions"}:{" "}
            <strong>{formatMoney(data.totalAmount, data.currency)}</strong>.
          </>
        )}
      </p>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Give funds</CardTitle>
        </CardHeader>
        <CardContent>
          {canceled && <p className="mb-4 text-sm">The payment was canceled. You were not charged.</p>}
          <form onSubmit={give} className="flex flex-wrap items-end gap-4">
            <div className="grid gap-2">
              <Label htmlFor="amount">Amount (BDT, minimum 100)</Label>
              <Input
                id="amount"
                type="number"
                min={100}
                max={500000}
                step="0.01"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                required
              />
            </div>
            <Button type="submit" disabled={redirecting}>
              {redirecting ? "Opening payment page..." : "Give funds"}
            </Button>
          </form>
          {error && <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}
        </CardContent>
      </Card>

      <h2 className="mt-10 text-xl font-semibold">
        {data?.scope === "own" ? "Your contributions" : "Contributions"}
      </h2>
      {loading && !data && <p className="mt-4 text-muted-foreground">Loading...</p>}
      {loadError && <p role="alert" className="mt-4 text-destructive">{loadError}</p>}
      {data?.fundings.length === 0 && <p className="mt-4 text-muted-foreground">
          {data.scope === "own" ? "You have not contributed yet." : "No contributions yet."}
        </p>}
      {data && data.fundings.length > 0 && (
        <div className="mt-4 overflow-x-auto rounded-lg border">
          <table className="w-full min-w-[24rem] text-left text-sm">
            <thead className="bg-muted">
              <tr>
                {["Contributor", "Amount", "Date"].map((heading) => (
                  <th key={heading} className="p-3 font-semibold">{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.fundings.map((funding) => (
                <tr key={funding.id} className="border-t">
                  <td className="p-3">{funding.contributorName}</td>
                  <td className="p-3">{formatMoney(funding.amount, funding.currency)}</td>
                  <td className="p-3">{new Date(funding.fundedAt).toLocaleDateString("en-GB")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pager pagination={data?.pagination} onChange={setPage} />
    </section>
  );
}
