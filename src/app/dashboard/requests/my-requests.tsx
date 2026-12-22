"use client";

import { useState } from "react";

import { RequestTable } from "@/components/dashboard/request-table";
import { Pager } from "@/components/pager";
import { SelectField } from "@/components/select-field";
import { useApi } from "@/hooks/use-api";
import type { DonationRequest, Pagination } from "@/lib/requests";

const STATUSES = ["pending", "inprogress", "done", "canceled"];

export function MyRequests() {
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const { data, error, loading, reload } = useApi<{
    donationRequests: DonationRequest[];
    pagination: Pagination;
  }>(`/donation-requests/my?page=${page}&limit=10${status && `&status=${status}`}`, true);

  // After deleting or moving the last row of a page, step back one page.
  function changed() {
    if (data?.donationRequests.length === 1 && page > 1) setPage(page - 1);
    else reload();
  }

  return (
    <>
      <h1 className="text-2xl font-bold">My donation requests</h1>
      <div className="my-4 max-w-xs">
        <SelectField
          id="status"
          label="Status"
          placeholder="All statuses"
          options={STATUSES}
          value={status}
          onChange={(event) => {
            setStatus(event.target.value);
            setPage(1);
          }}
        />
      </div>
      {loading && !data && <p className="text-muted-foreground">Loading...</p>}
      {error && <p role="alert" className="text-destructive">{error}</p>}
      {data?.donationRequests.length === 0 && <p className="text-muted-foreground">No requests found.</p>}
      {data && data.donationRequests.length > 0 && (
        <RequestTable requests={data.donationRequests} onChanged={changed} />
      )}
      <Pager pagination={data?.pagination} onChange={setPage} />
    </>
  );
}
