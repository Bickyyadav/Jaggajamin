import { API_V1_PREFIX, getClientApiBase, getServerApiOrigin } from "@/lib/config";

export class ApiError extends Error {
  status: number;
  details?: unknown;

  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

interface FetchOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined | null>;
  retryOnUnauthorized?: boolean;
}

function buildUrl(path: string, params?: FetchOptions["params"]): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const isServer = typeof window === "undefined";
  const base = isServer
    ? `${getServerApiOrigin()}${API_V1_PREFIX}`
    : getClientApiBase();

  const rawUrl = `${base}${normalizedPath}`;

  if (!params) return rawUrl;

  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && String(value).trim() !== "") {
      search.set(key, String(value));
    }
  }
  const query = search.toString();
  return query ? `${rawUrl}?${query}` : rawUrl;
}

async function extractErrorMessage(res: Response): Promise<{ message: string; details?: unknown }> {
  try {
    const body = await res.json();
    if (typeof body?.detail === "string") {
      return { message: body.detail, details: body };
    }
    if (Array.isArray(body?.detail)) {
      const msg = body.detail
        .map((item: { msg?: string }) => item?.msg)
        .filter(Boolean)
        .join(", ");
      return { message: msg || "Validation error", details: body };
    }
    if (typeof body?.message === "string") {
      return { message: body.message, details: body };
    }
    return { message: `Request failed with status ${res.status}`, details: body };
  } catch {
    return { message: `Request failed with status ${res.status}` };
  }
}

export async function apiFetch<T>(path: string, options: FetchOptions = {}): Promise<T> {
  const { params, retryOnUnauthorized = false, headers, ...init } = options;
  const url = buildUrl(path, params);
  const isServer = typeof window === "undefined";
  const method = (init.method ?? "GET").toUpperCase();
  const isReadOnly = method === "GET" || method === "HEAD";

  const requestHeaders = new Headers(headers);
  if (init.body && !requestHeaders.has("Content-Type") && !(init.body instanceof FormData)) {
    requestHeaders.set("Content-Type", "application/json");
  }

  // Only bypass server caching by default for mutations or authenticated requests;
  // public GET requests rely on Next.js fetch memoization and "use cache" lifetimes.
  const resolvedCache =
    init.cache ??
    (isServer && !init.next && (!isReadOnly || retryOnUnauthorized)
      ? "no-store"
      : undefined);

  const res = await fetch(url, {
    ...init,
    method,
    headers: requestHeaders,
    credentials: init.credentials ?? (isServer ? undefined : "include"),
    ...(resolvedCache ? { cache: resolvedCache } : {}),
  });

  if (res.status === 401 && retryOnUnauthorized && typeof window !== "undefined") {
    const refreshRes = await fetch(buildUrl("/auth/refresh"), {
      method: "POST",
      credentials: "include",
    });
    if (refreshRes.ok) {
      const retryRes = await fetch(url, {
        ...init,
        headers: requestHeaders,
        credentials: "include",
      });
      if (retryRes.ok) {
        return (await retryRes.json()) as T;
      }
      const err = await extractErrorMessage(retryRes);
      throw new ApiError(err.message, retryRes.status, err.details);
    }
  }

  if (!res.ok) {
    const err = await extractErrorMessage(res);
    throw new ApiError(err.message, res.status, err.details);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return (await res.json()) as T;
}
