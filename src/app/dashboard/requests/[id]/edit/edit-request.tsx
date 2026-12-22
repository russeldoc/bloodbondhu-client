"use client";

import { useParams, useRouter } from "next/navigation";

import { useAuth } from "@/components/auth-provider";
import { RequestForm } from "@/components/dashboard/request-form";
import { useApi } from "@/hooks/use-api";
import { api } from "@/lib/api";
import type { DonationRequest } from "@/lib/requests";

export function EditRequest() {
  const router = useRouter();
  const { user } = useAuth();
  const { id } = useParams<{ id: string }>();
  const path = `/donation-requests/${encodeURIComponent(id)}`;
  const { data, error, loading } = useApi<{ donationRequest: DonationRequest & { updatedAt: string } }>(path, true);
  const request = data?.donationRequest;

  if (!request || !user) return <p>{loading ? "Loading..." : error}</p>;

  if (user.role !== "admin" && !(user.role === "donor" && request.createdBy === user.id)) {
    return <p>You cannot edit this request.</p>;
  }

  async function save(body: Record<string, string>) {
    await api(path, { method: "PATCH", auth: true, body });
    router.push("/dashboard/requests");
  }

  return (
    <>
      <h1 className="mb-6 text-2xl font-bold">Edit donation request</h1>
      {/* The key rebuilds the form when the saved data changes. */}
      <RequestForm key={request.updatedAt} request={request} submitLabel="Save changes" onSubmit={save} />
    </>
  );
}
