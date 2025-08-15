import axios from "axios";
import { AuthResponse, LoginRequest, RefreshRequest } from "@shared/api/types";

function normalizeBaseUrl(raw?: string): string {
  const defaultPath = "/api/v1";
  if (!raw || typeof raw !== "string") return defaultPath;
  try {
    const isAbsolute = /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(raw);
    const parsed = isAbsolute ? new URL(raw) : new URL(raw, "http://placeholder");
    const hasPath = parsed.pathname && parsed.pathname !== "/";
    const origin = isAbsolute ? `${parsed.protocol}//${parsed.host}` : "";
    const path = hasPath ? parsed.pathname.replace(/\/$/, "") : defaultPath;
    return (origin + path) || defaultPath;
  } catch {
    return raw || defaultPath;
  }
}

const authApi = axios.create({
  baseURL: normalizeBaseUrl((import.meta as any)?.env?.VITE_API_URL),
  headers: { "Content-Type": "application/json" },
});

export const login = (data: LoginRequest) =>
  authApi.post<AuthResponse>("/auth/login", data).then((res) => res.data);

export const refreshTokens = (data: RefreshRequest) =>
  authApi.post<AuthResponse>("/auth/refresh", data).then((res) => res.data);
 