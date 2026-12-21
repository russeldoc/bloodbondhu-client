"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { useAuth } from "@/components/auth-provider";
import { SelectField } from "@/components/select-field";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/lib/api";
import { BLOOD_GROUPS, type Place } from "@/lib/types";
import { uploadImage } from "@/lib/upload";

const MAX_AVATAR_BYTES = 2 * 1024 * 1024;

export function RegisterForm() {
  const router = useRouter();
  const { refresh } = useAuth();
  const [districts, setDistricts] = useState<string[]>([]);
  const [upazilas, setUpazilas] = useState<string[]>([]);
  const [district, setDistrict] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const latestDistrict = useRef("");

  useEffect(() => {
    api<{ districts: Place[] }>("/locations/districts")
      .then((data) => setDistricts(data.districts.map((d) => d.name)))
      .catch(() => setError("Could not load districts. Please reload the page."));
  }, []);

  async function chooseDistrict(name: string) {
    latestDistrict.current = name;
    setDistrict(name);
    setUpazilas([]);
    if (!name) return;

    try {
      const data = await api<{ upazilas: Place[] }>(
        `/locations/districts/${encodeURIComponent(name)}/upazilas`,
      );
      // Ignore a slow reply for a district that is no longer selected.
      if (latestDistrict.current === name) setUpazilas(data.upazilas.map((u) => u.name));
    } catch {
      setError("Could not load upazilas. Choose the district again.");
    }
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const text = (name: string) => String(form.get(name) ?? "");
    const avatar = form.get("avatar") as File;

    if (text("password") !== text("confirmPassword")) {
      return setError("The passwords do not match.");
    }
    if (!avatar.type.startsWith("image/") || avatar.size > MAX_AVATAR_BYTES) {
      return setError("Choose an image of 2 MB or less.");
    }

    setSubmitting(true);
    try {
      const image = await uploadImage(avatar);
      await api("/auth/sign-up/email", {
        method: "POST",
        body: {
          name: text("name"),
          email: text("email"),
          password: text("password"),
          image,
          bloodGroup: text("bloodGroup"),
          district,
          upazila: text("upazila"),
          donorSearchVisible: form.get("donorSearchVisible") === "on",
        },
      });
      await refresh();
      formElement.reset();
      chooseDistrict("");
      router.replace("/");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Registration failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Join as a donor</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" name="name" autoComplete="name" minLength={2} maxLength={100} required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" autoComplete="email" required />
            </div>
            <div className="grid gap-2 sm:col-span-2">
              <Label htmlFor="avatar">Profile photo (max 2 MB)</Label>
              <Input id="avatar" name="avatar" type="file" accept="image/*" required />
            </div>
            <SelectField
              id="bloodGroup"
              name="bloodGroup"
              label="Blood group"
              placeholder="Select blood group"
              options={BLOOD_GROUPS}
              required
            />
            <SelectField
              id="district"
              label="District"
              placeholder="Select district"
              options={districts}
              value={district}
              onChange={(event) => chooseDistrict(event.target.value)}
              required
            />
            <div className="sm:col-span-2">
              <SelectField
                key={district}
                id="upazila"
                name="upazila"
                label="Upazila / city"
                placeholder="Select upazila"
                options={upazilas}
                disabled={upazilas.length === 0}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="confirmPassword">Confirm password</Label>
              <Input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" minLength={8} required />
            </div>
            <label className="flex items-start gap-2 text-sm sm:col-span-2">
              <input type="checkbox" name="donorSearchVisible" className="mt-1 accent-primary" />
              <span>
                Show me in donor search. Your name, blood group, district and upazila will be public.
              </span>
            </label>

            {error && (
              <p role="alert" className="text-sm text-destructive sm:col-span-2">
                {error}
              </p>
            )}

            <Button type="submit" disabled={submitting} className="sm:col-span-2">
              {submitting ? "Creating account..." : "Create account"}
            </Button>
            <p className="text-center text-sm sm:col-span-2">
              Already registered?{" "}
              <Link href="/login" className="text-primary underline">
                Log in
              </Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
