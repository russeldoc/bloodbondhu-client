import type { Metadata } from "next";

import { NewRequest } from "./new-request";

export const instant = false;
export const metadata: Metadata = { title: "New request" };

export default function NewRequestPage() {
  return <NewRequest />;
}
