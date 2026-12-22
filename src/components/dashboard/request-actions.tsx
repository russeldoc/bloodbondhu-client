"use client";

import Link from "next/link";
import { useState } from "react";

import { useAuth } from "@/components/auth-provider";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import type { DonationRequest } from "@/lib/requests";

interface Props {
  request: DonationRequest;
  onChanged: () => void;
}

export function RequestActions({ request, onChanged }: Props) {
  const { user } = useAuth();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (!user) return null;

  const isOwner = request.createdBy === user.id;
  // These only decide what to show. The API enforces the permissions.
  const canManage = user.role === "admin" || (user.role === "donor" && isOwner);
  const canSetStatus = request.donationStatus === "inprogress" && (isOwner || user.role !== "donor");
  const path = `/donation-requests/${request.id}`;

  async function run(work: () => Promise<unknown>) {
    setBusy(true);
    setError("");
    try {
      await work();
      setConfirming(false);
      onChanged();
    } catch (caught) {
      setError((caught as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const setStatus = (status: "done" | "canceled") =>
    run(() => api(`${path}/status`, { method: "PATCH", auth: true, body: { status } }));

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Link href={path} className="text-primary underline">View</Link>
      {canManage && (
        <Link href={`/dashboard/requests/${request.id}/edit`} className="text-primary underline">Edit</Link>
      )}
      {canSetStatus && (
        <>
          <Button disabled={busy} onClick={() => setStatus("done")}>Done</Button>
          <Button variant="outline" disabled={busy} onClick={() => setStatus("canceled")}>Cancel request</Button>
        </>
      )}
      {canManage && !confirming && (
        <Button variant="outline" onClick={() => setConfirming(true)}>Delete</Button>
      )}
      {confirming && (
        <>
          <span className="font-semibold">Delete permanently?</span>
          <Button disabled={busy} onClick={() => run(() => api(path, { method: "DELETE", auth: true }))}>
            Yes, delete
          </Button>
          <Button variant="outline" disabled={busy} onClick={() => setConfirming(false)}>Keep</Button>
        </>
      )}
      {error && <p role="alert" className="w-full text-destructive">{error}</p>}
    </div>
  );
}
