"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";

import { api, ApiError, clearToken } from "@/lib/api";
import type { User } from "@/lib/types";

interface Auth {
  user: User | null;
  loading: boolean;
  /** Set when the server could not be reached, which is not the same as logged out. */
  error: string | null;
  refresh: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<Auth | null>(null);

type State = Pick<Auth, "user" | "loading" | "error">;

async function loadSession(): Promise<State> {
  try {
    const { user } = await api<{ user: User }>("/users/me", { auth: true });
    return { user, loading: false, error: null };
  } catch (error) {
    const loggedOut = error instanceof ApiError && error.status === 401;
    return {
      user: null,
      loading: false,
      error: loggedOut ? null : "Could not reach the server. Please reload the page.",
    };
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<State>({ user: null, loading: true, error: null });

  const refresh = useCallback(async () => {
    clearToken();
    setState(await loadSession());
  }, []);

  useEffect(() => {
    loadSession().then(setState);
  }, []);

  const logout = useCallback(async () => {
    await api("/auth/sign-out", { method: "POST", body: {} });
    clearToken();
    // A full reload drops every piece of private data held in the page.
    window.location.assign("/");
  }, []);

  return <AuthContext value={{ ...state, refresh, logout }}>{children}</AuthContext>;
}

export function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error("useAuth must be used inside AuthProvider.");
  return auth;
}
