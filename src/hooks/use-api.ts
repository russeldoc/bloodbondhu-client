"use client";

import { useCallback, useEffect, useState } from "react";

import { api } from "@/lib/api";

/** Loads data for a GET path. Pass null to load nothing. */
export function useApi<T>(path: string | null, auth = false) {
  const [version, setVersion] = useState(0);
  const [result, setResult] = useState<{ path?: string; version?: number; data?: T; error?: string }>({});

  useEffect(() => {
    if (!path) return;
    let active = true; // ignore a slow reply for an earlier path

    api<T>(path, { auth })
      .then((data) => active && setResult({ path, version, data }))
      .catch((error: Error) => active && setResult({ path, version, error: error.message }));

    return () => {
      active = false;
    };
  }, [path, auth, version]);

  const loading = path !== null && (result.path !== path || result.version !== version);
  const reload = useCallback(() => setVersion((current) => current + 1), []);

  return {
    data: result.path === path ? result.data : undefined,
    error: loading ? undefined : result.error,
    loading,
    reload,
  };
}
