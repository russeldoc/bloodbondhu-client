import { CalendarCheck, Search, UserPlus } from "lucide-react";
import Link from "next/link";

import { ContactForm } from "@/components/contact-form";

const features = [
  { icon: UserPlus, title: "Join as a donor", text: "Create a profile with your blood group and area." },
  { icon: Search, title: "Find donors", text: "Search by blood group, district and upazila." },
  { icon: CalendarCheck, title: "Request blood", text: "Post when and where blood is needed, and follow its status." },
];

const button = "rounded-lg px-6 py-3 text-sm font-semibold";

export default function HomePage() {
  return (
    <>
      <section className="bg-primary text-primary-foreground">
        <div className="mx-auto max-w-6xl px-4 py-24 text-center">
          <h1 className="text-4xl font-bold sm:text-5xl">Give blood, save a life</h1>
          <p className="mx-auto mt-4 max-w-xl">
            BloodBondhu connects blood donors with people who need them across Bangladesh.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link href="/register" className={`${button} bg-background text-foreground`}>
              Join as a donor
            </Link>
            <Link href="/search" className={`${button} border border-primary-foreground`}>
              Search donors
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-center text-3xl font-bold">How BloodBondhu helps</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {features.map(({ icon: Icon, title, text }) => (
            <div key={title} className="rounded-xl border p-6">
              <Icon className="size-8 text-primary" aria-hidden />
              <h3 className="mt-4 font-semibold">{title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-8 px-4 pb-16 md:grid-cols-2">
        <div>
          <h2 className="text-3xl font-bold">Contact us</h2>
          <p className="mt-4 text-muted-foreground">Questions about donating or using BloodBondhu?</p>
          {/* Replace with your project's number. */}
          <p className="mt-4 font-semibold">Phone: +880 1XXX-XXXXXX</p>
        </div>
        <ContactForm />
      </section>
    </>
  );
}
