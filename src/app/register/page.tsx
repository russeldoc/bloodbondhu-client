import type { Metadata } from "next";

import { RegisterForm } from "./register-form";

export const metadata: Metadata = { title: "Join as donor" };

export default function RegisterPage() {
  return <RegisterForm />;
}
