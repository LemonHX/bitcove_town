const BASE = import.meta.env.VITE_BACKEND_URL ?? "http://localhost:8787";

let refreshing: Promise<boolean> | null = null;

async function tryRefreshToken(): Promise<boolean> {
  const res = await fetch(BASE + "/auth/refresh", {
    method: "POST",
    credentials: "include",
  });
  return res.ok;
}

export async function api<T = unknown>(
  method: string,
  path: string,
  body?: unknown,
): Promise<{ data: T | null; error: string | null }> {
  let res = await fetch(BASE + path, {
    method,
    credentials: "include",
    headers: body ? { "Content-Type": "application/json" } : {},
    body: body ? JSON.stringify(body) : undefined,
  });

  // Auto-refresh on 401 (skip for auth endpoints to avoid loops)
  if (res.status === 401 && !path.startsWith("/auth/")) {
    if (!refreshing) refreshing = tryRefreshToken();
    const ok = await refreshing;
    refreshing = null;
    if (ok) {
      res = await fetch(BASE + path, {
        method,
        credentials: "include",
        headers: body ? { "Content-Type": "application/json" } : {},
        body: body ? JSON.stringify(body) : undefined,
      });
    }
  }

  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: string };
    return { data: null, error: err.error ?? res.statusText };
  }
  return { data: (await res.json()) as T, error: null };
}
