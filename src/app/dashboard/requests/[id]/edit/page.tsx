import type { Metadata } from "next";
import { Suspense } from "react";

import { EditRequest } from "./edit-request";

export const instant = false;
export const metadata: Metadata = { title: "Edit request" };

export default function EditRequestPage() {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <EditRequest />
    </Suspense>
  );
}
