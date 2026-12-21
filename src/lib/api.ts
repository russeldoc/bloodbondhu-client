/** Calls the Express API through the /api proxy set up in next.config.ts. */

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

// The JWT is kept in memory only. The session cookie restores it after a reload.
let token: string | null = null;

export function clearToken() {
  token = null;
}

async function fetchToken(): Promise<string | null> {
  const response = await fetch("/api/auth/token", { cache: "no-store" });
  if (!response.ok) return null;

  const data = await response.json().catch(() => null);
  return data?.token ?? null;
}

interface Options {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  /** Send the JWT. Needed for private routes. */
  auth?: boolean;
}

export async function api<T>(path: string, options: Options = {}): Promise<T> {
  const { method = "GET", body, auth = false } = options;

  async function send() {
    if (auth && !token) token = await fetchToken();

    const headers: Record<string, string> = {};
    if (body !== undefined) headers["content-type"] = "application/json";
    if (auth && token) headers.authorization = `Bearer ${token}`;

    return fetch(`/api${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
    });
  }

  let response = await send();

  // The token is short-lived: get a new one and try once more.
  if (response.status === 401 && auth) {
    token = null;
    response = await send();
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new ApiError(
      response.status,
      data?.message ?? "Something went wrong. Please try again.",
    );
  }

  return data as T;
}
