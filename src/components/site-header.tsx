"use client";

import { Droplet, Menu, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { buttonVariants } from "@/components/ui/button";

const links = [
  { href: "/donation-requests", label: "Donation requests" },
  { href: "/search", label: "Search donors" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header className="sticky top-0 z-50 border-b bg-background">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" onClick={close} className="flex items-center gap-2 text-lg font-bold">
          <Droplet className="size-6 fill-primary text-primary" aria-hidden />
          BloodBondhu
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="text-sm font-medium hover:text-primary">
              {link.label}
            </Link>
          ))}
          <Link href="/login" className={buttonVariants({ variant: "outline" })}>
            Log in
          </Link>
          <Link href="/register" className={buttonVariants()}>
            Join as donor
          </Link>
        </nav>

        <button
          type="button"
          className="p-2 md:hidden"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-label="Toggle menu"
        >
          {open ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </div>

      {open && (
        <nav className="flex flex-col gap-1 border-t px-4 py-3 md:hidden">
          {[...links, { href: "/login", label: "Log in" }, { href: "/register", label: "Join as donor" }].map(
            (link) => (
              <Link key={link.href} href={link.href} onClick={close} className="py-2 text-sm font-medium">
                {link.label}
              </Link>
            ),
          )}
        </nav>
      )}
    </header>
  );
}
