import { api } from "@shared/api/api";
import { AuthResponse, LoginRequest, RefreshRequest } from "@shared/api/types";

export const login = (data: LoginRequest) =>
  api.post<AuthResponse>("/auth/login", data).then((res) => res.data);

export const refreshTokens = (data: RefreshRequest) =>
  api.post<AuthResponse>("/auth/refresh", data).then((res) => res.data);
