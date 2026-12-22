"use client";

import { useState } from "react";

import { useAuth } from "@/components/auth-provider";
import { LocationFields } from "@/components/location-fields";
import { SelectField } from "@/components/select-field";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/lib/api";
import { BLOOD_GROUPS, type User } from "@/lib/types";
import { uploadImage } from "@/lib/upload";

export function Profile() {
  const { user } = useAuth();
  const [editing, setEditing] = useState(false);

  if (!user) return null;

  const rows = [
    ["Name", user.name],
    ["Email", user.email],
    ["Blood group", user.bloodGroup],
    ["Location", `${user.upazila}, ${user.district}`],
    ["Role", user.role],
    ["Status", user.status],
    ...(user.role === "donor" ? [["Shown in donor search", user.donorSearchVisible ? "Yes" : "No"]] : []),
  ];

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-4">
        <CardTitle className="text-2xl">Profile</CardTitle>
        {!editing && user.status === "active" && <Button onClick={() => setEditing(true)}>Edit</Button>}
      </CardHeader>
      <CardContent>
        {user.avatar && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={user.avatar} alt="Your profile photo" className="mb-6 size-24 rounded-full object-cover" />
        )}
        {editing ? (
          <ProfileForm user={user} onClose={() => setEditing(false)} />
        ) : (
          <dl className="grid gap-3 text-sm">
            {rows.map(([label, value]) => (
              <div key={label} className="grid gap-1 border-b pb-2 sm:grid-cols-[12rem_1fr]">
                <dt className="font-semibold">{label}</dt>
                <dd className="break-words">{value}</dd>
              </div>
            ))}
          </dl>
        )}
      </CardContent>
    </Card>
  );
}

function ProfileForm({ user, onClose }: { user: User; onClose: () => void }) {
  const { refresh } = useAuth();
  const [name, setName] = useState(user.name);
  const [bloodGroup, setBloodGroup] = useState(user.bloodGroup ?? "");
  const [district, setDistrict] = useState(user.district ?? "");
  const [upazila, setUpazila] = useState(user.upazila ?? "");
  const [visible, setVisible] = useState(user.donorSearchVisible);
  const [file, setFile] = useState<File>();
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");

    if (file && (!file.type.startsWith("image/") || file.size > 2 * 1024 * 1024)) {
      return setError("Choose an image of 2 MB or less.");
    }

    setSaving(true);
    try {
      await api("/users/me", {
        method: "PATCH",
        auth: true,
        body: {
          name,
          bloodGroup,
          district,
          upazila,
          ...(user.role === "donor" && { donorSearchVisible: visible }),
          ...(file && { avatar: await uploadImage(file) }),
        },
      });
      await refresh();
      onClose();
    } catch (caught) {
      setError((caught as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
      <div className="grid gap-2">
        <Label htmlFor="name">Name</Label>
        <Input id="name" value={name} onChange={(e) => setName(e.target.value)} minLength={2} maxLength={100} required />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="email">Email (cannot be changed)</Label>
        <Input id="email" value={user.email} readOnly disabled />
      </div>
      <div className="grid gap-2 sm:col-span-2">
        <Label htmlFor="avatar">New photo (optional, max 2 MB)</Label>
        <Input id="avatar" type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0])} />
      </div>
      <SelectField
        id="bloodGroup"
        label="Blood group"
        placeholder="Select blood group"
        options={BLOOD_GROUPS}
        value={bloodGroup}
        onChange={(e) => setBloodGroup(e.target.value)}
        required
      />
      <div className="hidden sm:block" />
      <LocationFields
        district={district}
        upazila={upazila}
        onChange={(d, u) => {
          setDistrict(d);
          setUpazila(u);
        }}
      />
      {user.role === "donor" && (
        <label className="flex items-center gap-2 text-sm sm:col-span-2">
          <input type="checkbox" checked={visible} onChange={(e) => setVisible(e.target.checked)} className="accent-primary" />
          Show me in donor search
        </label>
      )}
      {error && <p role="alert" className="text-sm text-destructive sm:col-span-2">{error}</p>}
      <div className="flex gap-2 sm:col-span-2">
        <Button type="submit" disabled={saving}>{saving ? "Saving..." : "Save"}</Button>
        <Button type="button" variant="outline" onClick={onClose} disabled={saving}>Cancel</Button>
      </div>
    </form>
  );
}
