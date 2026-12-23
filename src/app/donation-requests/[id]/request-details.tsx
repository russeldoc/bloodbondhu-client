"use client";

import { useParams } from "next/navigation";
import { useState } from "react";

import { useAuth } from "@/components/auth-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useApi } from "@/hooks/use-api";
import { api } from "@/lib/api";
import { formatDate, type DonationRequest } from "@/lib/requests";

export function RequestDetails() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { data, error, loading, reload } = useApi<{ donationRequest: DonationRequest }>(
    `/donation-requests/${encodeURIComponent(id)}`,
    true,
  );
  const [confirmingId, setConfirmingId] = useState("");
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<{ id: string; message: string }>();

  const request = data?.donationRequest;

  if (!request) {
    return <p className="p-10 text-center">{loading ? "Loading..." : error}</p>;
  }

  const isOpenForYou =
    user?.status === "active" && request.donationStatus === "pending" && request.createdBy !== user.id;
  // A donor can only give blood of their own group.
  const canDonate = isOpenForYou && request.bloodGroup === user?.bloodGroup;
  const wrongGroup = isOpenForYou && !canDonate;

  async function accept() {
    setBusy(true);
    setActionError(undefined);
    try {
      await api(`/donation-requests/${request!.id}/accept`, { method: "PATCH", auth: true });
      setConfirmingId("");
      reload();
    } catch (caught) {
      setActionError({ id: request!.id, message: (caught as Error).message });
    } finally {
      setBusy(false);
    }
  }

  const rows: [string, string | undefined | null][] = [
    ["Status", request.donationStatus],
    ["Blood group", request.bloodGroup],
    ["Location", `${request.recipientUpazila}, ${request.recipientDistrict}`],
    ["Hospital", request.hospitalName],
    ["Address", request.fullAddress],
    ["Date and time", `${formatDate(request.donationDate)} at ${request.donationTime}`],
    ["Message", request.requestMessage],
    ["Units", request.units?.toString()],
    ["Contact number", request.contactNumber],
    ["Requester", `${request.requesterName} (${request.requesterEmail})`],
    ["Donor", request.donorName && `${request.donorName} (${request.donorEmail})`],
  ];

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Blood for {request.recipientName}</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-3 text-sm">
            {rows
              .filter(([, value]) => value)
              .map(([label, value]) => (
                <div key={label} className="grid gap-1 border-b pb-2 sm:grid-cols-[10rem_1fr]">
                  <dt className="font-semibold">{label}</dt>
                  <dd className="break-words">{value}</dd>
                </div>
              ))}
          </dl>

          {actionError?.id === request.id && (
            <p role="alert" className="mt-4 text-sm text-destructive">{actionError.message}</p>
          )}

          {wrongGroup && (
            <p className="mt-6 rounded-lg border p-4 text-sm">
              {user?.bloodGroup
                ? `Only donors with blood group ${request.bloodGroup} can donate to this request. Your blood group is ${user.bloodGroup}.`
                : "Add your blood group to your profile to donate."}
            </p>
          )}

          {canDonate && confirmingId !== request.id && (
            <Button className="mt-6 w-full" onClick={() => setConfirmingId(request.id)}>
              Donate
            </Button>
          )}
          {canDonate && confirmingId === request.id && (
            <div className="mt-6 rounded-lg border p-4">
              <p className="font-semibold">Confirm your donation</p>
              <p className="mt-1 text-sm">
                {user.name} ({user.email}) will be shared with the requester.
              </p>
              <div className="mt-4 flex gap-2">
                <Button onClick={accept} disabled={busy}>
                  {busy ? "Confirming..." : "Confirm"}
                </Button>
                <Button variant="outline" onClick={() => setConfirmingId("")} disabled={busy}>
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
