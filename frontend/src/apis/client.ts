import type { TokenStore } from "./token-store";
import { demoRequest } from "@/mocks/demo-api";

// DEMO_MODE — bản trưng bày giao diện trên Vercel, chạy không backend và
// không database. Mọi lời gọi API được trả lời bằng dữ liệu tĩnh trong
// src/mocks/. Xoá bản demo: bỏ import + hằng số này, bỏ khối trong
// request(), xoá thư mục src/mocks/ và biến NEXT_PUBLIC_DEMO_MODE.
const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE === "1";

// NEXT_PUBLIC_API_URL is inlined into the JS bundle at build time — for
// EVERY bundle, server included, not just the browser one. That's correct
// for the browser (it runs on the host and must use the host-published
// port), but wrong for code running on the server inside a container: the
// backend isn't reachable at "localhost" there, it's a different container.
// API_URL has no NEXT_PUBLIC_ prefix, so Next.js never inlines it — it's
// read from the real process.env at request time, letting docker-compose
// point server-side requests at the internal service name.
const BASE_URL =
  typeof window === "undefined"
    ? process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000"
    : process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export class ApiError extends Error {
  status: number;
  code?: string;
  constructor(message: string, status: number, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export type ApiClientOptions = {
  tokenStore?: TokenStore;
  refreshAccessToken?: () => Promise<unknown>;
  onUnauthorized?: () => void;
};

export function createApiClient({ tokenStore, refreshAccessToken, onUnauthorized }: ApiClientOptions = {}) {
  let refreshInFlight: Promise<unknown> | null = null;

  async function request<T>(path: string, init: RequestInit = {}, retried = false): Promise<T> {
    if (DEMO_MODE) return demoRequest<T>(path, init);

    const headers = new Headers(init.headers);
    const token = tokenStore?.getAccessToken();
    if (token) headers.set("Authorization", `Bearer ${token}`);
    if (init.body !== undefined && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");

    const response = await fetch(`${BASE_URL}${path}`, { ...init, headers });
    const text = await response.text();
    const data = text ? JSON.parse(text) : null;

    if (!response.ok) {
      if (response.status === 401 && !retried && refreshAccessToken && tokenStore?.getRefreshToken()) {
        try {
          refreshInFlight ??= refreshAccessToken().finally(() => {
            refreshInFlight = null;
          });
          await refreshInFlight;
          return request<T>(path, init, true);
        } catch {
          tokenStore?.clear();
          onUnauthorized?.();
        }
      } else if (response.status === 401) {
        tokenStore?.clear();
        onUnauthorized?.();
      }
      throw new ApiError(data?.message || "Request failed", response.status, data?.code);
    }

    return data as T;
  }

  return {
    request,
    get: <T>(path: string) => request<T>(path),
    post: <T>(path: string, body?: unknown) =>
      request<T>(path, { method: "POST", body: body === undefined ? undefined : JSON.stringify(body) }),
    put: <T>(path: string, body?: unknown) =>
      request<T>(path, { method: "PUT", body: body === undefined ? undefined : JSON.stringify(body) }),
    patch: <T>(path: string, body?: unknown) =>
      request<T>(path, { method: "PATCH", body: body === undefined ? undefined : JSON.stringify(body) }),
    delete: <T>(path: string) => request<T>(path, { method: "DELETE" }),
  };
}

export type ApiClient = ReturnType<typeof createApiClient>;
