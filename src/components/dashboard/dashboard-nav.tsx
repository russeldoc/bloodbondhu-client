"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { useAuth } from "@/components/auth-provider";

export function DashboardNav() {
  const pathname = usePathname();
  const { user } = useAuth();
  const role = user?.role;

  const links = [
    { href: "/dashboard", label: "Home" },
    { href: "/dashboard/profile", label: "Profile" },
    // Volunteers cannot create requests, so they have none of their own.
    ...(role === "volunteer" ? [] : [
      { href: "/dashboard/requests", label: "My requests" },
      { href: "/dashboard/requests/new", label: "New request" },
    ]),
    { href: "/dashboard/donations", label: "My donations" },
    ...(role === "admin" || role === "volunteer"
      ? [{ href: "/dashboard/all-requests", label: "All requests" }]
      : []),
    ...(role === "admin" ? [{ href: "/dashboard/users", label: "Users" }] : []),
    { href: "/funding", label: "Funding" },
  ];

  return (
    <nav className="flex gap-1 overflow-x-auto md:flex-col">
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          aria-current={pathname === link.href ? "page" : undefined}
          className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium ${
            pathname === link.href ? "bg-primary text-primary-foreground" : "hover:bg-muted"
          }`}
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}
