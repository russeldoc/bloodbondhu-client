"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { useAuth } from "@/components/auth-provider";
import { RequestForm } from "@/components/dashboard/request-form";
import { api } from "@/lib/api";

export function NewRequest() {
  const router = useRouter();
  const { user } = useAuth();
  const [formKey, setFormKey] = useState(0);

  if (!user) return null;

  if (user.status !== "active" || user.role === "volunteer" || !user.canCreateDonationRequests) {
    return <p>You are not allowed to create donation requests.</p>;
  }

  async function create(body: Record<string, string>) {
    await api("/donation-requests", { method: "POST", auth: true, body });
    setFormKey((key) => key + 1); // start empty next time
    router.push("/dashboard/requests");
  }

  return (
    <>
      <h1 className="mb-6 text-2xl font-bold">Create a donation request</h1>
      <RequestForm key={formKey} submitLabel="Create request" onSubmit={create} />
    </>
  );
}
