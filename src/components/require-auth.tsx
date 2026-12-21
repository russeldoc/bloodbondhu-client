"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { useAuth } from "@/components/auth-provider";
import type { Role } from "@/lib/types";

interface Props {
  children: React.ReactNode;
  /** Leave out to allow every logged-in user. */
  roles?: Role[];
}

/** Hides a page from visitors. The API still enforces every permission itself. */
export function RequireAuth({ children, roles }: Props) {
  const router = useRouter();
  const { user, loading, error } = useAuth();

  useEffect(() => {
    // Wait for the session check, so a reload does not log anyone out.
    if (!loading && !user && !error) {
      const here = window.location.pathname + window.location.search;
      router.replace(`/login?redirect=${encodeURIComponent(here)}`);
    }
  }, [loading, user, error, router]);

  if (error) return <p className="p-10 text-center text-destructive">{error}</p>;
  if (loading || !user) return <p className="p-10 text-center text-muted-foreground">Loading...</p>;

  if (roles && !roles.includes(user.role)) {
    return <p className="p-10 text-center">You do not have permission to view this page.</p>;
  }

  return children;
}
