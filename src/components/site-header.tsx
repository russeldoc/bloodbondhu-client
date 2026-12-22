"use client";

import { Droplet, Menu, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { useAuth } from "@/components/auth-provider";
import { Button, buttonVariants } from "@/components/ui/button";

const links = [
  { href: "/donation-requests", label: "Donation requests" },
  { href: "/search", label: "Search donors" },
];

export function SiteHeader() {
  const { user, loading, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  const account = loading ? null : user ? (
    <>
      <Link href="/dashboard" onClick={close} className="flex items-center gap-2 text-sm font-medium">
        {user.avatar && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={user.avatar} alt="" className="size-8 rounded-full object-cover" />
        )}
        Dashboard
      </Link>
      <Button
        variant="outline"
        onClick={() => logout().catch(() => alert("Could not log out. Please try again."))}
      >
        Log out
      </Button>
    </>
  ) : (
    <>
      <Link href="/login" onClick={close} className={buttonVariants({ variant: "outline" })}>
        Log in
      </Link>
      <Link href="/register" onClick={close} className={buttonVariants()}>
        Join as donor
      </Link>
    </>
  );

  // Funding is for logged-in users only.
  const allLinks = user ? [...links, { href: "/funding", label: "Funding" }] : links;

  const navLinks = allLinks.map((link) => (
    <Link key={link.href} href={link.href} onClick={close} className="text-sm font-medium hover:text-primary">
      {link.label}
    </Link>
  ));

  return (
    <header className="sticky top-0 z-50 border-b bg-background">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" onClick={close} className="flex items-center gap-2 text-lg font-bold">
          <Droplet className="size-6 fill-primary text-primary" aria-hidden />
          BloodBondhu
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {navLinks}
          {account}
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
        <nav className="flex flex-col items-start gap-4 border-t px-4 py-4 md:hidden">
          {navLinks}
          {account}
        </nav>
      )}
    </header>
  );
}
