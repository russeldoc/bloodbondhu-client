export type DonationStatus = "pending" | "inprogress" | "done" | "canceled";

export interface PublicRequest {
  id: string;
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  bloodGroup: string;
  donationDate: string;
  donationTime: string;
}

export interface DonationRequest extends PublicRequest {
  createdBy: string;
  requesterName: string;
  requesterEmail: string;
  hospitalName: string;
  fullAddress: string;
  requestMessage: string;
  units?: number;
  contactNumber?: string;
  donationStatus: DonationStatus;
  donorId: string | null;
  donorName: string | null;
  donorEmail: string | null;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

/** Turns "2026-12-25" into "25 Dec 2026" without shifting the day. */
export function formatDate(date: string) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}
