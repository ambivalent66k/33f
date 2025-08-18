import { AuthResponse, LoginRequest, RefreshRequest } from "@shared/types";
import { api } from "@shared/api/api";


export const login = (data: LoginRequest) =>
  api.post<AuthResponse>("/auth/login", data).then((res) => res.data);

export const refreshTokens = (data: RefreshRequest) =>
  api.post<AuthResponse>("/auth/refresh", data).then((res) => res.data);
 