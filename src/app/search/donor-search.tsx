"use client";

import { useState } from "react";

import { Pager } from "@/components/pager";
import { SelectField } from "@/components/select-field";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useApi } from "@/hooks/use-api";
import type { Pagination } from "@/lib/requests";
import { BLOOD_GROUPS, type Place } from "@/lib/types";

interface Donor {
  name: string;
  bloodGroup: string;
  district: string;
  upazila: string;
}

export function DonorSearch() {
  const [bloodGroup, setBloodGroup] = useState("");
  const [district, setDistrict] = useState("");
  const [upazila, setUpazila] = useState("");
  const [filters, setFilters] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const districts = useApi<{ districts: Place[] }>("/locations/districts");
  const upazilas = useApi<{ upazilas: Place[] }>(
    district ? `/locations/districts/${encodeURIComponent(district)}/upazilas` : null,
  );
  // Nothing is requested until the form is submitted.
  const results = useApi<{ donors: Donor[]; pagination: Pagination }>(
    filters && `/users/search?${filters}&page=${page}&limit=12`,
  );

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const next = new URLSearchParams({ bloodGroup, district, upazila }).toString();
    if (next === filters && page === 1) results.reload();
    setFilters(next);
    setPage(1);
  }

  const error = districts.error ?? upazilas.error ?? results.error;

  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold">Search donors</h1>

      <form onSubmit={submit} className="mt-6 grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SelectField
          id="bloodGroup"
          label="Blood group"
          placeholder="Select blood group"
          options={BLOOD_GROUPS}
          value={bloodGroup}
          onChange={(event) => setBloodGroup(event.target.value)}
          required
        />
        <SelectField
          id="district"
          label="District"
          placeholder="Select district"
          options={districts.data?.districts.map((d) => d.name) ?? []}
          value={district}
          onChange={(event) => {
            setDistrict(event.target.value);
            setUpazila("");
          }}
          required
        />
        <SelectField
          id="upazila"
          label="Upazila / city"
          placeholder="Select upazila"
          options={upazilas.data?.upazilas.map((u) => u.name) ?? []}
          value={upazila}
          onChange={(event) => setUpazila(event.target.value)}
          disabled={!upazilas.data}
          required
        />
        <Button type="submit" disabled={results.loading}>
          {results.loading ? "Searching..." : "Search"}
        </Button>
      </form>

      {error && <p role="alert" className="mt-6 text-destructive">{error}</p>}
      {!results.loading && results.data?.donors.length === 0 && (
        <p className="mt-6 text-muted-foreground">No available donors match this search.</p>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {results.data?.donors.map((donor, index) => (
          <Card key={`${donor.name}-${index}`}>
            <CardContent>
              <p className="font-semibold">{donor.name}</p>
              <p className="text-primary">{donor.bloodGroup}</p>
              <p className="text-sm text-muted-foreground">{donor.upazila}, {donor.district}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Pager pagination={results.data?.pagination} onChange={setPage} />
    </section>
  );
}
