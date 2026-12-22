import type { Metadata } from "next";

import { Profile } from "./profile";

export const instant = false;
export const metadata: Metadata = { title: "Profile" };

export default function ProfilePage() {
  return <Profile />;
}
