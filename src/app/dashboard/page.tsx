"use client";

import { useAuth } from "@/components/auth-provider";

export default function DashboardPage() {
  const { user } = useAuth();

  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold">Welcome, {user?.name}</h1>
      <p className="mt-2 text-muted-foreground">Role: {user?.role}</p>
    </section>
  );
}
