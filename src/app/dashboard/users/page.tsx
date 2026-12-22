import type { Metadata } from "next";

import { RequireAuth } from "@/components/require-auth";

import { UserManagement } from "./user-management";

export const instant = false;
export const metadata: Metadata = { title: "Users" };

export default function UsersPage() {
  return (
    <RequireAuth roles={["admin"]}>
      <UserManagement />
    </RequireAuth>
  );
}
