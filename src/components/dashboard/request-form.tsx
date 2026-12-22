"use client";

import { useState } from "react";

import { useAuth } from "@/components/auth-provider";
import { LocationFields } from "@/components/location-fields";
import { SelectField } from "@/components/select-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { DonationRequest } from "@/lib/requests";
import { BLOOD_GROUPS } from "@/lib/types";

interface Props {
  /** Present when editing. */
  request?: DonationRequest;
  submitLabel: string;
  onSubmit: (body: Record<string, string>) => Promise<void>;
}

const todayInDhaka = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date());

export function RequestForm({ request, submitLabel, onSubmit }: Props) {
  const { user } = useAuth();
  const [values, setValues] = useState({
    recipientName: request?.recipientName ?? "",
    recipientDistrict: request?.recipientDistrict ?? "",
    recipientUpazila: request?.recipientUpazila ?? "",
    hospitalName: request?.hospitalName ?? "",
    fullAddress: request?.fullAddress ?? "",
    bloodGroup: request?.bloodGroup ?? "",
    donationDate: request?.donationDate ?? "",
    donationTime: request?.donationTime ?? "",
    requestMessage: request?.requestMessage ?? "",
    contactNumber: request?.contactNumber ?? "",
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const set = (name: keyof typeof values, value: string) =>
    setValues((current) => ({ ...current, [name]: value }));

  const today = todayInDhaka();
  // An old request may keep its past date while other fields are edited.
  const minDate = request && request.donationDate < today ? request.donationDate : today;

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      const { contactNumber, ...rest } = values;
      await onSubmit(contactNumber ? { ...rest, contactNumber } : rest);
    } catch (caught) {
      setError((caught as Error).message);
    } finally {
      setSaving(false);
    }
  }

  function field(
    name: keyof typeof values,
    label: string,
    props: React.ComponentProps<"input"> = {},
  ) {
    return (
      <div className="grid gap-2">
        <Label htmlFor={name}>{label}</Label>
        <Input id={name} value={values[name]} onChange={(e) => set(name, e.target.value)} required {...props} />
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
      <div className="grid gap-2">
        <Label htmlFor="requesterName">Requester name</Label>
        <Input id="requesterName" value={request?.requesterName ?? user?.name ?? ""} readOnly disabled />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="requesterEmail">Requester email</Label>
        <Input id="requesterEmail" value={request?.requesterEmail ?? user?.email ?? ""} readOnly disabled />
      </div>
      {field("recipientName", "Recipient name", { minLength: 2, maxLength: 100 })}
      <SelectField
        id="bloodGroup"
        label="Blood group"
        placeholder="Select blood group"
        options={BLOOD_GROUPS}
        value={values.bloodGroup}
        onChange={(e) => set("bloodGroup", e.target.value)}
        disabled={request !== undefined && request.donationStatus !== "pending"}
        required
      />
      <LocationFields
        district={values.recipientDistrict}
        upazila={values.recipientUpazila}
        onChange={(district, upazila) =>
          setValues((current) => ({ ...current, recipientDistrict: district, recipientUpazila: upazila }))
        }
      />
      {field("hospitalName", "Hospital name", { minLength: 2, maxLength: 150 })}
      {field("fullAddress", "Full address", { minLength: 5, maxLength: 300 })}
      {field("donationDate", "Donation date", { type: "date", min: minDate })}
      {field("donationTime", "Donation time", { type: "time" })}
      {field("contactNumber", "Contact number (optional)", { required: false, minLength: 7, maxLength: 20 })}
      <div className="grid gap-2 sm:col-span-2">
        <Label htmlFor="requestMessage">Request message</Label>
        <textarea
          id="requestMessage"
          value={values.requestMessage}
          onChange={(e) => set("requestMessage", e.target.value)}
          rows={4}
          maxLength={500}
          required
          className="rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        />
      </div>
      {error && <p role="alert" className="text-sm text-destructive sm:col-span-2">{error}</p>}
      <Button type="submit" disabled={saving} className="sm:col-span-2">
        {saving ? "Saving..." : submitLabel}
      </Button>
    </form>
  );
}
