const BASE = import.meta.env.VITE_BACKEND_URL ?? "http://localhost:8787";

export async function api<T = unknown>(
  method: string,
  path: string,
  body?: unknown,
): Promise<{ data: T | null; error: string | null }> {
  const res = await fetch(BASE + path, {
    method,
    credentials: "include",
    headers: body ? { "Content-Type": "application/json" } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: string };
    return { data: null, error: err.error ?? res.statusText };
  }
  return { data: (await res.json()) as T, error: null };
}
