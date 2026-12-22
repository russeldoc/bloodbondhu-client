"use client";

import { SelectField } from "@/components/select-field";
import { useApi } from "@/hooks/use-api";
import type { Place } from "@/lib/types";

interface Props {
  district: string;
  upazila: string;
  onChange: (district: string, upazila: string) => void;
}

export function LocationFields({ district, upazila, onChange }: Props) {
  const districts = useApi<{ districts: Place[] }>("/locations/districts");
  const upazilas = useApi<{ upazilas: Place[] }>(
    district ? `/locations/districts/${encodeURIComponent(district)}/upazilas` : null,
  );
  const districtNames = districts.data?.districts.map((d) => d.name);
  const upazilaNames = upazilas.data?.upazilas.map((u) => u.name);
  const error = districts.error ?? upazilas.error;

  return (
    <>
      <SelectField
        id="district"
        label="District"
        placeholder="Select district"
        // Keep the saved value selected while the list is loading.
        options={districtNames ?? (district ? [district] : [])}
        value={district}
        onChange={(event) => onChange(event.target.value, "")}
        required
      />
      <SelectField
        id="upazila"
        label="Upazila / city"
        placeholder="Select upazila"
        options={upazilaNames ?? (upazila ? [upazila] : [])}
        value={upazila}
        onChange={(event) => onChange(district, event.target.value)}
        required
      />
      {error && <p role="alert" className="text-sm text-destructive sm:col-span-2">{error}</p>}
    </>
  );
}
