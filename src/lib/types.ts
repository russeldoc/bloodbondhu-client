export const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const;

export type Role = "donor" | "volunteer" | "admin";

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string | null;
  role: Role;
  status: "active" | "blocked";
  bloodGroup?: string;
  district?: string;
  upazila?: string;
  donorSearchVisible: boolean;
  canCreateDonationRequests: boolean;
}

export interface Place {
  name: string;
  bnName: string;
}
