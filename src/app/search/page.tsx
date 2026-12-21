import type { Metadata } from "next";

import { DonorSearch } from "./donor-search";

export const metadata: Metadata = { title: "Search donors" };

export default function SearchPage() {
  return <DonorSearch />;
}
