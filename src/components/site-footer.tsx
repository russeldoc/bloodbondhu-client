import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t bg-muted">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 text-sm sm:grid-cols-3">
        <div>
          <p className="font-bold">BloodBondhu</p>
          <p className="mt-2 text-muted-foreground">
            Connecting blood donors with people who need them in Bangladesh.
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <p className="font-semibold">Explore</p>
          <Link href="/donation-requests">Donation requests</Link>
          <Link href="/search">Search donors</Link>
          <Link href="/register">Join as donor</Link>
        </div>
        <div>
          <p className="font-semibold">Emergency</p>
          <p className="mt-2 text-muted-foreground">
            In a medical emergency, contact your nearest hospital or call 999.
          </p>
        </div>
      </div>
      <p className="border-t py-4 text-center text-xs text-muted-foreground">
        © 2026 BloodBondhu
      </p>
    </footer>
  );
}
